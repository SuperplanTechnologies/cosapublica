"use client";

import { useEffect, useMemo, useState } from "react";
import { useParams } from "next/navigation";
import Link from "next/link";
import {
  ExternalLink,
  Share2,
  Check,
  Sparkles,
  BookOpen,
  FileText,
  MessageSquareQuote,
} from "lucide-react";
import { AppState, fetchLiveState } from "@/lib/store";

export default function OpenCampaignLibraryPage() {
  const params = useParams<{ slug: string }>();
  const [state, setState] = useState<AppState | null>(null);
  const [copiedId, setCopiedId] = useState<string | null>(null);

  useEffect(() => {
    fetchLiveState().then(({ state: loaded }) => setState(loaded));
  }, []);

  const politician = useMemo(
    () => state?.politicians.find((p) => p.slug === params.slug) ?? null,
    [state, params.slug]
  );

  const assets = useMemo(
    () => (state && politician ? state.assets.filter((a) => a.politicianId === politician.id) : []),
    [state, politician]
  );

  const topics = useMemo(
    () =>
      state && politician
        ? state.topics
            .filter((t) => t.politicianId === politician.id)
            .sort((a, b) => a.priorityOrder - b.priorityOrder)
        : [],
    [state, politician]
  );

  function copyLink(id: string, url: string) {
    const full = url.startsWith("http") ? url : `${window.location.origin}${url}`;
    navigator.clipboard.writeText(full);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 2500);
  }

  if (!state) {
    return (
      <div className="min-h-screen grid place-items-center font-mono text-sm text-[#4b5259]">
        Cargando Librería Abierta...
      </div>
    );
  }

  if (!politician) {
    return (
      <div className="min-h-screen grid place-items-center p-6">
        <div className="bg-white rounded-2xl border border-black/10 p-8 max-w-md text-center">
          <h1 className="text-3xl">Librería no encontrada</h1>
          <p className="text-sm text-[#4b5259] mt-2">No existe una plataforma pública para este slug.</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex flex-col">
      {/* Public Topbar */}
      <header className="border-b border-black/10 bg-[#f6f4ef]/95 backdrop-blur sticky top-0 z-20">
        <div className="max-w-6xl mx-auto px-5 h-16 flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <span className="w-2.5 h-2.5 rounded-full bg-[#047857]" />
            <span className="font-black text-xs uppercase tracking-wider">
              Librería Abierta · {politician.name}
            </span>
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={() => copyLink("page", window.location.href)}
              className="inline-flex items-center gap-1.5 text-xs font-bold px-3.5 py-2 rounded-lg border border-black/15 bg-white hover:border-black cursor-pointer"
            >
              {copiedId === "page" ? <Check className="w-3.5 h-3.5 text-[#047857]" /> : <Share2 className="w-3.5 h-3.5" />}
              {copiedId === "page" ? "¡Link copiado!" : "Compartir librería"}
            </button>
            <Link
              href="/login"
              className="text-xs font-bold px-3.5 py-2 rounded-lg bg-[#16191c] text-white hover:bg-black"
            >
              Acceso equipo
            </Link>
          </div>
        </div>
      </header>

      <main className="max-w-6xl mx-auto px-5 py-10 w-full flex-1 space-y-10">
        {/* Hero */}
        <section className="bg-white rounded-3xl border border-black/10 border-t-4 border-t-[#047857] p-7 sm:p-10 shadow-sm">
          <span className="inline-flex items-center gap-1.5 font-mono text-xs font-bold uppercase px-3 py-1 rounded-full bg-[#047857]/10 text-[#047857]">
            <BookOpen className="w-3.5 h-3.5" /> Repositorio Público · Hechos, no palabras
          </span>
          <h1 className="text-4xl sm:text-5xl mt-4 leading-[1.04]">
            Plataforma Abierta — {politician.name}
          </h1>
          <p className="text-base sm:text-lg text-[#4b5259] mt-3 max-w-3xl font-medium">
            Cada propuesta de campaña publicada con sus datos, herramientas interactivas,
            presentaciones y material visual abierto.{" "}
            <strong className="text-[#16191c]">
              Usalo, compartilo, remixalo con IA o criticalo con datos.
            </strong>
          </p>
          <div className="flex flex-wrap gap-2 mt-5 font-mono text-xs font-bold">
            <span className="px-3 py-1 rounded-full bg-[#1d4ed8]/10 text-[#1d4ed8]">
              {politician.territory}
            </span>
            <span className="px-3 py-1 rounded-full bg-black/5">
              {assets.length} activos abiertos
            </span>
            <span className="px-3 py-1 rounded-full bg-black/5">
              {topics.length} propuestas en agenda
            </span>
            <span className="px-3 py-1 rounded-full bg-[#b45309]/10 text-[#b45309]">
              Libre para prensa, productores y críticos
            </span>
          </div>
        </section>

        {/* Published Interactive Assets & Videos */}
        <section className="space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-2xl sm:text-3xl">Proyectos, Herramientas y Videos</h2>
            <span className="font-mono text-xs font-bold text-[#047857]">Material listo para IA &amp; Piso</span>
          </div>

          <div className="grid md:grid-cols-2 gap-6">
            {assets.map((asset) => (
              <article
                key={asset.id}
                className="bg-white rounded-2xl border border-black/10 p-6 flex flex-col justify-between gap-4 shadow-sm"
              >
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-mono text-[11px] font-bold uppercase px-2.5 py-1 rounded-full bg-[#1d4ed8]/10 text-[#1d4ed8]">
                      {asset.assetType === "video" ? "Video Explosivo" : "Presentación / Herramienta"}
                    </span>
                    <button
                      onClick={() => copyLink(asset.id, asset.url)}
                      className="text-xs font-bold text-[#4b5259] hover:text-black inline-flex items-center gap-1 cursor-pointer"
                    >
                      {copiedId === asset.id ? <Check className="w-3.5 h-3.5 text-[#047857]" /> : <Share2 className="w-3.5 h-3.5" />}
                      {copiedId === asset.id ? "Copiado" : "Copiar link"}
                    </button>
                  </div>
                  <h3 className="text-2xl mt-3 leading-snug">{asset.title}</h3>
                  <p className="text-sm text-[#4b5259] mt-2 font-medium">{asset.summary}</p>
                  {asset.assetType === "video" && (
                    <div className="mt-4 rounded-2xl overflow-hidden bg-black max-w-[260px] shadow-md">
                      <video controls playsInline preload="metadata" className="w-full">
                        <source src={asset.url} type="video/mp4" />
                      </video>
                    </div>
                  )}
                </div>
                <div className="pt-3 border-t border-black/10 flex flex-wrap gap-3">
                  <a
                    href={asset.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#1d4ed8] text-white text-xs font-bold hover:bg-[#1e40af]"
                  >
                    Abrir herramienta / PDF <ExternalLink className="w-3.5 h-3.5" />
                  </a>
                </div>
              </article>
            ))}

            {/* Default featured Felix video card if not explicitly in Supabase assets yet */}
            {!assets.some((a) => a.assetType === "video") && (
              <article className="bg-white rounded-2xl border border-black/10 p-6 flex flex-col justify-between gap-4 shadow-sm">
                <div>
                  <span className="font-mono text-[11px] font-bold uppercase px-2.5 py-1 rounded-full bg-[#b45309]/10 text-[#b45309]">
                    Video Explosivo · Línea Editorial
                  </span>
                  <h3 className="text-2xl mt-3 leading-snug">Oxígeno, Buenos Aires! (58s)</h3>
                  <p className="text-sm text-[#4b5259] mt-2 font-medium">
                    Propuesta propositiva + disruptiva: 200 baldíos y lotes bajos, 0 APH tocados,
                    sliders reales y plusvalía sin gasto fiscal.
                  </p>
                  <div className="mt-4 rounded-2xl overflow-hidden bg-black max-w-[260px] shadow-md">
                    <video controls playsInline preload="metadata" className="w-full">
                      <source src="/assets/video/oxigeno-felix.mp4" type="video/mp4" />
                    </video>
                  </div>
                </div>
                <div className="pt-3 border-t border-black/10">
                  <a
                    href="/assets/video/oxigeno-felix.mp4"
                    download
                    className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#16191c] text-white text-xs font-bold hover:bg-black"
                  >
                    Descargar video para remix / IA ↗
                  </a>
                </div>
              </article>
            )}
          </div>
        </section>

        {/* Open Agenda of Ideas */}
        <section className="space-y-4">
          <div className="flex items-center justify-between flex-wrap gap-2">
            <h2 className="text-2xl sm:text-3xl">Agenda Abierta de Propuestas</h2>
            <span className="inline-flex items-center gap-1.5 font-mono text-xs font-bold text-[#4b5259]">
              <MessageSquareQuote className="w-4 h-4 text-[#b45309]" /> Abierta a aportes y críticas con datos
            </span>
          </div>

          <div className="grid sm:grid-cols-2 gap-4">
            {topics.map((t, i) => (
              <div
                key={t.id}
                className="bg-white rounded-2xl border border-black/10 p-5 flex items-start gap-3.5"
              >
                <div className="font-mono text-sm font-black text-[#1d4ed8] w-7 shrink-0">
                  #{i + 1}
                </div>
                <div>
                  <div className="flex flex-wrap gap-1.5 mb-1.5">
                    <span className="font-mono text-[10px] font-bold uppercase px-2 py-0.5 rounded-full bg-black/5">
                      {t.pillar}
                    </span>
                    <span className="font-mono text-[10px] font-bold uppercase px-2 py-0.5 rounded-full bg-[#047857]/10 text-[#047857]">
                      {t.status}
                    </span>
                  </div>
                  <h3 className="text-lg leading-snug">{t.title}</h3>
                  {t.notes && <p className="text-xs text-[#4b5259] mt-1 font-medium">{t.notes}</p>}
                </div>
              </div>
            ))}
          </div>
        </section>

        <footer className="pt-6 border-t border-black/10 flex flex-wrap items-center justify-between gap-3 text-xs text-[#4b5259]">
          <span className="inline-flex items-center gap-1.5 font-bold">
            <Sparkles className="w-3.5 h-3.5 text-[#1d4ed8]" /> Publicado con Cosa Pública OS
          </span>
          <span className="inline-flex items-center gap-1.5">
            <FileText className="w-3.5 h-3.5" /> Licencia abierta de debate público
          </span>
        </footer>
      </main>
    </div>
  );
}
