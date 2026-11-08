// Shared DB settings for the command-line scripts (migrate, make-admin).
// Run them with Node's --env-file so .env.local is loaded, e.g.
//   node --env-file=.env.local scripts/migrate.mjs

const REQUIRED = ["DB_HOST", "DB_USER", "DB_PASS", "DB_NAME"];

export function getDbConfig() {
  const missing = REQUIRED.filter((name) => !process.env[name]);
  if (missing.length > 0) {
    throw new Error(`Missing database settings: ${missing.join(", ")}. Add them to .env.local (see .env.example).`);
  }
  return {
    host: process.env.DB_HOST,
    user: process.env.DB_USER,
    password: process.env.DB_PASS,
    database: process.env.DB_NAME,
    port: Number(process.env.DB_PORT) || 3306,
  };
}
