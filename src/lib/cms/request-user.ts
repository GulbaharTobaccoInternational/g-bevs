import { cookies } from "next/headers";
import { teamSession, type TeamArea } from "./accounts";
import { HttpError } from "./auth";

export function requestArea(request: Request): TeamArea | undefined {
  const area = request.headers.get("X-CMS-Area");
  if (area === null) return undefined;
  if (area === "editor" || area === "review") return area;
  throw new HttpError(400, "Unknown workspace.");
}

export async function requestUser(area?: TeamArea) {
  return (await teamSession(await cookies(), area))?.user ?? null;
}
