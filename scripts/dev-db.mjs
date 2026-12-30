// Runs a private MySQL server for local development on 127.0.0.1:3307, with its
// data in .dev-mysql/. It never touches a MySQL service already on the machine.
// Usage: npm run db:dev   (leave it running, Ctrl+C to stop)
import { spawn, spawnSync } from "node:child_process";
import crypto from "node:crypto";
import fs from "node:fs";
import net from "node:net";
import path from "node:path";
import mariadb from "mariadb";

const PORT = 3307;
const root = path.resolve(import.meta.dirname, "..");
const base = path.join(root, ".dev-mysql");
const data = path.join(base, "data");
const secretFile = path.join(base, "credentials.json");
const envFile = path.join(root, ".env");

const running = await new Promise((resolve) => {
  const s = net.connect(PORT, "127.0.0.1");
  s.once("connect", () => { s.destroy(); resolve(true); });
  s.once("error", () => resolve(false));
});
if (running) {
  console.log(`MySQL is already running on 127.0.0.1:${PORT}.`);
  process.exit(0);
}

const mysqld =
  process.env.MYSQLD_PATH ??
  ["C:/Program Files/MySQL/MySQL Server 8.4/bin/mysqld.exe", "C:/Program Files/MySQL/MySQL Server 8.0/bin/mysqld.exe", "/usr/sbin/mysqld", "/opt/homebrew/bin/mysqld"].find((p) => fs.existsSync(p));
if (!mysqld) {
  console.error("mysqld was not found. Install MySQL 8 or set MYSQLD_PATH.");
  process.exit(1);
}

fs.mkdirSync(base, { recursive: true });
if (!fs.existsSync(data)) {
  console.log("Creating the development database (first run only)...");
  const r = spawnSync(mysqld, ["--no-defaults", "--initialize-insecure", `--datadir=${data}`], { stdio: "inherit" });
  if (r.status !== 0) process.exit(r.status ?? 1);
}

const server = spawn(
  mysqld,
  ["--no-defaults", `--datadir=${data}`, `--port=${PORT}`, "--bind-address=127.0.0.1", "--mysqlx=OFF", "--console"],
  { stdio: ["ignore", "ignore", fs.openSync(path.join(base, "server.log"), "a")] },
);
server.on("exit", (code) => process.exit(code ?? 0));
for (const s of ["SIGINT", "SIGTERM"]) process.on(s, () => server.kill());

async function connect(password) {
  for (let i = 0; i < 60; i++) {
    try {
      return await mariadb.createConnection({ host: "127.0.0.1", port: PORT, user: "root", password, allowPublicKeyRetrieval: true });
    } catch (e) {
      if (e.errno === 1045) throw e;
      await new Promise((r) => setTimeout(r, 500));
    }
  }
  throw new Error("MySQL did not start. See .dev-mysql/server.log");
}

if (!fs.existsSync(secretFile)) {
  const creds = { root: crypto.randomBytes(18).toString("hex"), app: crypto.randomBytes(18).toString("hex") };
  const c = await connect("");
  await c.query("CREATE DATABASE IF NOT EXISTS zanskar CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci");
  await c.query(`CREATE USER IF NOT EXISTS 'zanskar'@'localhost' IDENTIFIED BY '${creds.app}'`);
  // Global rights are needed only because `prisma migrate dev` creates a shadow database.
  await c.query("GRANT ALL PRIVILEGES ON *.* TO 'zanskar'@'localhost'");
  await c.query(`ALTER USER 'root'@'localhost' IDENTIFIED BY '${creds.root}'`);
  await c.end();
  fs.writeFileSync(secretFile, JSON.stringify(creds, null, 2));
}
const creds = JSON.parse(fs.readFileSync(secretFile, "utf8"));
await (await connect(creds.root)).end();

const url = `mysql://zanskar:${creds.app}@127.0.0.1:${PORT}/zanskar`;
if (!fs.existsSync(envFile)) {
  const env = fs
    .readFileSync(path.join(root, ".env.example"), "utf8")
    .replace(/^DATABASE_URL=.*$/m, `DATABASE_URL="${url}"`)
    .replace(/^NEXT_PUBLIC_SITE_URL=.*$/m, 'NEXT_PUBLIC_SITE_URL="http://localhost:3000"')
    .replace(/^APP_SECRET=.*$/m, `APP_SECRET="${crypto.randomBytes(32).toString("hex")}"`);
  fs.writeFileSync(envFile, env);
  console.log("Created .env with local development values.");
}
console.log(`MySQL is ready on 127.0.0.1:${PORT}. Press Ctrl+C to stop.`);
