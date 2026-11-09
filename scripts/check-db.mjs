// Checks a database from your Mac: can we connect, which migrations ran, how much data is there.
// Prints no passwords or member details.  Usage: npm run hostinger:check
import mysql from "mysql2/promise";
import { readdir } from "node:fs/promises";
import { getDbConfig } from "./db-config.mjs";

async function main() {
  const cfg = getDbConfig();
  console.log(`Connecting to ${cfg.database} on ${cfg.host}:${cfg.port} as ${cfg.user} …`);
  const c = await mysql.createConnection({ ...cfg, connectTimeout: 10_000 });
  try {
    const [[v]] = await c.query("SELECT VERSION() AS v");
    console.log(`Connected. Server: ${v.v}`);
    const files = (await readdir("db/migrations")).filter((f) => f.endsWith(".sql")).sort();
    let applied = [];
    try {
      const [rows] = await c.query("SELECT filename FROM schema_migrations ORDER BY filename");
      applied = rows.map((r) => r.filename);
    } catch {
      console.log("No migrations have run yet.");
    }
    const pending = files.filter((f) => !applied.includes(f));
    console.log(`Migrations: ${applied.length} applied, ${pending.length} pending${pending.length ? ` (${pending.join(", ")}) → run npm run hostinger:migrate` : ""}`);
    for (const t of ["member_accounts", "member_roles", "growth_profiles", "startups", "member_plans"]) {
      try {
        const [[r]] = await c.query(`SELECT COUNT(*) AS n FROM ${t}`);
        console.log(`  ${t}: ${r.n}`);
      } catch {
        console.log(`  ${t}: (table not created yet)`);
      }
    }
  } finally {
    await c.end();
  }
}

main().catch((error) => {
  const hint = error.code === "ECONNREFUSED" || error.code === "ETIMEDOUT" || error.code === "ER_HOST_NOT_PRIVILEGED" || error.code === "ER_ACCESS_DENIED_ERROR"
    ? "\nCheck hPanel → Databases → Remote MySQL allows your current IP, and that DB_HOST is the remote host shown there (not localhost)."
    : "";
  console.error(`Database check failed: ${error.code ?? ""} ${error.message}${hint}`);
  process.exitCode = 1;
});
