import { createInterface } from "node:readline/promises";
import { stdin, stdout } from "node:process";
import { bootstrapAdmin } from "../src/lib/cms/auth";
import { ensureSeed } from "../src/lib/cms/seed";
const rl = createInterface({ input: stdin, output: stdout });
try {
  const email =
    process.env.ADMIN_EMAIL || (await rl.question("Administrator email: "));
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email))
    throw new Error("A valid email is required.");
  const password =
    process.env.ADMIN_PASSWORD ||
    (await rl.question(
      "New password (12+ characters; input is visible in this terminal): ",
    ));
  await ensureSeed();
  await bootstrapAdmin(email, password);
  console.log("Administrator created. Sign in at /admin.");
} catch (e) {
  console.error(e instanceof Error ? e.message : "Setup failed");
  process.exitCode = 1;
} finally {
  rl.close();
  process.exit(process.exitCode || 0);
}
