"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
  Radar,
  Plus,
  Sparkles,
  Send,
  ExternalLink,
  Trash2,
  Copy,
  Check,
  Globe,
  TrendingUp,
  ArrowLeft,
} from "lucide-react";
import AuthGuard from "@/components/AuthGuard";
import { PoliticianTenant, fetchLiveState } from "@/lib/store";

interface WatchlistAccount {
  id: string;
  name: string;
  handle: string;
  platform: string;
  niche: string;
  language: string;
  watch_type: string;
  followers: number;
  median_views: number;
}

interface OutlierVideo {
  id: string;
  account_id: string | null;
  account_handle: string;
  platform: string;
  language: string;
  title: string;
  url: string;
  views: number;
  median_views: number;
  outlier_score: string | number;
  freshness: "ventana_abierta" | "en_auge" | "saturado";
  fit_score: number;
  hook_analysis: string;
  structure_notes: string;
  adaptation_idea: string;
}

export default function OutlierRadarPage() {
  const [accounts, setAccounts] = useState<WatchlistAccount[]>([]);
  const [outliers, setOutliers] = useState<OutlierVideo[]>([]);
  const [politicians, setPoliticians] = useState<PoliticianTenant[]>([]);
  const [selectedPoliticianId, setSelectedPoliticianId] = useState("pol-horacio");
  const [tab, setTab] = useState<"outliers" | "watchlist">("outliers");
  const [langFilter, setLangFilter] = useState<string>("ALL");
  const [loading, setLoading] = useState(true);
  const [toast, setToast] = useState<string | null>(null);

  // Prompt Modal for Claude
  const [claudeOutlier, setClaudeOutlier] = useState<OutlierVideo | null>(null);
  const [copiedPrompt, setCopiedPrompt] = useState(false);

  // Quick YouTube Auto-Scanner
  const [scanInput, setScanInput] = useState("@NotJustBikes");
  const [scanLang, setScanLang] = useState("EN");
  const [scanning, setScanning] = useState(false);

  // New Outlier Form
  const [oTitle, setOTitle] = useState("");
  const [oUrl, setOUrl] = useState("");
  const [oHandle, setOHandle] = useState("");
  const [oPlatform, setOPlatform] = useState("Instagram");
  const [oLang, setOLang] = useState("EN");
  const [oViews, setOViews] = useState("250000");
  const [oMedian, setOMedian] = useState("15000");
  const [oFit, setOFit] = useState("9");
  const [oHook, setOHook] = useState("");
  const [oAdapt, setOAdapt] = useState("");

  // New Watchlist Form
  const [wName, setWName] = useState("");
  const [wHandle, setWHandle] = useState("");
  const [wPlatform, setWPlatform] = useState("Instagram");
  const [wNiche, setWNiche] = useState("Urbanismo / Tech");
  const [wLang, setWLang] = useState("EN");
  const [wType, setWType] = useState("cross_niche");
  const [wFollowers, setWFollowers] = useState("28000");
  const [wMedian, setWMedian] = useState("15000");

  async function refreshRadar() {
    try {
      const [radarRes, liveState] = await Promise.all([
        fetch("/api/radar", { cache: "no-store" }).then((r) => r.json()),
        fetchLiveState(),
      ]);
      if (radarRes.ok) {
        setAccounts(radarRes.accounts || []);
        setOutliers(radarRes.outliers || []);
      }
      setPoliticians(liveState.state.politicians);
      if (liveState.state.politicians[0]) {
        setSelectedPoliticianId(liveState.state.politicians[0].id);
      }
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    void refreshRadar();
  }, []);

  function showToast(msg: string) {
    setToast(msg);
    setTimeout(() => setToast(null), 4000);
  }

  const livePreviewScore = useMemo(() => {
    const v = Math.max(1, Number(oViews) || 0);
    const m = Math.max(1, Number(oMedian) || 1);
    return (v / m).toFixed(1);
  }, [oViews, oMedian]);

  const filteredOutliers = useMemo(() => {
    if (langFilter === "ALL") return outliers;
    return outliers.filter((o) => o.language === langFilter);
  }, [outliers, langFilter]);

  async function handleScanYouTube(handleOrUrl: string, language = "EN", accountId?: string) {
    if (!handleOrUrl.trim()) return;
    setScanning(true);
    try {
      const res = await fetch("/api/radar/scan", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ handleOrUrl, language, accountId, minScore: 2.0 }),
      });
      const data = (await res.json()) as {
        ok?: boolean;
        channelName?: string;
        totalScanned?: number;
        medianViews?: number;
        savedCount?: number;
        error?: string;
      };
      if (!data.ok) {
        showToast(`⚠ ${data.error || "No se pudo escanear el canal."}`);
      } else {
        showToast(
          `✓ ${data.channelName}: ${data.totalScanned} videos analizados (mediana ${data.medianViews?.toLocaleString("es-AR")}) · ${data.savedCount} outliers guardados.`
        );
        await refreshRadar();
        setTab("outliers");
      }
    } catch {
      showToast("⚠ Error de red al escanear YouTube.");
    } finally {
      setScanning(false);
    }
  }

  async function handleAddOutlier(e: React.FormEvent) {
    e.preventDefault();
    if (!oTitle.trim()) return;
    const res = await fetch("/api/radar", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({
        action: "add_outlier",
        payload: {
          title: oTitle.trim(),
          url: oUrl.trim(),
          account_handle: oHandle.trim() || "@creador",
          platform: oPlatform,
          language: oLang,
          views: Number(oViews),
          median_views: Number(oMedian),
          fit_score: Number(oFit),
          hook_analysis: oHook.trim(),
          adaptation_idea: oAdapt.trim(),
        },
      }),
    });
    if (res.ok) {
      setOTitle("");
      setOUrl("");
      setOHook("");
      setOAdapt("");
      showToast("✓ Outlier registrado en Supabase.");
      await refreshRadar();
    }
  }

  async function handleAddAccount(e: React.FormEvent) {
    e.preventDefault();
    if (!wName.trim() || !wHandle.trim()) return;
    const res = await fetch("/api/radar", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({
        action: "add_account",
        payload: {
          name: wName.trim(),
          handle: wHandle.trim(),
          platform: wPlatform,
          niche: wNiche.trim(),
          language: wLang,
          watch_type: wType,
          followers: Number(wFollowers),
          median_views: Number(wMedian),
        },
      }),
    });
    if (res.ok) {
      setWName("");
      setWHandle("");
      showToast("✓ Cuenta sumada a la Watchlist.");
      await refreshRadar();
    }
  }

  async function handleSendToBacklog(o: OutlierVideo) {
    const pol = politicians.find((p) => p.id === selectedPoliticianId);
    const res = await fetch("/api/radar", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({
        action: "send_to_backlog",
        payload: {
          politician_id: selectedPoliticianId,
          title: o.adaptation_idea || `[Formato ${Number(o.outlier_score).toFixed(1)}×] ${o.title}`,
          goal: "alcance",
          notes: `Importado desde Radar Outlier (${o.account_handle} · ${o.platform} · ${o.language} · Score ${Number(o.outlier_score).toFixed(1)}×). Hook: ${o.hook_analysis || o.title}. Ref: ${o.url}`,
        },
      }),
    });
    if (res.ok) {
      showToast(`✓ Enviado a la cola de ${pol?.name || "Político"} en Supabase.`);
    }
  }

  async function handleFreshness(id: string, freshness: string) {
    await fetch("/api/radar", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ action: "update_freshness", payload: { id, freshness } }),
    });
    await refreshRadar();
  }

  async function handleDeleteOutlier(id: string) {
    await fetch("/api/radar", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ action: "delete_outlier", payload: { id } }),
    });
    await refreshRadar();
  }

  async function handleDeleteAccount(id: string) {
    await fetch("/api/radar", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ action: "delete_account", payload: { id } }),
    });
    await refreshRadar();
  }

  function buildClaudeDeconstructionPrompt(o: OutlierVideo): string {
    const pol = politicians.find((p) => p.id === selectedPoliticianId);
    return `# DECONSTRUCCIÓN DE OUTLIER + ADAPTACIÓN — COSA PÚBLICA OS

## 1. Video Outlier Detectado
- **Cuenta:** ${o.account_handle} (${o.platform} · Idioma original: ${o.language})
- **Título / Hook original:** ${o.title}
- **URL:** ${o.url || "N/A"}
- **Métrica empírica:** ${o.views.toLocaleString("es-AR")} vistas vs. mediana de ${o.median_views.toLocaleString("es-AR")} → **Outlier Score: ${Number(o.outlier_score).toFixed(1)}×**
- **Notas iniciales:** ${o.hook_analysis || "Analizar hook visual y verbal."}

## 2. Político Destino (Variable Constante = Identidad Visual)
- **Político:** ${pol?.name || "Horacio"} (${pol?.territory || "CABA"})
- **Estándar visual:** Activos interactivos y datos reales estilo «Oxígeno, Buenos Aires!» + motion graphics ágil.

## 3. Pedido para Claude (Félix)
1. **Deconstruí por qué explotó este formato** (${Number(o.outlier_score).toFixed(1)}× sobre la mediana): primeros 3 segundos, tensión narrativa, ritmo de cortes y cierre.
2. **Importá el envoltorio a la política local** (sin copiar el tema literal, manteniendo nuestra identidad visual constante).
3. **Escribí 2 propuestas completas de guión de 50 segundos** usando este formato para ideas de ${pol?.name || "Horacio"}, con:
   - Hook (00:00–00:03) sin saludo cortés.
   - Desarrollo visual paso a paso (qué aparece en pantalla).
   - Pregunta final disparadora de debate para la Red de Amplificadores.
`;
  }

  return (
    <AuthGuard requireAdmin>
      <div className="min-h-screen flex flex-col">
        {/* Header (Mobile-Responsive) */}
        <header className="border-b border-black/10 bg-[#16191c] text-white sticky top-0 z-20">
          <div className="max-w-6xl mx-auto px-4 sm:px-6 py-3 flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-3 min-w-0">
              <Radar className="w-5 h-5 text-[#34d399] shrink-0" />
              <div className="min-w-0">
                <div className="font-black text-sm tracking-wide uppercase truncate">
                  Radar de Outliers IA · Félix
                </div>
                <div className="text-[11px] font-mono text-white/65 hidden sm:block">
                  Outlier Score = Vistas / Mediana ≥ 3× · Escáner YouTube + Watchlist Multi-Idioma
                </div>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <Link
                href="/admin"
                className="inline-flex items-center gap-1.5 text-xs font-bold px-3 py-1.5 rounded-lg bg-white/10 hover:bg-white/20"
              >
                <ArrowLeft className="w-3.5 h-3.5" /> Admin
              </Link>
            </div>
          </div>
        </header>

        {/* Tabs + Politician Target Selector */}
        <div className="border-b border-black/10 bg-white">
          <div className="max-w-6xl mx-auto px-6 py-2.5 flex flex-wrap items-center justify-between gap-3">
            <div className="flex gap-2">
              <button
                onClick={() => setTab("outliers")}
                className={`inline-flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-bold cursor-pointer ${
                  tab === "outliers" ? "bg-[#1d4ed8] text-white" : "text-[#4b5259] hover:bg-[#f6f4ef]"
                }`}
              >
                <TrendingUp className="w-4 h-4" /> Outliers Detectados ({outliers.length})
              </button>
              <button
                onClick={() => setTab("watchlist")}
                className={`inline-flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-bold cursor-pointer ${
                  tab === "watchlist" ? "bg-[#1d4ed8] text-white" : "text-[#4b5259] hover:bg-[#f6f4ef]"
                }`}
              >
                <Globe className="w-4 h-4" /> Watchlist Multi-Idioma ({accounts.length})
              </button>
            </div>

            <div className="flex items-center gap-2 text-xs font-bold">
              <span className="text-[#4b5259]">Destino al importar:</span>
              <select
                value={selectedPoliticianId}
                onChange={(e) => setSelectedPoliticianId(e.target.value)}
                className="px-3 py-1.5 rounded-lg border border-black/15 bg-[#f6f4ef] font-bold"
              >
                {politicians.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.name} ({p.territory})
                  </option>
                ))}
              </select>
            </div>
          </div>
        </div>

        <main className="max-w-6xl mx-auto px-6 py-8 w-full flex-1 space-y-6">
          {toast && (
            <div className="p-3.5 rounded-xl bg-[#047857] text-white text-sm font-bold shadow">
              {toast}
            </div>
          )}

          {loading ? (
            <div className="py-12 text-center font-mono text-sm text-[#4b5259]">
              Cargando Radar de Outliers desde Supabase...
            </div>
          ) : tab === "outliers" ? (
            <>
              {/* Live YouTube Auto-Scanner Bar */}
              <div className="bg-[#16191c] text-white rounded-2xl p-5 space-y-3 shadow-md">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <span className="font-mono text-[11px] font-bold uppercase tracking-wider text-[#34d399]">
                      ⚡ Escáner Automático en Vivo (Gratis · Sin API Key)
                    </span>
                    <h2 className="text-xl text-white mt-0.5">Escanear cualquier canal de YouTube ahora</h2>
                  </div>
                  <span className="font-mono text-[11px] text-white/65">
                    Calcula mediana real y guarda outliers ≥ 2× en Supabase
                  </span>
                </div>
                <div className="flex flex-col sm:flex-row gap-2.5">
                  <input
                    type="text"
                    value={scanInput}
                    onChange={(e) => setScanInput(e.target.value)}
                    placeholder="@handle o URL de YouTube (ej. @NotJustBikes, @GregIsenberg)"
                    className="flex-1 px-3.5 py-2.5 rounded-xl bg-white text-[#16191c] text-sm font-medium"
                  />
                  <select
                    value={scanLang}
                    onChange={(e) => setScanLang(e.target.value)}
                    className="px-3 py-2.5 rounded-xl bg-white text-[#16191c] text-sm font-bold"
                  >
                    <option value="EN">EN</option>
                    <option value="ES">ES</option>
                    <option value="PT">PT</option>
                  </select>
                  <button
                    type="button"
                    disabled={scanning}
                    onClick={() => handleScanYouTube(scanInput, scanLang)}
                    className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl bg-[#047857] hover:bg-[#059669] text-white text-sm font-bold disabled:opacity-50 cursor-pointer"
                  >
                    <Radar className="w-4 h-4" />
                    {scanning ? "Escaneando..." : "Escanear ahora"}
                  </button>
                </div>
              </div>

              {/* Register New Outlier Form */}
              <form
                onSubmit={handleAddOutlier}
                className="bg-white rounded-2xl border border-black/10 border-t-4 border-t-[#047857] p-5 space-y-3"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h2 className="text-xl">+ Registrar Video Outlier</h2>
                  <span className="font-mono text-xs font-bold px-3 py-1 rounded-full bg-[#047857]/10 text-[#047857]">
                    Outlier Score calculado: {livePreviewScore}× mediana
                  </span>
                </div>
                <div className="grid sm:grid-cols-12 gap-2.5">
                  <input
                    type="text"
                    value={oTitle}
                    onChange={(e) => setOTitle(e.target.value)}
                    placeholder="Título / Hook del video outlier..."
                    className="sm:col-span-5 px-3 py-2 rounded-lg border border-black/15 text-sm font-medium"
                    required
                  />
                  <input
                    type="url"
                    value={oUrl}
                    onChange={(e) => setOUrl(e.target.value)}
                    placeholder="URL del Reel / TikTok / Short..."
                    className="sm:col-span-4 px-3 py-2 rounded-lg border border-black/15 text-sm"
                  />
                  <input
                    type="text"
                    value={oHandle}
                    onChange={(e) => setOHandle(e.target.value)}
                    placeholder="@cuenta"
                    className="sm:col-span-3 px-3 py-2 rounded-lg border border-black/15 text-sm"
                  />
                </div>
                <div className="grid sm:grid-cols-12 gap-2.5">
                  <select
                    value={oPlatform}
                    onChange={(e) => setOPlatform(e.target.value)}
                    className="sm:col-span-2 px-3 py-2 rounded-lg border border-black/15 text-sm bg-white font-semibold"
                  >
                    <option value="Instagram">Instagram</option>
                    <option value="TikTok">TikTok</option>
                    <option value="YouTube">YouTube</option>
                    <option value="X">X</option>
                  </select>
                  <select
                    value={oLang}
                    onChange={(e) => setOLang(e.target.value)}
                    className="sm:col-span-2 px-3 py-2 rounded-lg border border-black/15 text-sm bg-white font-semibold"
                  >
                    <option value="EN">Inglés (EN)</option>
                    <option value="PT">Portugués (PT)</option>
                    <option value="ES">Español (ES)</option>
                  </select>
                  <input
                    type="number"
                    value={oViews}
                    onChange={(e) => setOViews(e.target.value)}
                    placeholder="Vistas"
                    className="sm:col-span-2 px-3 py-2 rounded-lg border border-black/15 text-sm font-mono"
                    title="Vistas del video"
                  />
                  <input
                    type="number"
                    value={oMedian}
                    onChange={(e) => setOMedian(e.target.value)}
                    placeholder="Mediana cuenta"
                    className="sm:col-span-2 px-3 py-2 rounded-lg border border-black/15 text-sm font-mono"
                    title="Mediana histórica del creador"
                  />
                  <input
                    type="number"
                    min={1}
                    max={10}
                    value={oFit}
                    onChange={(e) => setOFit(e.target.value)}
                    placeholder="Fit 1-10"
                    className="sm:col-span-1 px-2 py-2 rounded-lg border border-black/15 text-sm font-mono"
                    title="Fit Score (1 a 10)"
                  />
                  <input
                    type="text"
                    value={oAdapt}
                    onChange={(e) => setOAdapt(e.target.value)}
                    placeholder="Idea rápida de adaptación local..."
                    className="sm:col-span-3 px-3 py-2 rounded-lg border border-black/15 text-sm"
                  />
                </div>
                <div className="flex flex-wrap gap-2 items-center justify-between">
                  <input
                    type="text"
                    value={oHook}
                    onChange={(e) => setOHook(e.target.value)}
                    placeholder="¿Por qué funcionó el Hook (primeros 3 segundos)?"
                    className="flex-1 min-w-[240px] px-3 py-2 rounded-lg border border-black/15 text-sm"
                  />
                  <button
                    type="submit"
                    className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#047857] text-white text-sm font-bold hover:bg-[#065f46] cursor-pointer"
                  >
                    <Plus className="w-4 h-4" /> Guardar Outlier
                  </button>
                </div>
              </form>

              {/* Language Filters */}
              <div className="flex flex-wrap items-center gap-2">
                {["ALL", "EN", "PT", "ES"].map((lang) => (
                  <button
                    key={lang}
                    onClick={() => setLangFilter(lang)}
                    className={`font-mono text-xs font-bold px-3 py-1.5 rounded-full cursor-pointer ${
                      langFilter === lang
                        ? "bg-[#16191c] text-white"
                        : "bg-white border border-black/15 text-[#4b5259]"
                    }`}
                  >
                    {lang === "ALL" ? "Todos los idiomas" : `Idioma: ${lang}`}
                  </button>
                ))}
              </div>

              {/* Outliers List */}
              <div className="space-y-4">
                {filteredOutliers.map((o) => {
                  const scoreNum = Number(o.outlier_score);
                  return (
                    <div
                      key={o.id}
                      className="bg-white rounded-2xl border border-black/10 p-5 flex flex-col lg:flex-row justify-between gap-5 shadow-sm"
                    >
                      <div className="space-y-2 flex-1">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="font-mono text-sm font-black px-3 py-1 rounded-full bg-[#047857] text-white">
                            {scoreNum.toFixed(1)}× MEDIANA
                          </span>
                          <span className="font-mono text-xs font-bold px-2.5 py-1 rounded-full bg-[#1d4ed8]/10 text-[#1d4ed8]">
                            Fit {o.fit_score}/10
                          </span>
                          <span className="font-mono text-xs font-bold px-2.5 py-1 rounded-full bg-black/5">
                            {o.platform} · {o.language} · {o.account_handle}
                          </span>
                          <select
                            value={o.freshness}
                            onChange={(e) => handleFreshness(o.id, e.target.value)}
                            className={`font-mono text-xs font-bold px-2.5 py-1 rounded-full border-0 cursor-pointer ${
                              o.freshness === "ventana_abierta"
                                ? "bg-[#047857]/15 text-[#047857]"
                                : o.freshness === "en_auge"
                                ? "bg-[#b45309]/15 text-[#b45309]"
                                : "bg-black/10 text-[#4b5259]"
                            }`}
                          >
                            <option value="ventana_abierta">● Ventana Abierta</option>
                            <option value="en_auge">◐ En Auge</option>
                            <option value="saturado">○ Saturado</option>
                          </select>
                        </div>

                        <h3 className="text-xl leading-snug">{o.title}</h3>
                        <div className="text-xs font-mono text-[#4b5259]">
                          {o.views.toLocaleString("es-AR")} vistas vs. mediana de{" "}
                          {o.median_views.toLocaleString("es-AR")}
                          {o.url && (
                            <>
                              {" "}
                              ·{" "}
                              <a
                                href={o.url}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="text-[#1d4ed8] font-bold hover:underline inline-flex items-center gap-1"
                              >
                                Ver original <ExternalLink className="w-3 h-3" />
                              </a>
                            </>
                          )}
                        </div>

                        {o.hook_analysis && (
                          <p className="text-sm text-[#4b5259] font-medium">
                            <strong className="text-[#16191c]">Hook / Estructura:</strong> {o.hook_analysis}
                          </p>
                        )}
                        {o.adaptation_idea && (
                          <p className="text-sm text-[#047857] font-semibold">
                            <strong>Adaptación local:</strong> {o.adaptation_idea}
                          </p>
                        )}
                      </div>

                      <div className="flex lg:flex-col justify-end gap-2 shrink-0">
                        <button
                          onClick={() => {
                            setClaudeOutlier(o);
                            setCopiedPrompt(false);
                          }}
                          className="inline-flex items-center justify-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#1d4ed8] text-white text-xs font-bold hover:bg-[#1e40af] cursor-pointer"
                        >
                          <Sparkles className="w-3.5 h-3.5" /> Prompt para Claude
                        </button>
                        <button
                          onClick={() => handleSendToBacklog(o)}
                          className="inline-flex items-center justify-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#047857]/10 text-[#047857] text-xs font-bold hover:bg-[#047857] hover:text-white transition cursor-pointer"
                        >
                          <Send className="w-3.5 h-3.5" /> Enviar a Cola
                        </button>
                        <button
                          onClick={() => handleDeleteOutlier(o.id)}
                          className="inline-flex items-center justify-center gap-1 px-3 py-1.5 rounded-xl border border-black/10 text-xs text-[#4b5259] hover:text-red-600 cursor-pointer"
                        >
                          <Trash2 className="w-3.5 h-3.5" /> Borrar
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            </>
          ) : (
            /* WATCHLIST TAB */
            <div className="space-y-6">
              <form
                onSubmit={handleAddAccount}
                className="bg-white rounded-2xl border border-black/10 p-5 grid sm:grid-cols-12 gap-2.5 items-center"
              >
                <input
                  type="text"
                  value={wName}
                  onChange={(e) => setWName(e.target.value)}
                  placeholder="Nombre cuenta"
                  className="sm:col-span-2 px-3 py-2 rounded-lg border border-black/15 text-sm"
                  required
                />
                <input
                  type="text"
                  value={wHandle}
                  onChange={(e) => setWHandle(e.target.value)}
                  placeholder="@handle"
                  className="sm:col-span-2 px-3 py-2 rounded-lg border border-black/15 text-sm"
                  required
                />
                <select
                  value={wPlatform}
                  onChange={(e) => setWPlatform(e.target.value)}
                  className="sm:col-span-2 px-2 py-2 rounded-lg border border-black/15 text-sm bg-white"
                >
                  <option value="Instagram">Instagram</option>
                  <option value="TikTok">TikTok</option>
                  <option value="YouTube">YouTube</option>
                  <option value="X">X</option>
                </select>
                <input
                  type="text"
                  value={wNiche}
                  onChange={(e) => setWNiche(e.target.value)}
                  placeholder="Rubro / Nicho"
                  className="sm:col-span-2 px-3 py-2 rounded-lg border border-black/15 text-sm"
                />
                <select
                  value={wLang}
                  onChange={(e) => setWLang(e.target.value)}
                  className="sm:col-span-1 px-2 py-2 rounded-lg border border-black/15 text-sm bg-white"
                >
                  <option value="EN">EN</option>
                  <option value="PT">PT</option>
                  <option value="ES">ES</option>
                </select>
                <select
                  value={wType}
                  onChange={(e) => setWType(e.target.value)}
                  className="sm:col-span-1 px-2 py-2 rounded-lg border border-black/15 text-xs bg-white"
                >
                  <option value="cross_niche">Cross</option>
                  <option value="direct_niche">Directo</option>
                </select>
                <input
                  type="number"
                  value={wMedian}
                  onChange={(e) => setWMedian(e.target.value)}
                  placeholder="Mediana"
                  className="sm:col-span-1 px-2 py-2 rounded-lg border border-black/15 text-sm font-mono"
                  title="Mediana histórica de vistas"
                />
                <button
                  type="submit"
                  className="sm:col-span-1 px-3 py-2 rounded-lg bg-[#16191c] text-white text-sm font-bold cursor-pointer"
                >
                  +
                </button>
              </form>

              <div className="bg-white rounded-2xl border border-black/10 overflow-x-auto">
                <table className="w-full text-left text-sm">
                  <thead className="bg-[#f6f4ef] border-b border-black/10 font-mono text-xs uppercase text-[#4b5259]">
                    <tr>
                      <th className="p-4">Cuenta</th>
                      <th className="p-4">Plataforma</th>
                      <th className="p-4">Rubro / Tipo</th>
                      <th className="p-4">Idioma</th>
                      <th className="p-4">Mediana Vistas</th>
                      <th className="p-4"></th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-black/10">
                    {accounts.map((acc) => (
                      <tr key={acc.id} className="hover:bg-[#faf9f6]">
                        <td className="p-4">
                          <div className="font-bold">{acc.name}</div>
                          <div className="font-mono text-xs text-[#1d4ed8]">{acc.handle}</div>
                        </td>
                        <td className="p-4 font-semibold">{acc.platform}</td>
                        <td className="p-4">
                          <div>{acc.niche}</div>
                          <span className="font-mono text-[10px] font-bold uppercase px-2 py-0.5 rounded-full bg-black/5">
                            {acc.watch_type === "cross_niche" ? "Cross-Nicho" : "Nicho Directo"}
                          </span>
                        </td>
                        <td className="p-4 font-mono font-bold">{acc.language}</td>
                        <td className="p-4 font-mono font-bold">
                          {acc.median_views.toLocaleString("es-AR")}
                        </td>
                        <td className="p-4 text-right space-x-2 whitespace-nowrap">
                          {acc.platform === "YouTube" && (
                            <button
                              type="button"
                              disabled={scanning}
                              onClick={() => handleScanYouTube(acc.handle, acc.language, acc.id)}
                              className="px-2.5 py-1 rounded-lg bg-[#047857] text-white text-xs font-bold hover:bg-[#065f46] disabled:opacity-50 cursor-pointer"
                            >
                              Escanear
                            </button>
                          )}
                          <button
                            onClick={() => handleDeleteAccount(acc.id)}
                            className="text-[#4b5259] hover:text-red-600 cursor-pointer"
                          >
                            <Trash2 className="w-4 h-4 inline" />
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </main>

        {/* CLAUDE DECONSTRUCTION PROMPT MODAL */}
        {claudeOutlier && (
          <div
            className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4"
            onClick={() => setClaudeOutlier(null)}
          >
            <div
              className="bg-[#f6f4ef] rounded-2xl border border-black/20 max-w-2xl w-full max-h-[85vh] flex flex-col overflow-hidden shadow-2xl"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="px-6 py-4 bg-[#16191c] text-white flex items-center justify-between">
                <div className="flex items-center gap-2 font-bold text-sm">
                  <Sparkles className="w-4 h-4 text-[#34d399]" /> Prompt de Deconstrucción para Claude (Félix)
                </div>
                <button
                  onClick={() => setClaudeOutlier(null)}
                  className="text-xs font-bold px-2.5 py-1 rounded bg-white/10 hover:bg-white/20 cursor-pointer"
                >
                  Cerrar ✕
                </button>
              </div>
              <pre className="p-6 text-xs font-mono whitespace-pre-wrap overflow-y-auto flex-1 text-[#16191c] bg-white">
                {buildClaudeDeconstructionPrompt(claudeOutlier)}
              </pre>
              <div className="px-6 py-4 border-t border-black/10 flex justify-end gap-2">
                <button
                  onClick={() => {
                    navigator.clipboard.writeText(buildClaudeDeconstructionPrompt(claudeOutlier));
                    setCopiedPrompt(true);
                  }}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[#1d4ed8] text-white text-xs font-bold hover:bg-[#1e40af] cursor-pointer"
                >
                  {copiedPrompt ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                  {copiedPrompt ? "¡Copiado para Claude!" : "Copiar para pegar en Claude"}
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </AuthGuard>
  );
}
