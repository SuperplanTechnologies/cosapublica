import { NextRequest, NextResponse } from "next/server";
import { toNextJsHandler } from "better-auth/next-js";
import { ensureAuthTables, getAuth } from "@/lib/auth";

export async function GET(req: NextRequest) {
  const auth = getAuth();
  if (!auth) {
    return NextResponse.json({ error: "Auth no configurado (falta DATABASE_URL)" }, { status: 503 });
  }
  await ensureAuthTables();
  const handler = toNextJsHandler(auth);
  return handler.GET(req);
}

export async function POST(req: NextRequest) {
  const auth = getAuth();
  if (!auth) {
    return NextResponse.json({ error: "Auth no configurado (falta DATABASE_URL)" }, { status: 503 });
  }
  await ensureAuthTables();
  const handler = toNextJsHandler(auth);
  return handler.POST(req);
}
