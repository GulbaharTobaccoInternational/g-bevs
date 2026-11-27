/** One-time, non-destructive local PGlite -> empty managed Postgres migration.
 * Stop the local server first. Credentials stay in the ignored file passed as argv[2].
 * Usage: node --import tsx scripts/migrate-to-postgres.ts .data/deployment/neon.env
 */
import { cp, mkdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import { createHash } from "node:crypto";
import { PGlite } from "@electric-sql/pglite";
import { Pool } from "pg";

async function main() {
  const envPath = process.argv[2];
  if (!envPath)
    throw new Error(
      "Pass a private environment file containing DATABASE_URL_UNPOOLED.",
    );
  process.loadEnvFile(envPath);
  const connectionString =
    process.env.DATABASE_URL_UNPOOLED || process.env.DATABASE_URL;
  if (!connectionString) throw new Error("No destination database configured.");
  const sourcePath =
    process.env.CMS_DATA_DIR || path.join(process.cwd(), ".data/postgres");
  const backup = path.join(
    process.cwd(),
    ".data/deployment",
    `before-cloud-${new Date().toISOString().replace(/[:.]/g, "-")}`,
  );
  await mkdir(backup, { recursive: true, mode: 0o700 });
  await cp(sourcePath, path.join(backup, "postgres"), {
    recursive: true,
    errorOnExist: true,
    force: false,
  });
  const local = new PGlite(sourcePath);
  await local.waitReady;
  const pool = new Pool({ connectionString, max: 1 });
  const remote = await pool.connect();
  const tables = [
    "schema_migrations",
    "users",
    "sessions",
    "login_attempts",
    "documents",
    "drafts",
    "revisions",
    "publications",
    "media",
    "activity",
    "content_field_sources",
    "media_files",
  ];
  const schema = await readFile("db/001_initial.sql", "utf8");
  const canonical = (value: unknown): unknown => {
    if (value instanceof Date) return value.toISOString();
    if (value instanceof Uint8Array)
      return { base64: Buffer.from(value).toString("base64") };
    if (Array.isArray(value)) return value.map(canonical);
    if (value && typeof value === "object")
      return Object.fromEntries(
        Object.entries(value)
          .sort(([a], [b]) => a.localeCompare(b))
          .map(([k, v]) => [k, canonical(v)]),
      );
    return value;
  };
  const checksum = (rows: unknown[]) =>
    createHash("sha256")
      .update(
        JSON.stringify(
          rows
            .map(canonical)
            .map((v) => JSON.stringify(v))
            .sort(),
        ),
      )
      .digest("hex");
  const snapshot: Record<string, Record<string, unknown>[]> = {};
  try {
    await local.exec(schema);
    for (const table of tables)
      snapshot[table] = (
        await local.query<Record<string, unknown>>(
          `SELECT * FROM ${table}${table === "documents" ? " ORDER BY brand NULLS FIRST,position,id" : ""}`,
        )
      ).rows;
    // Preserve any older local uploads before the cloud filesystem becomes ephemeral.
    for (const media of snapshot.media.filter((m) =>
      String(m.src).startsWith("/media/"),
    )) {
      if (snapshot.media_files.some((f) => f.src === media.src)) continue;
      const data = await readFile(
        path.join(
          process.env.CMS_UPLOAD_DIR || ".data/uploads",
          path.basename(String(media.src)),
        ),
      );
      snapshot.media_files.push({
        src: media.src,
        data,
        created_at: media.created_at,
      });
    }
    await writeFile(
      path.join(backup, "snapshot.json"),
      JSON.stringify(canonical(snapshot)),
      { mode: 0o600 },
    );
    await remote.query("BEGIN");
    await remote.query(schema);
    if (
      (
        await remote.query(
          "SELECT id FROM documents UNION ALL SELECT id FROM users LIMIT 1",
        )
      ).rowCount
    )
      throw new Error(
        "Destination already contains CMS data. Migration refused; nothing overwritten.",
      );
    for (const table of tables) {
      const fields = (
        await local.query<{ column_name: string; data_type: string }>(
          "SELECT column_name,data_type FROM information_schema.columns WHERE table_schema='public' AND table_name=$1 ORDER BY ordinal_position",
          [table],
        )
      ).rows;
      for (const row of snapshot[table]) {
        const values = fields.map((f) =>
          f.data_type === "jsonb"
            ? JSON.stringify(row[f.column_name])
            : row[f.column_name] instanceof Uint8Array
              ? Buffer.from(row[f.column_name] as Uint8Array)
              : row[f.column_name],
        );
        await remote.query(
          `INSERT INTO ${table}(${fields.map((f) => f.column_name).join(",")}) VALUES(${fields.map((_, i) => `$${i + 1}`).join(",")})${table === "schema_migrations" ? " ON CONFLICT DO NOTHING" : ""}`,
          values,
        );
      }
      if (table !== "schema_migrations") {
        const migrated = (await remote.query(`SELECT * FROM ${table}`)).rows;
        if (checksum(migrated) !== checksum(snapshot[table]))
          throw new Error(`Verification failed for ${table}. Rolling back.`);
      }
    }
    await remote.query("COMMIT");
    const report = {
      backup,
      tables: Object.fromEntries(
        tables.map((t) => [
          t,
          { rows: snapshot[t].length, sha256: checksum(snapshot[t]) },
        ]),
      ),
      verified: true,
    };
    await writeFile(
      ".data/deployment/migration-report.json",
      JSON.stringify(report, null, 2),
      { mode: 0o600 },
    );
    console.log(
      JSON.stringify(
        {
          backup,
          counts: Object.fromEntries(
            tables.map((t) => [t, snapshot[t].length]),
          ),
          verified: true,
        },
        null,
        2,
      ),
    );
  } catch (error) {
    await remote.query("ROLLBACK").catch(() => {});
    console.error(
      error instanceof Error
        ? error.message.replace(
            /postgres(?:ql)?:\/\/\S+/g,
            "[private connection]",
          )
        : "Migration failed.",
    );
    process.exitCode = 1;
  } finally {
    remote.release();
    await pool.end();
    await local.close();
  }
}
main().catch(() => {
  console.error(
    "Migration could not start. Check the private connection and backup paths.",
  );
  process.exitCode = 1;
});
