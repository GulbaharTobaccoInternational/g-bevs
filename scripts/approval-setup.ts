import { readFile } from "node:fs/promises";
import { createInterface } from "node:readline/promises";
import { Writable } from "node:stream";
import { database } from "../src/lib/cms/db";
import { setupGTI, authenticator, identity } from "../src/lib/cms/accounts";
async function main() {
  const db = await database();
  if (process.argv[2] === "migrate") {
    const sql = await readFile("db/008_approvals.sql", "utf8");
    await db.transaction(async (tx) => {
      for (const s of sql
        .split(";")
        .map((x) => x.trim())
        .filter(Boolean))
        await tx.query(s);
    });
    console.log("Approval migration applied.");
    return;
  }
  if (!process.stdin.isTTY || !process.stdout.isTTY)
    throw Error("Use a private interactive terminal.");
  const readline = createInterface({
    input: process.stdin,
    output: process.stdout,
  });
  const name = await readline.question("Full name > "),
    email = await readline.question("GTI email > ");
  readline.close();
  identity.parse({ name, email });
  const secret = authenticator(email).secret.base32;
  console.log(
    "Enter this private setup key in your authenticator app. Use time-based codes, six digits, 30 seconds.\n" +
      secret,
  );
  const hidden = createInterface({
    input: process.stdin,
    terminal: true,
    output: new Writable({
      write(_a, _b, done) {
        done();
      },
    }),
  });
  const ask = (label: string) => {
    process.stdout.write(label + " > ");
    return hidden.question("");
  };
  const password = await ask("Password, at least 18 characters");
  if (password !== (await ask("\nConfirm password")))
    throw Error("Passwords did not match.");
  const code = await ask("\nAuthenticator code");
  hidden.close();
  await setupGTI({ name, email }, password, secret, code);
  console.clear();
  console.log(
    "GTI account enrolled. Clear terminal scrollback. Wait for a fresh code. Verify sign-in with /superadmin before switching production.",
  );
}
main()
  .then(() => process.exit(0))
  .catch((e) => {
    console.error(
      e.code
        ? "Setup failed. Check the migration, account and database."
        : e.message,
    );
    process.exit(1);
  });
