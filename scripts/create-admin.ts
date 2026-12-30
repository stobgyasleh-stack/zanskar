// Creates an administrator, or resets the password of an existing one.
//   npm run admin:create
// Nothing is hardcoded: you are asked for each value. For automation, set
// ADMIN_NAME, ADMIN_EMAIL and ADMIN_PASSWORD in the environment instead.
import "dotenv/config";
import readline from "node:readline/promises";
import { Writable } from "node:stream";
import { z } from "zod";
import { db } from "../src/lib/db";
import { hashPassword, MIN_PASSWORD } from "../src/lib/password";

async function main() {
  let muted = false;
  const out = new Writable({ write(chunk, _e, cb) { if (!muted) process.stdout.write(chunk); cb(); } });
  const rl = readline.createInterface({ input: process.stdin, output: out, terminal: true });
  const ask = async (label: string, env?: string, hidden = false) => {
    if (env) return env;
    if (hidden) { process.stdout.write(label); muted = true; }
    const v = await rl.question(hidden ? "" : label);
    if (hidden) { muted = false; process.stdout.write("\n"); }
    return v;
  };
  const name = (await ask("Name: ", process.env.ADMIN_NAME)).trim() || "Administrator";
  const email = (await ask("Email: ", process.env.ADMIN_EMAIL)).trim().toLowerCase();
  const password = await ask(`Password (at least ${MIN_PASSWORD} characters): `, process.env.ADMIN_PASSWORD, true);
  rl.close();
  if (!z.email().safeParse(email).success) throw new Error("That is not a valid email address.");
  if (password.length < MIN_PASSWORD) throw new Error(`The password needs at least ${MIN_PASSWORD} characters.`);
  const passwordHash = await hashPassword(password);
  const user = await db.adminUser.upsert({
    where: { email },
    update: { name, passwordHash, role: "ADMIN", active: true },
    create: { name, email, passwordHash, role: "ADMIN" },
  });
  await db.adminSession.deleteMany({ where: { userId: user.id } });
  console.log(`Administrator ready: ${email}. Sign in at /admin/login`);
}

main().then(() => db.$disconnect()).catch(async (e) => { console.error(e.message); await db.$disconnect(); process.exit(1); });
