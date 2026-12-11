import { NextRequest, NextResponse } from "next/server";
import { toNextJsHandler } from "better-auth/next-js";
import { ensureAuthTables, getAuth } from "@/lib/auth";

export async function GET(req: NextRequest) {
  try {
    const auth = getAuth();
    if (!auth) {
      return NextResponse.json({ error: "Auth no configurado (falta DATABASE_URL)" }, { status: 503 });
    }
    await ensureAuthTables();
    const handler = toNextJsHandler(auth);
    return await handler.GET(req);
  } catch (err) {
    console.error("[BetterAuth GET error]", err);
    return NextResponse.json(
      { error: err instanceof Error ? err.message : String(err) },
      { status: 500 }
    );
  }
}

export async function POST(req: NextRequest) {
  try {
    const auth = getAuth();
    if (!auth) {
      return NextResponse.json({ error: "Auth no configurado (falta DATABASE_URL)" }, { status: 503 });
    }
    await ensureAuthTables();
    const handler = toNextJsHandler(auth);
    return await handler.POST(req);
  } catch (err) {
    console.error("[BetterAuth POST error]", err);
    return NextResponse.json(
      { error: err instanceof Error ? err.message : String(err) },
      { status: 500 }
    );
  }
}
