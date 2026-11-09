import "server-only";
import mysql from "mysql2/promise";

// Connection pool to the Hostinger MySQL database.
// Next.js loads .env.local (locally) and the hPanel environment variables (on Hostinger)
// automatically, so dotenv is not needed here.

const REQUIRED_ENV = ["DB_HOST", "DB_USER", "DB_PASS", "DB_NAME"] as const;

function createPool(): mysql.Pool {
  const missing = REQUIRED_ENV.filter((name) => !process.env[name]);
  if (missing.length > 0) {
    throw new Error(`Database is not configured: missing ${missing.join(", ")} (see .env.example).`);
  }
  return mysql.createPool({
    host: process.env.DB_HOST,
    user: process.env.DB_USER,
    password: process.env.DB_PASS,
    database: process.env.DB_NAME,
    port: Number(process.env.DB_PORT) || 3306,
    waitForConnections: true,
    connectionLimit: 10,
    queueLimit: 0,
    // Shared hosting closes idle connections; keep-alive avoids "connection lost" errors.
    enableKeepAlive: true,
    keepAliveInitialDelay: 10_000,
    timezone: "Z",
  });
}

// Reuse one pool across hot reloads in development instead of opening a new one per edit.
const globalForDb = globalThis as unknown as { hsrfcDbPool?: mysql.Pool };

export function getDb(): mysql.Pool {
  if (!globalForDb.hsrfcDbPool) globalForDb.hsrfcDbPool = createPool();
  return globalForDb.hsrfcDbPool;
}

/** True when the DB_* settings exist. Lets features show "not available yet" instead of crashing. */
export function isDatabaseConfigured(): boolean {
  return REQUIRED_ENV.every((name) => Boolean(process.env[name]));
}
