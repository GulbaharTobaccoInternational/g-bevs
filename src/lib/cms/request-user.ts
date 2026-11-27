import { cookies } from "next/headers";
import { getUser } from "./auth";
import { stagingPublisher } from "./staging-publisher";
import {
  ACCESS_COOKIE,
  sharedAccessEnabled,
  validAccessSession,
} from "../site-access/session";

/** Keep the original account flow available when staging access is disabled. */
export async function requestUser() {
  const jar = await cookies();
  if (!sharedAccessEnabled()) return getUser(jar.get("g-bevs-session")?.value);
  if (!validAccessSession(jar.get(ACCESS_COOKIE)?.value)) return null;
  return stagingPublisher();
}
