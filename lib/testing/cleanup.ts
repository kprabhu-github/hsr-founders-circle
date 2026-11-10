// Test helper: database tests run in parallel against one database, so their cleanup deletes can
// deadlock with each other. Retry a few times, and always close the pool so the process can exit.
import type { Pool } from "mysql2/promise";

export async function cleanUp(db: Pool, work: () => Promise<void>): Promise<void> {
  try {
    for (let attempt = 1; ; attempt += 1) {
      try {
        await work();
        return;
      } catch (error) {
        const code = (error as { code?: string }).code;
        if ((code !== "ER_LOCK_DEADLOCK" && code !== "ER_LOCK_WAIT_TIMEOUT") || attempt >= 4) throw error;
        await new Promise((r) => setTimeout(r, 100 * attempt));
      }
    }
  } finally {
    await db.end();
  }
}
