import { betterAuth } from "better-auth";
import { organization, admin } from "better-auth/plugins";
import { Pool } from "pg";

/**
 * Better Auth Multi-Tenant Configuration
 * - `organization` plugin: Politician workspaces (tenants) + collaborator roles & invites.
 * - `admin` plugin: Cosa Pública Super-Admin + user impersonation ("Ver como Político X").
 *
 * Activates automatically once DATABASE_URL and BETTER_AUTH_SECRET are set in Vercel.
 */
export function createAuth() {
  const databaseUrl = process.env.DATABASE_URL;
  if (!databaseUrl) return null;

  return betterAuth({
    database: new Pool({
      connectionString: databaseUrl,
      ssl: databaseUrl.includes("supabase") ? { rejectUnauthorized: false } : undefined,
    }),
    secret: process.env.BETTER_AUTH_SECRET || "dev-secret-change-in-production-32chars",
    baseURL: process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000",
    emailAndPassword: {
      enabled: true,
    },
    plugins: [
      organization({
        allowUserToCreateOrganization: false, // Only Cosa Pública Super-Admin creates Politician tenants
      }),
      admin(),
    ],
  });
}
