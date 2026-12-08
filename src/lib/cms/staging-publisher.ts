import { randomBytes } from "node:crypto";
import { database } from "./db";
import { passwordHash } from "./auth";
import type { User } from "./model";

/** A real, restricted actor preserves revision/audit foreign keys. No account password is exposed. */
export async function stagingPublisher(): Promise<User> {
  const db = await database();
  const id = "internal-brand-preview";
  const existing = (
    await db.query<User>(
      "SELECT id,email,name,role,brands,active FROM users WHERE id=$1",
      [id],
    )
  ).rows[0];
  if (existing) return existing;
  await db.query(
    "INSERT INTO users(id,email,name,password_hash,role,brands) VALUES($1,$2,$3,$4,'publisher',$5) ON CONFLICT(id) DO NOTHING",
    [
      id,
      "brand-preview@internal.invalid",
      "G-Bevs Internal Preview",
      await passwordHash(randomBytes(48).toString("hex")),
      JSON.stringify(["milano", "chillup"]),
    ],
  );
  return (
    await db.query<User>(
      "SELECT id,email,name,role,brands,active FROM users WHERE id=$1",
      [id],
    )
  ).rows[0];
}
