import { database } from "../cms/db";
import { hashToken, HttpError } from "../cms/auth";
import { createAccessSession, matchesAccessPin } from "./session";

/** The counter lives in Postgres, so limits survive cold starts and deployments. */
export async function unlockPreview(pin: string, client: string) {
  const db = await database();
  const key = hashToken(`shared-preview:${client}`);
  const { rows } = await db.query<{ attempts: number }>(
    "INSERT INTO login_attempts(key,attempts,reset_at) VALUES($1,1,now()+interval '15 minutes') ON CONFLICT(key) DO UPDATE SET attempts=CASE WHEN login_attempts.reset_at<now() THEN 1 ELSE login_attempts.attempts+1 END, reset_at=CASE WHEN login_attempts.reset_at<now() THEN now()+interval '15 minutes' ELSE login_attempts.reset_at END RETURNING attempts",
    [key],
  );
  if (rows[0].attempts > 8)
    throw new HttpError(
      429,
      "Too many attempts. Please try again in 15 minutes.",
    );
  if (!matchesAccessPin(pin))
    throw new HttpError(401, "That access code is incorrect.");
  const token = createAccessSession();
  await db.query("DELETE FROM login_attempts WHERE key=$1", [key]);
  return token;
}
