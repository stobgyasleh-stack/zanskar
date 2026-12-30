// npm run dev: starts the project's own database if .env uses it and it is not
// running yet, then starts the website.
import "dotenv/config";
import { spawn } from "node:child_process";
import net from "node:net";
import path from "node:path";

const root = path.resolve(import.meta.dirname, "..");
const url = process.env.DATABASE_URL;
const ownDatabase = !!url && /@(127\.0\.0\.1|localhost):3307\//.test(url);

const isOpen = (port) =>
  new Promise((resolve) => {
    const s = net.connect(port, "127.0.0.1");
    s.once("connect", () => { s.destroy(); resolve(true); });
    s.once("error", () => resolve(false));
  });

let database;
if (ownDatabase && !(await isOpen(3307))) {
  database = spawn(process.execPath, ["scripts/dev-db.mjs"], { cwd: root, stdio: ["ignore", "pipe", "inherit"] });
  await new Promise((resolve) => {
    database.stdout.on("data", (chunk) => {
      process.stdout.write(chunk);
      if (String(chunk).includes("is ready")) resolve();
    });
    database.once("exit", () => {
      console.error("The database could not start. See .dev-mysql/server.log");
      process.exit(1);
    });
  });
  database.removeAllListeners("exit");
}

const site = spawn(process.execPath, ["node_modules/next/dist/bin/next", "dev", ...process.argv.slice(2)], { cwd: root, stdio: "inherit" });
// Ctrl+C reaches the website and the database directly. Wait for them to finish.
process.on("SIGINT", () => {});
site.on("exit", (code) => {
  database?.kill();
  process.exit(code ?? 0);
});
