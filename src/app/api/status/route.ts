import { NextResponse } from "next/server";
import { isDatabaseConfigured } from "@/db";

export async function GET() {
  return NextResponse.json({
    ok: true,
    integrations: {
      supabasePostgres: isDatabaseConfigured(),
      betterAuth: Boolean(process.env.DATABASE_URL && process.env.BETTER_AUTH_SECRET),
      brevoEmail: Boolean(process.env.BREVO_API_KEY),
    },
    mode: isDatabaseConfigured() ? "postgresql" : "local-mvp",
  });
}
