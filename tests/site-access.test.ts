import { createHmac } from "node:crypto";
import { before, test } from "node:test";
import assert from "node:assert/strict";
import { mkdtemp } from "node:fs/promises";
import { tmpdir } from "node:os";
import path from "node:path";
import {
  ACCESS_SECONDS,
  createAccessSession,
  validAccessSession,
  safeReturnPath,
} from "../src/lib/site-access/session";
import { unlockPreview } from "../src/lib/site-access/login";
import { stagingPublisher } from "../src/lib/cms/staging-publisher";
import { database } from "../src/lib/cms/db";
import { ensureSeed } from "../src/lib/cms/seed";
import { permitted } from "../src/lib/cms/model";

before(async () => {
  delete process.env.DATABASE_URL;
  delete process.env.VERCEL;
  process.env.CMS_DATA_DIR = path.join(
    await mkdtemp(path.join(tmpdir(), "gbevs-access-test-")),
    "db",
  );
  process.env.STAGING_SHARED_ACCESS = "true";
  process.env.SITE_ACCESS_PIN = "7302";
  process.env.SITE_ACCESS_SECRET = "test-only-key-".repeat(5);
  await ensureSeed();
});

test("admin sessions reject tampering, expiry, PIN rotation and disabled staging", () => {
  const now = Date.now();
  const token = createAccessSession(now);
  assert.equal(validAccessSession(token, now), true);
  const oldKey = createHmac("sha256", process.env.SITE_ACCESS_SECRET!)
    .update(process.env.SITE_ACCESS_PIN!)
    .digest();
  const payload = token.split(".").slice(0, 3).join(".");
  const oldSignature = createHmac("sha256", oldKey)
    .update(payload)
    .digest("hex");
  assert.equal(validAccessSession(payload + "." + oldSignature, now), false);
  assert.equal(validAccessSession(token + "x", now), false);
  assert.equal(validAccessSession(token.replace(/^1\./, "2."), now), false);
  assert.equal(validAccessSession(token, now + ACCESS_SECONDS * 1000), false);
  process.env.SITE_ACCESS_PIN = "7303";
  assert.equal(validAccessSession(token, now), false);
  process.env.SITE_ACCESS_PIN = "7302";
  process.env.STAGING_SHARED_ACCESS = "false";
  assert.equal(validAccessSession(token, now), false);
  process.env.STAGING_SHARED_ACCESS = "true";
  const secret = process.env.SITE_ACCESS_SECRET;
  delete process.env.SITE_ACCESS_SECRET;
  assert.equal(validAccessSession(token, now), false);
  assert.throws(() => createAccessSession(now));
  process.env.SITE_ACCESS_SECRET = secret;
});

test("wrong PIN attempts are rejected and rate limited in persistent storage", async () => {
  for (let i = 0; i < 8; i++)
    await assert.rejects(unlockPreview("9999", "rate-limit-test"), {
      status: 401,
    });
  await assert.rejects(unlockPreview("7302", "rate-limit-test"), {
    status: 429,
  });
  const token = await unlockPreview("7302", "different-client");
  assert.equal(validAccessSession(token), true);
  assert.equal(
    (
      await (
        await database()
      ).query("SELECT * FROM login_attempts WHERE attempts=9")
    ).rows.length,
    1,
  );
});

test("shared preview actor can publish all three active brands", async () => {
  const actor = await stagingPublisher();
  const docs = (
    await (
      await database()
    ).query<{
      id: string;
      slug: string;
      kind: "page";
      brand: string;
      name: string;
      position: number;
    }>("SELECT * FROM documents")
  ).rows;
  assert.equal(actor.role, "publisher");
  assert.equal(
    permitted(
      actor,
      docs.find((d) => d.id === "milano-home")!,
      "publish",
    ),
    true,
  );
  assert.equal(
    permitted(
      actor,
      docs.find((d) => d.id === "chillup-home")!,
      "publish",
    ),
    true,
  );
  assert(
    permitted(
      actor,
      docs.find((d) => d.id === "sippy-home")!,
      "publish",
    ),
  );
  assert.equal((await stagingPublisher()).id, actor.id);
});

test("access return paths stay on the same site", () => {
  for (const path of [
    "https://example.test",
    "//example.test",
    "/\\example.test",
    "/access?next=/admin",
    "/\nexample.test",
  ])
    assert.equal(safeReturnPath(path), "/");
  assert.equal(safeReturnPath("/admin"), "/admin");
  assert.equal(
    safeReturnPath("/ps-AF/milano?preview=1"),
    "/ps-AF/milano?preview=1",
  );
});
