import { PGlite } from "@electric-sql/pglite";
import { Pool } from "pg";
import { readFile, mkdir } from "node:fs/promises";
import path from "node:path";
export interface SQL {
  query<T = Record<string, unknown>>(
    sql: string,
    params?: unknown[],
  ): Promise<{ rows: T[] }>;
}
export interface Database extends SQL {
  transaction<T>(fn: (tx: SQL) => Promise<T>): Promise<T>;
}
const globalDB = globalThis as unknown as { gBevsDatabase?: Promise<Database> };
export function database(): Promise<Database> {
  return (globalDB.gBevsDatabase ??= (async () => {
    let db: Database;
    if (process.env.DATABASE_URL) {
      const pool = new Pool({
        connectionString: process.env.DATABASE_URL,
        max: 8,
      });
      db = {
        query: async <T>(s: string, p?: unknown[]) => ({
          rows: (await pool.query(s, p)).rows as T[],
        }),
        transaction: async (fn) => {
          const c = await pool.connect();
          try {
            await c.query("BEGIN");
            const v = await fn({
              query: async <T>(s: string, p?: unknown[]) => ({
                rows: (await c.query(s, p)).rows as T[],
              }),
            });
            await c.query("COMMIT");
            return v;
          } catch (e) {
            await c.query("ROLLBACK");
            throw e;
          } finally {
            c.release();
          }
        },
      };
    } else {
      if (process.env.VERCEL)
        throw new Error("A persistent DATABASE_URL is required on Vercel.");
      const dir =
        process.env.CMS_DATA_DIR ||
        path.join(process.cwd(), ".data", "postgres");
      await mkdir(dir, { recursive: true });
      const pg = new PGlite(dir);
      await pg.waitReady;
      db = {
        query: <T>(s: string, p?: unknown[]) => pg.query<T>(s, p),
        transaction: (fn) => pg.transaction((tx) => fn(tx)),
      };
    }
    const sql = await readFile(
      path.join(process.cwd(), "db/001_initial.sql"),
      "utf8",
    );
    await db.transaction(async (tx) => {
      for (const statement of sql
        .split(";")
        .map((s) => s.trim())
        .filter(Boolean))
        await tx.query(statement);
    });
    return db;
  })());
}
