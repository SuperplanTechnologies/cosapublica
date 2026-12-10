"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import {
  ShieldCheck,
  Users,
  Presentation,
  ArrowRight,
  Database,
  Mail,
  Sparkles,
} from "lucide-react";

interface StatusData {
  mode: string;
  integrations: {
    supabasePostgres: boolean;
    betterAuth: boolean;
    brevoEmail: boolean;
  };
}

export default function HomePage() {
  const [status, setStatus] = useState<StatusData | null>(null);

  useEffect(() => {
    fetch("/api/status")
      .then((r) => r.json())
      .then((d: StatusData) => setStatus(d))
      .catch(() => null);
  }, []);

  return (
    <div className="min-h-screen flex flex-col">
      {/* Top Bar */}
      <header className="border-b border-black/10 bg-[#f6f4ef]/90 backdrop-blur sticky top-0 z-20">
        <div className="max-w-6xl mx-auto px-6 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2.5 font-black tracking-wide uppercase text-sm">
            <span className="w-2.5 h-2.5 rounded-full bg-[#1d4ed8] ring-4 ring-[#1d4ed8]/15" />
            Cosa Pública OS
          </div>
          <div className="flex items-center gap-3">
            <a
              href="/presentacion.html"
              className="text-xs font-bold px-3.5 py-2 rounded-lg border border-black/15 bg-white hover:border-black transition"
            >
              Presentación (12 slides) ↗
            </a>
            <Link
              href="/admin"
              className="text-xs font-bold px-4 py-2 rounded-lg bg-[#1d4ed8] text-white hover:bg-[#1e40af] transition"
            >
              Entrar al Admin →
            </Link>
          </div>
        </div>
      </header>

      {/* Main Hub */}
      <main className="flex-1 max-w-6xl mx-auto px-6 py-14 w-full">
        <div className="max-w-3xl">
          <span className="inline-flex items-center gap-1.5 font-mono text-xs font-bold uppercase tracking-wider px-3 py-1 rounded-full bg-[#1d4ed8]/10 text-[#1d4ed8]">
            <Sparkles className="w-3.5 h-3.5" /> Plataforma Multi-Político · MVP Fase 1
          </span>
          <h1 className="mt-4 text-4xl sm:text-5xl font-black tracking-tight leading-[1.06] text-[#16191c]">
            El contenido es la plataforma de campaña.
          </h1>
          <p className="mt-4 text-lg text-[#4b5259] font-medium">
            Torre de control de <strong>Cosa Pública</strong> para gestionar políticos (tenants),
            importar sus 50 ideas desde Excel, generar briefs para Claude y operar la red de
            amplificadores con CPM auditable.
          </p>
        </div>

        {/* 3 Entry Cards */}
        <div className="grid md:grid-cols-3 gap-6 mt-12">
          <Link
            href="/admin"
            className="group bg-white rounded-2xl border border-black/10 border-t-4 border-t-[#1d4ed8] p-6 shadow-sm hover:shadow-md transition flex flex-col justify-between"
          >
            <div>
              <div className="w-11 h-11 rounded-xl bg-[#1d4ed8]/10 text-[#1d4ed8] grid place-items-center mb-4">
                <ShieldCheck className="w-6 h-6" />
              </div>
              <h2 className="text-xl font-black tracking-tight">Backoffice Cosa Pública</h2>
              <p className="mt-2 text-sm text-[#4b5259] font-medium">
                Super-Admin Concierge: creá nuevos políticos (tenants), entrá en modo{" "}
                <strong>«Ver como Político X»</strong>, gestioná el CRM de amplificadores y las
                oleadas.
              </p>
            </div>
            <div className="mt-6 inline-flex items-center gap-1.5 text-sm font-bold text-[#1d4ed8] group-hover:translate-x-1 transition">
              Abrir Torre de Control <ArrowRight className="w-4 h-4" />
            </div>
          </Link>

          <Link
            href="/portal/horacio"
            className="group bg-white rounded-2xl border border-black/10 border-t-4 border-t-[#047857] p-6 shadow-sm hover:shadow-md transition flex flex-col justify-between"
          >
            <div>
              <div className="w-11 h-11 rounded-xl bg-[#047857]/10 text-[#047857] grid place-items-center mb-4">
                <Users className="w-6 h-6" />
              </div>
              <h2 className="text-xl font-black tracking-tight">Portal Político 1 (Horacio)</h2>
              <p className="mt-2 text-sm text-[#4b5259] font-medium">
                Espacio privado del tenant: dashboard en 3 capas, cola de 50 ideas con importador
                Excel, botón <strong>🔥 Coyuntura</strong> y <strong>Brief 1-clic para Claude</strong>.
              </p>
            </div>
            <div className="mt-6 inline-flex items-center gap-1.5 text-sm font-bold text-[#047857] group-hover:translate-x-1 transition">
              Abrir Portal de Horacio <ArrowRight className="w-4 h-4" />
            </div>
          </Link>

          <a
            href="/presentacion.html"
            className="group bg-white rounded-2xl border border-black/10 border-t-4 border-t-[#b45309] p-6 shadow-sm hover:shadow-md transition flex flex-col justify-between"
          >
            <div>
              <div className="w-11 h-11 rounded-xl bg-[#b45309]/10 text-[#b45309] grid place-items-center mb-4">
                <Presentation className="w-6 h-6" />
              </div>
              <h2 className="text-xl font-black tracking-tight">Presentación Ejecutiva</h2>
              <p className="mt-2 text-sm text-[#4b5259] font-medium">
                Deck interactivo de 12 slides con evidencia empírica, video real de Félix (Oxígeno,
                Buenos Aires!) y simulador de alcance por CPM.
              </p>
            </div>
            <div className="mt-6 inline-flex items-center gap-1.5 text-sm font-bold text-[#b45309] group-hover:translate-x-1 transition">
              Ver Presentación <ArrowRight className="w-4 h-4" />
            </div>
          </a>
        </div>

        {/* Infrastructure Readiness Strip */}
        <div className="mt-10 bg-white rounded-2xl border border-black/10 p-5 flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <Database className="w-5 h-5 text-[#1d4ed8]" />
            <div>
              <div className="text-sm font-bold">Estado de Infraestructura (Vercel + Supabase + Brevo)</div>
              <div className="text-xs text-[#4b5259]">
                {status?.integrations.supabasePostgres
                  ? "Conectado a PostgreSQL (Supabase) en producción."
                  : "Modo MVP interactivo activo (persistencia local). Agregá DATABASE_URL y BREVO_API_KEY en Vercel para activar Supabase + emails reales."}
              </div>
            </div>
          </div>
          <div className="flex flex-wrap gap-2 font-mono text-xs font-bold">
            <span
              className={`px-2.5 py-1 rounded-full ${
                status?.integrations.supabasePostgres
                  ? "bg-[#047857]/10 text-[#047857]"
                  : "bg-[#b45309]/10 text-[#b45309]"
              }`}
            >
              Supabase: {status?.integrations.supabasePostgres ? "Conectado" : "Pendiente env"}
            </span>
            <span
              className={`px-2.5 py-1 rounded-full inline-flex items-center gap-1 ${
                status?.integrations.brevoEmail
                  ? "bg-[#047857]/10 text-[#047857]"
                  : "bg-[#b45309]/10 text-[#b45309]"
              }`}
            >
              <Mail className="w-3 h-3" />
              Brevo: {status?.integrations.brevoEmail ? "Conectado" : "Pendiente env"}
            </span>
          </div>
        </div>
      </main>
    </div>
  );
}
