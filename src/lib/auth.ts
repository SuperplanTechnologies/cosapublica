import { Pool } from "pg";
import { betterAuth } from "better-auth";
import { organization, admin } from "better-auth/plugins";

let authPool: Pool | null = null;
let authTablesReady = false;

function getAuthPool(): Pool | null {
  const databaseUrl = process.env.DATABASE_URL;
  if (!databaseUrl) return null;
  if (!authPool) {
    authPool = new Pool({
      connectionString: databaseUrl,
      ssl: databaseUrl.includes("supabase") || databaseUrl.includes("neon")
        ? { rejectUnauthorized: false }
        : undefined,
    });
  }
  return authPool;
}

/**
 * Idempotently creates Better Auth core + admin + organization tables in Supabase
 * so the user never has to run manual SQL migrations.
 */
export async function ensureAuthTables(): Promise<boolean> {
  if (authTablesReady) return true;
  const pool = getAuthPool();
  if (!pool) return false;

  await pool.query(`
    CREATE TABLE IF NOT EXISTS "user" (
      "id" TEXT PRIMARY KEY,
      "name" TEXT NOT NULL,
      "email" TEXT NOT NULL UNIQUE,
      "emailVerified" BOOLEAN NOT NULL DEFAULT FALSE,
      "image" TEXT,
      "createdAt" TIMESTAMPTZ NOT NULL DEFAULT NOW(),
      "updatedAt" TIMESTAMPTZ NOT NULL DEFAULT NOW(),
      "role" TEXT DEFAULT 'user',
      "banned" BOOLEAN DEFAULT FALSE,
      "banReason" TEXT,
      "banExpires" TIMESTAMPTZ
    );

    CREATE TABLE IF NOT EXISTS "session" (
      "id" TEXT PRIMARY KEY,
      "expiresAt" TIMESTAMPTZ NOT NULL,
      "token" TEXT NOT NULL UNIQUE,
      "createdAt" TIMESTAMPTZ NOT NULL DEFAULT NOW(),
      "updatedAt" TIMESTAMPTZ NOT NULL DEFAULT NOW(),
      "ipAddress" TEXT,
      "userAgent" TEXT,
      "userId" TEXT NOT NULL REFERENCES "user"("id") ON DELETE CASCADE,
      "impersonatedBy" TEXT,
      "activeOrganizationId" TEXT
    );

    CREATE TABLE IF NOT EXISTS "account" (
      "id" TEXT PRIMARY KEY,
      "accountId" TEXT NOT NULL,
      "providerId" TEXT NOT NULL,
      "userId" TEXT NOT NULL REFERENCES "user"("id") ON DELETE CASCADE,
      "accessToken" TEXT,
      "refreshToken" TEXT,
      "idToken" TEXT,
      "accessTokenExpiresAt" TIMESTAMPTZ,
      "refreshTokenExpiresAt" TIMESTAMPTZ,
      "scope" TEXT,
      "password" TEXT,
      "createdAt" TIMESTAMPTZ NOT NULL DEFAULT NOW(),
      "updatedAt" TIMESTAMPTZ NOT NULL DEFAULT NOW()
    );

    CREATE TABLE IF NOT EXISTS "verification" (
      "id" TEXT PRIMARY KEY,
      "identifier" TEXT NOT NULL,
      "value" TEXT NOT NULL,
      "expiresAt" TIMESTAMPTZ NOT NULL,
      "createdAt" TIMESTAMPTZ DEFAULT NOW(),
      "updatedAt" TIMESTAMPTZ DEFAULT NOW()
    );

    CREATE TABLE IF NOT EXISTS "organization" (
      "id" TEXT PRIMARY KEY,
      "name" TEXT NOT NULL,
      "slug" TEXT UNIQUE,
      "logo" TEXT,
      "createdAt" TIMESTAMPTZ NOT NULL DEFAULT NOW(),
      "metadata" TEXT
    );

    CREATE TABLE IF NOT EXISTS "member" (
      "id" TEXT PRIMARY KEY,
      "organizationId" TEXT NOT NULL REFERENCES "organization"("id") ON DELETE CASCADE,
      "userId" TEXT NOT NULL REFERENCES "user"("id") ON DELETE CASCADE,
      "role" TEXT NOT NULL DEFAULT 'member',
      "createdAt" TIMESTAMPTZ NOT NULL DEFAULT NOW()
    );

    CREATE TABLE IF NOT EXISTS "invitation" (
      "id" TEXT PRIMARY KEY,
      "organizationId" TEXT NOT NULL REFERENCES "organization"("id") ON DELETE CASCADE,
      "email" TEXT NOT NULL,
      "role" TEXT,
      "status" TEXT NOT NULL DEFAULT 'pending',
      "expiresAt" TIMESTAMPTZ NOT NULL,
      "createdAt" TIMESTAMPTZ NOT NULL DEFAULT NOW(),
      "inviterId" TEXT NOT NULL REFERENCES "user"("id") ON DELETE CASCADE
    );

    ALTER TABLE "invitation" ADD COLUMN IF NOT EXISTS "createdAt" TIMESTAMPTZ NOT NULL DEFAULT NOW();
  `);

  authTablesReady = true;
  return true;
}

export async function getUserCount(): Promise<number> {
  const pool = getAuthPool();
  if (!pool) return 0;
  await ensureAuthTables();
  const res = await pool.query<{ count: string }>('SELECT COUNT(*)::text AS count FROM "user"');
  return Number(res.rows[0]?.count ?? 0);
}

export async function promoteUserToAdmin(email: string): Promise<void> {
  const pool = getAuthPool();
  if (!pool) return;
  await ensureAuthTables();
  await pool.query('UPDATE "user" SET "role" = $1 WHERE "email" = $2', ["admin", email]);
}

function buildAuth(pool: Pool) {
  return betterAuth({
    database: pool,
    secret: process.env.BETTER_AUTH_SECRET || "dev-secret-change-in-production-32chars",
    baseURL: process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000",
    trustedOrigins: [
      "https://cosapublica.vercel.app",
      "http://localhost:3000",
    ],
    emailAndPassword: {
      enabled: true,
      autoSignIn: true,
    },
    plugins: [
      organization({
        allowUserToCreateOrganization: false,
      }),
      admin(),
    ],
  });
}

let cachedAuth: ReturnType<typeof buildAuth> | null = null;

export function getAuth() {
  const pool = getAuthPool();
  if (!pool) return null;
  if (!cachedAuth) {
    cachedAuth = buildAuth(pool);
  }
  return cachedAuth;
}
