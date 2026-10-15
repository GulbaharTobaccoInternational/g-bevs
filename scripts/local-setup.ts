import { randomBytes } from "node:crypto";
import { mkdir, writeFile } from "node:fs/promises";
import { bootstrapAdmin } from "../src/lib/cms/auth";
import { ensureSeed } from "../src/lib/cms/seed";
if (process.env.DATABASE_URL)
  throw new Error("Use cms:admin for an external database.");
async function main() {
  await ensureSeed();
  const email = "admin@gbevs.local",
    password = randomBytes(24).toString("base64url");
  await bootstrapAdmin(email, password, "Local Administrator");
  await mkdir(".data", { recursive: true });
  await writeFile(
    ".data/LOCAL-ACCESS.txt",
    `Local G-Bevs Content Studio\nURL: http://127.0.0.1:3000/admin\nEmail: ${email}\nPassword: ${password}\n\nThis file is private and excluded from Git. Use this account only for local review.\n`,
    { mode: 0o600, flag: "wx" },
  );
  console.log(
    "Local administrator created. Credentials saved in .data/LOCAL-ACCESS.txt.",
  );
}
main()
  .then(() => process.exit(0))
  .catch((e) => {
    console.error(e.message);
    process.exit(1);
  });
