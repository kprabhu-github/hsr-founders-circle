// Grants the Super Admin role to an existing member (they must have signed in once).
// Usage: npm run db:make-admin -- someone@example.com
import { randomUUID } from "node:crypto";
import mysql from "mysql2/promise";
import { getDbConfig } from "./db-config.mjs";

async function main() {
  const email = (process.argv[2] ?? "").trim().toLowerCase();
  if (!email || !email.includes("@")) {
    throw new Error("Pass the member's email, e.g. npm run db:make-admin -- you@example.com");
  }

  const connection = await mysql.createConnection(getDbConfig());
  try {
    const [members] = await connection.execute(
      "SELECT id, full_name FROM member_accounts WHERE email_normalized = ? AND status <> 'deleted'",
      [email],
    );
    if (members.length === 0) throw new Error(`No member with email ${email}. Ask them to sign in at /login first.`);
    if (members.length > 1) throw new Error(`${members.length} accounts share ${email}; resolve the duplicate first.`);

    const [result] = await connection.execute(
      "INSERT IGNORE INTO member_roles (id, member_id, role_slug) VALUES (?, ?, 'super_admin')",
      [randomUUID(), members[0].id],
    );
    console.log(
      result.affectedRows === 1
        ? `${members[0].full_name || email} is now a Super Admin.`
        : `${members[0].full_name || email} was already a Super Admin.`,
    );
  } finally {
    await connection.end();
  }
}

main().catch((error) => {
  console.error(error.message);
  process.exitCode = 1;
});
