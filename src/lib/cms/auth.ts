import {
  randomBytes,
  scrypt,
  timingSafeEqual,
  createHash,
  randomUUID,
} from "node:crypto";
import { promisify } from "node:util";
import { database, type SQL } from "./db";
import type { User } from "./model";
const derive = promisify(scrypt);
export class HttpError extends Error {
  constructor(
    public status: number,
    message: string,
  ) {
    super(message);
  }
}
export async function passwordHash(password: string) {
  if (password.length < 12 || password.length > 256)
    throw new HttpError(400, "Use a password between 12 and 256 characters.");
  const salt = randomBytes(16).toString("hex");
  const key = (await derive(password, salt, 64)) as Buffer;
  return `${salt}:${key.toString("hex")}`;
}
export async function verifyPassword(password: string, hash: string) {
  const [salt, expected] = hash.split(":");
  const key = (await derive(password, salt, 64)) as Buffer;
  const b = Buffer.from(expected, "hex");
  return b.length === key.length && timingSafeEqual(b, key);
}
export const hashToken = (token: string) =>
  createHash("sha256").update(token).digest("hex");
export async function audit(
  tx: SQL,
  actor: string | null,
  action: string,
  document: string | null = null,
  locale: string | null = null,
  details: unknown = {},
) {
  await tx.query(
    "INSERT INTO activity(id,actor_id,action,document_id,locale,details) VALUES($1,$2,$3,$4,$5,$6)",
    [randomUUID(), actor, action, document, locale, JSON.stringify(details)],
  );
}
export async function getUser(token?: string): Promise<User | null> {
  if (!token || token.length !== 64) return null;
  const db = await database();
  return (
    (
      await db.query<User>(
        "SELECT u.id,u.email,u.name,u.role,u.brands,u.active FROM sessions s JOIN users u ON u.id=s.user_id WHERE s.token_hash=$1 AND s.expires_at>now() AND u.active=true",
        [hashToken(token)],
      )
    ).rows[0] || null
  );
}
export async function login(email: string, password: string) {
  const db = await database();
  const normalized = email.toLowerCase().trim();
  const key = hashToken(normalized);
  await db.query(
    "INSERT INTO login_attempts(key,attempts,reset_at) VALUES($1,1,now()+interval '15 minutes') ON CONFLICT(key) DO UPDATE SET attempts=CASE WHEN login_attempts.reset_at<now() THEN 1 ELSE login_attempts.attempts+1 END, reset_at=CASE WHEN login_attempts.reset_at<now() THEN now()+interval '15 minutes' ELSE login_attempts.reset_at END",
    [key],
  );
  const a = (
    await db.query<{ attempts: number }>(
      "SELECT attempts FROM login_attempts WHERE key=$1",
      [key],
    )
  ).rows[0];
  if (a.attempts > 10)
    throw new HttpError(429, "Too many attempts. Try again in 15 minutes.");
  const row = (
    await db.query<User & { password_hash: string }>(
      "SELECT * FROM users WHERE email=$1 AND active=true",
      [normalized],
    )
  ).rows[0];
  const dummy = "00000000000000000000000000000000:" + "0".repeat(128);
  const valid = await verifyPassword(password, row?.password_hash || dummy);
  if (!row || !valid)
    throw new HttpError(401, "Email or password is incorrect.");
  const token = randomBytes(32).toString("hex");
  await db.transaction(async (tx) => {
    await tx.query("DELETE FROM login_attempts WHERE key=$1", [key]);
    await tx.query(
      "INSERT INTO sessions(token_hash,user_id,expires_at) VALUES($1,$2,now()+interval '8 hours')",
      [hashToken(token), row.id],
    );
    await audit(tx, row.id, "login");
  });
  return {
    token,
    user: {
      id: row.id,
      email: row.email,
      name: row.name,
      role: row.role,
      brands: row.brands,
      active: row.active,
    },
  };
}
export function checkOrigin(request: Request) {
  const url = new URL(request.url);
  const expected = process.env.CMS_ORIGIN || `${url.protocol}//${request.headers.get("host") || url.host}`;
  if (request.headers.get("origin") !== expected)
    throw new HttpError(403, "The request must come from this website.");
}
export async function bootstrapAdmin(
  email: string,
  password: string,
  name = "Administrator",
) {
  const db = await database();
  const hash = await passwordHash(password);
  return db.transaction(async (tx) => {
    await tx.query("LOCK TABLE users IN EXCLUSIVE MODE");
    if ((await tx.query("SELECT id FROM users LIMIT 1")).rows.length)
      throw new HttpError(
        409,
        "An administrator already exists. Use Users & Permissions.",
      );
    const id = randomUUID();
    await tx.query(
      "INSERT INTO users(id,email,name,password_hash,role) VALUES($1,$2,$3,$4,'administrator')",
      [id, email.toLowerCase().trim(), name, hash],
    );
    await audit(tx, id, "bootstrap administrator");
    return id;
  });
}
