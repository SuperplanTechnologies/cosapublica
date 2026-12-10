import { NextRequest, NextResponse } from "next/server";
import { sendBrevoEmail } from "@/lib/brevo";

export async function POST(req: NextRequest) {
  try {
    const body = (await req.json()) as {
      email?: string;
      name?: string;
      politicianName?: string;
      slug?: string;
      role?: string;
    };

    if (!body.email || !body.politicianName || !body.slug) {
      return NextResponse.json(
        { ok: false, error: "Faltan datos requeridos (email, politicianName, slug)." },
        { status: 400 }
      );
    }

    const baseUrl = process.env.NEXT_PUBLIC_APP_URL || "https://cosapublica.vercel.app";
    const portalUrl = `${baseUrl}/portal/${body.slug}`;

    const result = await sendBrevoEmail({
      toEmail: body.email,
      toName: body.name || body.email,
      subject: `Invitación al Portal Privado de ${body.politicianName} — Cosa Pública OS`,
      htmlContent: `
        <div style="font-family: Arial, sans-serif; max-width: 560px; margin: 0 auto; color: #16191c;">
          <h2 style="color: #1d4ed8;">Cosa Pública OS</h2>
          <p>Hola ${body.name || ""},</p>
          <p>Te invitaron como <strong>${body.role || "colaborador"}</strong> al Portal Ejecutivo Privado de <strong>${body.politicianName}</strong>.</p>
          <p>Desde tu portal podés revisar métricas en vivo, ordenar las 50 ideas de campaña y cargar temas urgentes de coyuntura.</p>
          <p style="margin: 24px 0;">
            <a href="${portalUrl}" style="background:#1d4ed8; color:#fff; padding:12px 20px; border-radius:8px; text-decoration:none; font-weight:bold;">
              Entrar al Portal Privado →
            </a>
          </p>
        </div>
      `,
    });

    return NextResponse.json({ ok: true, ...result, portalUrl });
  } catch (err) {
    return NextResponse.json(
      { ok: false, error: err instanceof Error ? err.message : "Error inesperado" },
      { status: 500 }
    );
  }
}
