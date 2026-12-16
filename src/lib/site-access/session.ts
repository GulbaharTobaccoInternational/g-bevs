import {
  createHash,
  createHmac,
  randomBytes,
  timingSafeEqual,
} from "node:crypto";

export const ACCESS_COOKIE = "g-bevs-admin";
export const ACCESS_SECONDS = 7 * 24 * 60 * 60;
export const sharedAccessEnabled = () =>
  process.env.STAGING_SHARED_ACCESS === "true";

function signingKey() {
  const pin = process.env.SITE_ACCESS_PIN;
  const secret = process.env.SITE_ACCESS_SECRET;
  if (!pin || !secret || secret.length < 32)
    throw new Error("Shared preview access is not configured.");
  // A former public visitor's signed preview cookie must never grant editor access.
  return createHmac("sha256", secret).update("admin:v1:").update(pin).digest();
}

export function matchesAccessPin(value: string) {
  signingKey();
  const digest = (s: string) => createHash("sha256").update(s).digest();
  return timingSafeEqual(digest(value), digest(process.env.SITE_ACCESS_PIN!));
}

export function createAccessSession(now = Date.now()) {
  const payload = `1.${Math.floor(now / 1000) + ACCESS_SECONDS}.${randomBytes(24).toString("hex")}`;
  const signature = createHmac("sha256", signingKey())
    .update(payload)
    .digest("hex");
  return `${payload}.${signature}`;
}

export function validAccessSession(token?: string, now = Date.now()) {
  if (!sharedAccessEnabled() || !token || token.length > 200) return false;
  try {
    const parts = token.split(".");
    if (
      parts.length !== 4 ||
      parts[0] !== "1" ||
      !/^\d+$/.test(parts[1]) ||
      !/^[a-f0-9]{48}$/.test(parts[2]) ||
      !/^[a-f0-9]{64}$/.test(parts[3])
    )
      return false;
    const expiry = Number(parts[1]);
    const seconds = Math.floor(now / 1000);
    if (expiry <= seconds || expiry > seconds + ACCESS_SECONDS) return false;
    const expected = createHmac("sha256", signingKey())
      .update(parts.slice(0, 3).join("."))
      .digest();
    return timingSafeEqual(expected, Buffer.from(parts[3], "hex"));
  } catch {
    return false;
  }
}

export function safeReturnPath(value: unknown) {
  if (
    typeof value !== "string" ||
    !/^\/(?!\/)[^\\\x00-\x20]*$/.test(value) ||
    value.startsWith("/access")
  )
    return "/";
  return value;
}
