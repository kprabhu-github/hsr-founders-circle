import { NextResponse } from "next/server";
import { getDb, isDatabaseConfigured } from "@/lib/db";

// Deployment check: is the app up, and can it reach its database? Reveals no settings,
// hostnames or data; just ok/not and how many migrations have run.

export const dynamic = "force-dynamic";

export async function GET() {
  const body: { app: "ok"; database: "ok" | "not_configured" | "unreachable"; migrations?: number; googleSignIn: boolean } = {
    app: "ok",
    database: "not_configured",
    googleSignIn: Boolean(process.env.GOOGLE_CLIENT_ID && process.env.GOOGLE_CLIENT_SECRET && process.env.NEXTAUTH_SECRET),
  };
  if (isDatabaseConfigured()) {
    try {
      const [rows] = await getDb().query("SELECT COUNT(*) AS n FROM schema_migrations");
      body.database = "ok";
      body.migrations = Number((rows as { n: number }[])[0]?.n ?? 0);
    } catch (error) {
      body.database = "unreachable";
      console.error("[health] database check failed", { code: (error as { code?: string }).code });
    }
  }
  const healthy = body.database === "ok";
  return NextResponse.json(body, { status: healthy ? 200 : 503, headers: { "Cache-Control": "no-store" } });
}
