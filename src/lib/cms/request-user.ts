import { cookies } from "next/headers";
import { sessionUser, cookieName } from "./accounts";
export async function requestUser() {
  return sessionUser((await cookies()).get(cookieName)?.value);
}
