import { NextResponse } from "next/server";
import { sql } from "drizzle-orm";
import { getDb, isDatabaseConfigured } from "@/db";

export async function GET() {
  const hasUrl = isDatabaseConfigured();
  let dbConnected = false;
  let dbError: string | null = null;

  if (hasUrl) {
    try {
      const db = getDb();
      if (db) {
        await db.execute(sql`SELECT 1`);
        dbConnected = true;
      }
    } catch (err) {
      dbError = err instanceof Error ? err.message : "Error de conexión a PostgreSQL";
    }
  }

  return NextResponse.json({
    ok: true,
    integrations: {
      supabasePostgres: dbConnected,
      supabaseEnvPresent: hasUrl,
      betterAuth: Boolean(hasUrl && process.env.BETTER_AUTH_SECRET),
      brevoEmail: Boolean(process.env.BREVO_API_KEY),
    },
    dbError,
    mode: dbConnected ? "supabase-postgresql" : "local-mvp",
  });
}
