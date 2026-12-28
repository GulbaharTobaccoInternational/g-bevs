import { readFile, writeFile, mkdir } from "node:fs/promises";
import { createInterface } from "node:readline/promises";
import { Writable } from "node:stream";
import { database } from "../src/lib/cms/db";
import { teamRecords, configureTeams } from "../src/lib/cms/accounts";
const file = ".data/team-passwords.json";
async function main() {
  switch (process.argv[2]) {
    case "migrate": {
      const db = await database();
      for (const path of [
        "db/008_approvals.sql",
        "db/009_approval_mail.sql",
        "db/010_smtp2go.sql",
      ]) {
        const sql = await readFile(path, "utf8");
        await db.transaction(async (tx) => {
          for (const s of sql
            .split(";")
            .map((x) => x.trim())
            .filter(Boolean))
            await tx.query(s);
        });
      }
      console.log("Approval migrations applied.");
      return;
    }
    case "prepare": {
      if (!process.stdin.isTTY || !process.stdout.isTTY)
        throw Error("Use a private interactive terminal.");
      const hidden = createInterface({
        input: process.stdin,
        terminal: true,
        output: new Writable({
          write(_a, _b, done) {
            done();
          },
        }),
      });
      const ask = (prompt: string) => {
        process.stdout.write(prompt + "  › ");
        return hidden.question("");
      };
      const pair = async (label: string) => {
        const password = await ask(label);
        if (password !== (await ask("\nRepeat password")))
          throw Error("Passwords did not match.");
        return password;
      };
      const records = await teamRecords(
        await pair("GGT editor password (16+ characters)"),
        await pair("\nStronger GTI password (24+ characters)"),
      );
      hidden.close();
      await mkdir(".data", { recursive: true, mode: 0o700 });
      await writeFile(file, JSON.stringify(records), { mode: 0o600 });
      console.log(
        "\nBoth password hashes are ready. No website settings have been changed.",
      );
      return;
    }
    case "apply": {
      if (!process.env.DATABASE_URL)
        throw Error("Set the intended database explicitly.");
      await configureTeams(JSON.parse(await readFile(file, "utf8")));
      console.log("Both team passwords applied. Old team sessions signed out.");
      return;
    }
    default:
      throw Error("Choose migrate, prepare or apply.");
  }
}
main()
  .then(() => process.exit(0))
  .catch((e) => {
    console.error(
      e.code ? "Check the target, access and migrations." : e.message,
    );
    process.exit(1);
  });
