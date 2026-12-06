import { stdin, stdout } from "node:process";
import { createInterface } from "node:readline/promises";
import bcrypt from "bcryptjs";
import { sql } from "drizzle-orm";

let databaseUrl: string | undefined;

function readHidden(prompt: string): Promise<string> {
  if (!stdin.isTTY || typeof stdin.setRawMode !== "function") {
    return Promise.reject(
      new Error(
        "Run this command in an interactive terminal so the password can be hidden.",
      ),
    );
  }

  stdin.setEncoding("utf8");
  stdin.setRawMode(true);
  stdin.resume();
  stdout.write(prompt);

  return new Promise((resolve, reject) => {
    let value = "";

    const cleanup = () => {
      stdin.off("data", onData);
      stdin.setRawMode(false);
      stdin.pause();
      stdout.write("\n");
    };

    const onData = (chunk: string) => {
      for (const character of chunk) {
        if (character === "\u0003" || character === "\u0004") {
          cleanup();
          reject(new Error("Admin setup cancelled."));
          return;
        }
        if (character === "\r" || character === "\n") {
          cleanup();
          resolve(value);
          return;
        }
        if (character === "\u007f" || character === "\b") {
          if (value) {
            value = Array.from(value).slice(0, -1).join("");
            stdout.write("\b \b");
          }
        } else if (character >= " ") {
          value += character;
          stdout.write("*");
        }
      }
    };

    stdin.on("data", onData);
  });
}

async function createFirstAdmin(): Promise<void> {
  databaseUrl =
    process.env.DATABASE_URL ??
    (await readHidden("PostgreSQL connection string (hidden): "));
  let parsedDatabaseUrl: URL;
  try {
    parsedDatabaseUrl = new URL(databaseUrl);
  } catch {
    throw new Error("Enter a valid PostgreSQL connection string.");
  }
  if (
    parsedDatabaseUrl.protocol !== "postgres:" &&
    parsedDatabaseUrl.protocol !== "postgresql:"
  ) {
    throw new Error("The database connection string must use PostgreSQL.");
  }
  process.env.DATABASE_URL = databaseUrl;

  const prompts = createInterface({ input: stdin, output: stdout });
  let name: string;
  let email: string;
  try {
    name = (await prompts.question("Administrator name: ")).trim();
    email = (await prompts.question("Administrator email: "))
      .trim()
      .toLowerCase();
  } finally {
    prompts.close();
  }

  if (!name) throw new Error("Administrator name is required.");
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    throw new Error("Enter a valid administrator email address.");
  }

  const password = await readHidden("Password (12-72 UTF-8 bytes): ");
  const confirmation = await readHidden("Confirm password: ");
  const passwordBytes = Buffer.byteLength(password, "utf8");
  if (password !== confirmation) throw new Error("Passwords do not match.");
  if (passwordBytes < 12 || passwordBytes > 72) {
    throw new Error("Use a password between 12 and 72 UTF-8 bytes.");
  }

  const passwordHash = await bcrypt.hash(password, 12);
  const { adminUsersTable, db, pool } = await import("@workspace/db");

  try {
    await db.transaction(async (tx) => {
      await tx.execute(sql`LOCK TABLE ${adminUsersTable} IN EXCLUSIVE MODE`);
      const [existingAdmin] = await tx
        .select({ id: adminUsersTable.id })
        .from(adminUsersTable)
        .limit(1);
      if (existingAdmin) {
        throw new Error(
          "An admin account already exists; use the admin panel to manage accounts.",
        );
      }

      await tx.insert(adminUsersTable).values({
        name,
        email,
        passwordHash,
        role: "super_admin",
        permissions: [],
        isActive: true,
      });
    });
  } finally {
    await pool.end();
  }

  stdout.write("Created the first super administrator account.\n");
}

createFirstAdmin().catch((error: unknown) => {
  const message =
    error instanceof Error ? error.message : "Admin setup failed.";
  console.error(
    databaseUrl ? message.replaceAll(databaseUrl, "[redacted]") : message,
  );
  process.exitCode = 1;
});
