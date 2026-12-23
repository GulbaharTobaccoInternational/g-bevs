import {
  createCipheriv,
  createDecipheriv,
  randomBytes,
  randomUUID,
  scrypt,
  timingSafeEqual,
} from "node:crypto";
import { TOTP, Secret } from "otpauth";
import { z } from "zod";
import { database, type SQL } from "./db";
import { audit, HttpError, hashToken } from "./auth";
import type { User } from "./model";

export const cookieName = "gbevs-editor-v2";
export const identity = z
  .object({
    email: z.email().max(254).toLowerCase(),
    name: z.string().trim().min(2).max(90),
  })
  .strict();
export const credentials = z
  .object({
    email: z.email().max(254).toLowerCase(),
    password: z.string().max(256),
    code: z.string().max(6).optional(),
  })
  .strict();
export const activation = z
  .object({
    token: z.string().regex(/^[a-f0-9]{64}$/),
    password: z.string().min(14).max(256),
  })
  .strict();
const access =
  "((u.role='administrator' AND a.mfa IS NOT NULL) OR (u.role='editor' AND a.mfa IS NULL)) AND u.active AND NOT a.revoked AND a.invitation IS NULL AND (a.valid_until IS NULL OR a.valid_until > now())";
const profile = "u.id,u.email,u.name,u.role,u.active,u.brands";
const sessionKey = (token: string) => hashToken("editor:v2:" + token);
export function requireGTI(u: User) {
  if (!u.active || u.role !== "administrator")
    throw new HttpError(403, "GTI access required.");
}
function key() {
  const hex = process.env.CMS_MFA_KEY;
  if (!hex || !/^[a-f0-9]{64}$/i.test(hex))
    throw new Error(
      "Configure CMS_MFA_KEY with 32 random bytes in hexadecimal.",
    );
  return Buffer.from(hex, "hex");
}
function seal(id: string, secret: string) {
  const iv = randomBytes(12),
    cipher = createCipheriv("aes-256-gcm", key(), iv);
  cipher.setAAD(Buffer.from(id));
  return Buffer.concat([
    iv,
    cipher.update(secret, "utf8"),
    cipher.final(),
    cipher.getAuthTag(),
  ]).toString("base64");
}
function open(id: string, data: string) {
  const b = Buffer.from(data, "base64"),
    cipher = createDecipheriv("aes-256-gcm", key(), b.subarray(0, 12));
  cipher.setAAD(Buffer.from(id));
  cipher.setAuthTag(b.subarray(-16));
  return Buffer.concat([
    cipher.update(b.subarray(12, -16)),
    cipher.final(),
  ]).toString("utf8");
}
export function authenticator(
  email: string,
  secret = new Secret({ size: 20 }).base32,
) {
  return new TOTP({
    issuer: "G-Bevs GTI",
    label: email,
    secret: Secret.fromBase32(secret),
    period: 30,
    digits: 6,
  });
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
async function passwordRecord(password: string, min: number) {
  if (
    password.trim().length < min ||
    password.length > 256 ||
    /^(.)\1+$/.test(password)
  )
    throw new HttpError(
      400,
      "Use a unique passphrase with at least " + min + " characters.",
    );
  const salt = randomBytes(16).toString("hex");
  return "s2:" + salt + ":" + (await derive(password, salt)).toString("hex");
}
// Called only by the trusted terminal setup, never from a route.
export async function setupGTI(
  input: { name: string; email: string },
  password: string,
  secret: string,
  code: string,
) {
  const { name, email } = identity.parse(input);
  const otp = authenticator(email, secret);
  const timestamp = Date.now(),
    offset = otp.validate({ token: code, timestamp, window: 1 });
  if (offset === null) throw new Error("Authenticator code did not match.");
  const hash = await passwordRecord(password, 18),
    id = randomUUID(),
    mfa = seal(id, secret);
  await (
    await database()
  ).transaction(async (tx) => {
    await tx.query("LOCK TABLE editorial_accounts IN EXCLUSIVE MODE");
    await tx.query(
      "INSERT INTO users(id,name,email,password_hash,role) VALUES($1,$2,$3,$4,'administrator')",
      [id, name, email, hash],
    );
    await tx.query(
      "INSERT INTO editorial_accounts(user_id,mfa,last_step) VALUES($1,$2,$3)",
      [id, mfa, Math.floor(timestamp / 30000) + offset],
    );
    await audit(tx, id, "enroll GTI");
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
export async function endSession(token: string) {
  await (
    await database()
  ).query("DELETE FROM sessions WHERE token_hash=$1", [sessionKey(token)]);
}
async function limit(scope: string, max: number) {
  const id = hashToken("editor:" + scope);
  const row = (
    await (
      await database()
    ).query<{ attempts: number }>(
      `INSERT INTO login_attempts(key,attempts,reset_at) VALUES($1,1,now()+interval '15 minutes')
 ON CONFLICT(key) DO UPDATE SET attempts=CASE WHEN login_attempts.reset_at<=now() THEN 1 ELSE login_attempts.attempts+1 END, reset_at=CASE WHEN login_attempts.reset_at<=now() THEN EXCLUDED.reset_at ELSE login_attempts.reset_at END RETURNING attempts`,
      [id],
    )
  ).rows[0];
  if (row.attempts > max) throw new HttpError(429, "Try again in 15 minutes.");
  return id;
}
export async function signIn(raw: unknown, client: string) {
  const { email, password, code } = credentials.parse(raw);
  await limit("ip:" + client, 60);
  const account = await limit("account:" + email, 8);
  const db = await database();
  const row = (
    await db.query<User & { mfa: string | null; password_hash: string }>(
      `SELECT ${profile},u.password_hash,a.mfa FROM users u JOIN editorial_accounts a ON a.user_id=u.id WHERE u.email=$1 AND ${access}`,
      [email],
    )
  ).rows[0];
  const [, salt, expected] = (
    row?.password_hash || "s2:" + "0".repeat(32) + ":" + "0".repeat(128)
  ).split(":");
  const valid = timingSafeEqual(
    await derive(password, salt),
    Buffer.from(expected, "hex"),
  );
  const denied = () =>
    new HttpError(401, "Check your email, password and authenticator code.");
  if (!row || !valid) throw denied();
  let step: number | null = null;
  if (row.mfa) {
    const otp = authenticator(row.email, open(row.id, row.mfa)),
      timestamp = Date.now();
    const delta = otp.validate({ token: code || "", timestamp, window: 1 });
    if (delta === null) throw denied();
    step = Math.floor(timestamp / 30000) + delta;
  }
  const token = randomBytes(32).toString("hex");
  await db.transaction(async (tx) => {
    const current = (
      await tx.query(
        `SELECT a.user_id FROM editorial_accounts a JOIN users u ON u.id=a.user_id WHERE u.id=$1 AND u.password_hash=$2 AND ${access} FOR UPDATE OF a,u`,
        [row.id, row.password_hash],
      )
    ).rows[0];
    if (!current) throw denied();
    if (
      step !== null &&
      !(
        await tx.query(
          "UPDATE editorial_accounts SET last_step=$1 WHERE user_id=$2 AND last_step<$1 RETURNING user_id",
          [step, row.id],
        )
      ).rows.length
    )
      throw denied();
    await tx.query("DELETE FROM login_attempts WHERE key=$1", [account]);
    await tx.query(
      "INSERT INTO sessions(token_hash,user_id,expires_at) VALUES($1,$2,now()+interval '8 hours')",
      [sessionKey(token), row.id],
    );
    await audit(tx, row.id, "editor login");
  });
  return { token, superAdmin: row.role === "administrator" };
}
export async function activate(raw: unknown, client: string) {
  await limit("activate:" + client, 25);
  const { token, password } = activation.parse(raw);
  const db = await database(),
    digest = hashToken(token);
  if (
    !(
      await db.query(
        "SELECT user_id FROM editorial_accounts WHERE invitation=$1 AND expires>now() AND NOT revoked AND (valid_until IS NULL OR valid_until>now())",
        [digest],
      )
    ).rows.length
  )
    throw new HttpError(400, "Invitation unavailable or expired.");
  const hash = await passwordRecord(password, 14);
  await db.transaction(async (tx) => {
    const id = (
      await tx.query<{ user_id: string }>(
        "UPDATE editorial_accounts SET invitation=NULL,expires=NULL WHERE invitation=$1 AND expires>now() AND NOT revoked AND (valid_until IS NULL OR valid_until>now()) RETURNING user_id",
        [digest],
      )
    ).rows[0]?.user_id;
    if (
      !id ||
      !(
        await tx.query(
          "UPDATE users SET active=true,password_hash=$1 WHERE id=$2 AND role='editor' RETURNING id",
          [hash, id],
        )
      ).rows.length
    )
      throw new HttpError(400, "Invitation unavailable.");
    await audit(tx, id, "activate account");
  });
}
export async function authorizeActor(tx: SQL, user: User) {
  const current = (
    await tx.query<User>(
      `SELECT ${profile} FROM users u JOIN editorial_accounts a ON a.user_id=u.id WHERE u.id=$1 AND ${access} FOR UPDATE OF a,u`,
      [user.id],
    )
  ).rows[0];
  if (!user.active || !current || current.role !== user.role)
    throw new HttpError(403, "Account unavailable.");
}
export async function manage(
  user: User,
  action: "invite" | "suspend" | "resume" | "revoke" | "reissue",
  raw: unknown,
) {
  requireGTI(user);
  const token = randomBytes(32).toString("hex");
  return (await database()).transaction(async (tx) => {
    await authorizeActor(tx, user);
    let id: string;
    if (action === "invite") {
      const { name, email } = identity.parse(raw);
      id = randomUUID();
      await tx.query(
        "INSERT INTO users(id,name,email,password_hash,role,active) VALUES($1,$2,$3,'inactive','editor',false)",
        [id, name, email],
      );
      await tx.query("INSERT INTO editorial_accounts(user_id) VALUES($1)", [
        id,
      ]);
    } else {
      id = z.uuid().parse(raw);
      if (
        !(
          await tx.query(
            "SELECT u.id FROM users u JOIN editorial_accounts a ON a.user_id=u.id WHERE u.id=$1 AND u.role='editor' AND NOT a.revoked FOR UPDATE OF a,u",
            [id],
          )
        ).rows.length
      )
        throw new HttpError(
          403,
          "Only active or invited Mahal accounts can be managed.",
        );
    }
    await tx.query("DELETE FROM sessions WHERE user_id=$1", [id]);
    if (
      action === "resume" &&
      !(
        await tx.query(
          "SELECT id FROM users WHERE id=$1 AND password_hash LIKE 's2:%'",
          [id],
        )
      ).rows.length
    )
      throw new HttpError(409, "Create a new invitation first.");
    const invite = action === "invite" || action === "reissue";
    await tx.query(
      "UPDATE users SET active=$1,password_hash=CASE WHEN $2 THEN 'inactive' ELSE password_hash END WHERE id=$3",
      [action === "resume", invite || action === "revoke", id],
    );
    await tx.query(
      "UPDATE editorial_accounts SET invitation=$1,expires=CASE WHEN $2 THEN now()+interval '24 hours' ELSE NULL END, revoked=$3 WHERE user_id=$4",
      [invite ? hashToken(token) : null, invite, action === "revoke", id],
    );
    await audit(tx, user.id, action + " Mahal account", null, null, { id });
    return invite ? { token } : { ok: true };
  });
}
