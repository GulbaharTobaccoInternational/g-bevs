import { randomBytes, scrypt, timingSafeEqual } from "node:crypto";
import { z } from "zod";
import { database, type SQL } from "./db";
import { audit, HttpError, hashToken } from "./auth";
import type { User } from "./model";

const legacyCookie = "gbevs-team-v3";
export const teamCookies = {
  editor: "gbevs-editor-v4",
  review: "gbevs-review-v4",
} as const;
export type TeamArea = keyof typeof teamCookies;
type CookieJar = { get(name: string): { value: string } | undefined };
const identities = {
  editor: { id: "team-mahal-v3", name: "GGT", role: "editor" },
  review: { id: "team-gti-v3", name: "GTI", role: "administrator" },
} as const;
const credentials = z
  .object({
    area: z.enum(["editor", "review"]),
    password: z.string().min(1).max(256),
  })
  .strict();
const access = `((u.id='${identities.editor.id}' AND u.role='editor') OR
 (u.id='${identities.review.id}' AND u.role='administrator'))
 AND u.active AND NOT a.revoked AND (a.valid_until IS NULL OR a.valid_until>now())`;
const profile = "u.id,u.email,u.name,u.role,u.active,u.brands";
const sessionKey = (token: string) => hashToken("teams:v3:" + token);
export function requireGTI(user: User) {
  if (
    !user.active ||
    user.id !== identities.review.id ||
    user.role !== "administrator"
  )
    throw new HttpError(403, "GTI access required.");
}
export async function authorizeActor(tx: SQL, user: User) {
  const current = (
    await tx.query<User>(
      `SELECT ${profile} FROM users u JOIN editorial_accounts a ON a.user_id=u.id WHERE u.id=$1 AND ${access} FOR UPDATE OF a,u`,
      [user.id],
    )
  ).rows[0];
  if (!user.active || !current || current.role !== user.role)
    throw new HttpError(403, "Access unavailable.");
}
function derive(password: string, salt: string) {
  return new Promise<Buffer>((resolve, reject) =>
    scrypt(
      password,
      salt,
      64,
      { N: 131072, r: 8, p: 1, maxmem: 160 * 1024 * 1024 },
      (err, b) => (err ? reject(err) : resolve(b)),
    ),
  );
}
async function record(password: string, min: number) {
  if (
    password.trim().length < min ||
    password.length > 256 ||
    /^(.)\1+$/.test(password)
  )
    throw Error(
      "Use distinct passphrases, at least 16 characters for the editor and 24 for GTI.",
    );
  const salt = randomBytes(16).toString("hex");
  return "team3:" + salt + ":" + (await derive(password, salt)).toString("hex");
}
// Only the trusted terminal utility calls these. Never accept hashes from HTTP.
export async function teamRecords(editor: string, review: string) {
  if (editor.trim() === review.trim())
    throw Error("Choose two different passwords.");
  return { editor: await record(editor, 16), review: await record(review, 24) };
}
export async function configureTeams(
  records: Awaited<ReturnType<typeof teamRecords>>,
) {
  await (
    await database()
  ).transaction(async (tx) => {
    for (const area of ["editor", "review"] as const) {
      const { id, name, role } = identities[area],
        hash = records[area];
      if (!/^team3:[a-f0-9]{32}:[a-f0-9]{128}$/.test(hash))
        throw Error("Invalid password record.");
      const result = await tx.query(
        `INSERT INTO users(id,name,email,role,password_hash) VALUES($1,$2,$3,$4,$5)
 ON CONFLICT(id) DO UPDATE SET name=excluded.name,password_hash=excluded.password_hash WHERE users.role=excluded.role RETURNING id`,
        [id, name, id + "@roles.invalid", role, hash],
      );
      if (!result.rows.length) throw Error("Unexpected team role.");
      await tx.query(
        "INSERT INTO editorial_accounts(user_id) VALUES($1) ON CONFLICT DO NOTHING",
        [id],
      );
      await tx.query("DELETE FROM sessions WHERE user_id=$1", [id]);
      await audit(tx, null, "configure team access", null, null, { area });
    }
  });
}
export async function sessionUser(token?: string) {
  if (!token || !/^[a-f0-9]{64}$/.test(token)) return null;
  return (
    (
      await (
        await database()
      ).query<User>(
        `SELECT ${profile} FROM sessions s JOIN users u ON u.id=s.user_id JOIN editorial_accounts a ON a.user_id=u.id WHERE s.token_hash=$1 AND s.expires_at>now() AND ${access}`,
        [sessionKey(token)],
      )
    ).rows[0] || null
  );
}
// A tab selects its session, never its permissions. Check the stored role even
// when the cookie name matches. Existing single-session logins expire normally.
export async function teamSession(jar: CookieJar, area?: TeamArea) {
  const names = area
    ? [teamCookies[area], legacyCookie]
    : [teamCookies.editor, teamCookies.review, legacyCookie];
  for (const name of names) {
    const token = jar.get(name)?.value;
    if (!token) continue;
    const user = await sessionUser(token);
    if (!user) continue;
    const expected = user.role === "editor" ? "editor" : "review";
    if (area && area !== expected) continue;
    if (name !== legacyCookie && name !== teamCookies[expected]) continue;
    return { name, token, user };
  }
  return null;
}
export async function endSession(token: string) {
  await (
    await database()
  ).query("DELETE FROM sessions WHERE token_hash=$1", [sessionKey(token)]);
}
async function limit(scope: string, max: number) {
  const id = hashToken("team3:" + scope);
  const row = (
    await (
      await database()
    ).query<{ attempts: number }>(
      `INSERT INTO login_attempts(key,attempts,reset_at) VALUES($1,1,now()+interval '15 minutes')
 ON CONFLICT(key) DO UPDATE SET attempts=CASE WHEN login_attempts.reset_at<=now() THEN 1 ELSE login_attempts.attempts+1 END,reset_at=CASE WHEN login_attempts.reset_at<=now() THEN EXCLUDED.reset_at ELSE login_attempts.reset_at END RETURNING attempts`,
      [id],
    )
  ).rows[0];
  if (row.attempts > max)
    throw new HttpError(429, "Too many attempts. Try again in 15 minutes.");
  return id;
}
export async function signIn(raw: unknown, client: string, jar?: CookieJar) {
  const { area, password } = credentials.parse(raw);
  await limit("ip:" + client, 40);
  const bucket = await limit(area + ":" + client, 8);
  await limit("team:" + area, 120);
  const { id } = identities[area],
    db = await database();
  const row = (
    await db.query<{ password_hash: string }>(
      `SELECT u.password_hash FROM users u JOIN editorial_accounts a ON u.id=a.user_id WHERE u.id=$1 AND ${access}`,
      [id],
    )
  ).rows[0];
  const [, salt, expected] = (
    row?.password_hash || "team3:" + "0".repeat(32) + ":" + "0".repeat(128)
  ).split(":");
  const valid = timingSafeEqual(
    await derive(password, salt),
    Buffer.from(expected, "hex"),
  );
  const denied = () => new HttpError(401, "Incorrect password. Try again.");
  if (!row || !valid) throw denied();
  const previous = jar && (await teamSession(jar, area));
  const token = randomBytes(32).toString("hex");
  await db.transaction(async (tx) => {
    const current = await tx.query(
      `SELECT a.user_id FROM editorial_accounts a JOIN users u ON u.id=a.user_id WHERE u.id=$1 AND u.password_hash=$2 AND ${access} FOR UPDATE OF a,u`,
      [id, row.password_hash],
    );
    if (!current.rows.length) throw denied();
    await tx.query("DELETE FROM login_attempts WHERE key=$1", [bucket]);
    if (previous)
      await tx.query("DELETE FROM sessions WHERE token_hash=$1", [
        sessionKey(previous.token),
      ]);
    await tx.query(
      "INSERT INTO sessions(token_hash,user_id,expires_at) VALUES($1,$2,now()+interval '8 hours')",
      [sessionKey(token), id],
    );
    await audit(tx, id, "team login");
  });
  return { token, name: teamCookies[area], replaced: previous?.name };
}
