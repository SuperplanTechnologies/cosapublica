import { NextRequest, NextResponse } from "next/server";
import { ensureAuthTables, getUserCount, promoteUserToAdmin } from "@/lib/auth";

/**
 * GET /api/auth/bootstrap -> returns whether the app still needs its first Super-Admin account.
 * POST /api/auth/bootstrap -> promotes the very first registered user to `admin` (only when userCount === 1).
 */
export async function GET() {
  try {
    const ready = await ensureAuthTables();
    if (!ready) {
      return NextResponse.json({ ok: true, needsBootstrap: false, dbReady: false });
    }
    const count = await getUserCount();
    return NextResponse.json({ ok: true, needsBootstrap: count === 0, userCount: count, dbReady: true });
  } catch (err) {
    return NextResponse.json(
      { ok: false, error: err instanceof Error ? err.message : "Error verificando auth" },
      { status: 500 }
    );
  }
}

export async function POST(req: NextRequest) {
  try {
    const body = (await req.json()) as { email?: string };
    if (!body.email) {
      return NextResponse.json({ ok: false, error: "Falta email" }, { status: 400 });
    }
    const count = await getUserCount();
    // Security guard: ONLY allowed when this is the sole first user in the database
    if (count <= 1) {
      await promoteUserToAdmin(body.email);
      return NextResponse.json({ ok: true, promoted: true });
    }
    return NextResponse.json({ ok: false, error: "El Super-Admin inicial ya existe." }, { status: 403 });
  } catch (err) {
    return NextResponse.json(
      { ok: false, error: err instanceof Error ? err.message : "Error en bootstrap" },
      { status: 500 }
    );
  }
}
