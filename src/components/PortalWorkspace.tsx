"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import * as XLSX from "xlsx";
import {
  ArrowUp,
  ArrowDown,
  Flame,
  Upload,
  FileSpreadsheet,
  Sparkles,
  Copy,
  Download,
  ExternalLink,
  Plus,
  Users,
  BarChart3,
  ListChecks,
  FolderKanban,
  ShieldAlert,
  Check,
  Trash2,
  LogOut,
} from "lucide-react";
import AuthGuard from "@/components/AuthGuard";
import { authClient } from "@/lib/auth-client";
import {
  AppState,
  GoalType,
  TopicItem,
  TopicStatus,
  fetchLiveState,
  generateClaudeBrief,
  generatePisoPack,
  saveState,
  syncMutation,
} from "@/lib/store";

interface PortalWorkspaceProps {
  slug: string;
  impersonating?: boolean;
}

export default function PortalWorkspace({ slug, impersonating = false }: PortalWorkspaceProps) {
  const [state, setState] = useState<AppState | null>(null);
  const [dataSource, setDataSource] = useState<"supabase" | "local">("local");
  const [activeTab, setActiveTab] = useState<"dashboard" | "ideas" | "assets" | "team">("ideas");
  const [newTitle, setNewTitle] = useState("");
  const [newPillar, setNewPillar] = useState("Ciudad");
  const [newGoal, setNewGoal] = useState<GoalType>("profundidad");
  const [newNotes, setNewNotes] = useState("");
  const [coyunturaText, setCoyunturaText] = useState("");
  const [showCoyunturaBox, setShowCoyunturaBox] = useState(false);

  // Brief / Pack Piso Modal
  const [briefTopic, setBriefTopic] = useState<TopicItem | null>(null);
  const [briefMode, setBriefMode] = useState<"claude" | "piso">("claude");
  const [copiedBrief, setCopiedBrief] = useState(false);

  // Asset form
  const [assetTitle, setAssetTitle] = useState("");
  const [assetUrl, setAssetUrl] = useState("");
  const [assetSummary, setAssetSummary] = useState("");

  // Team invite form
  const [colName, setColName] = useState("");
  const [colEmail, setColEmail] = useState("");
  const [colRole, setColRole] = useState<"editor" | "viewer">("editor");
  const [inviteFeedback, setInviteFeedback] = useState<string | null>(null);
  const [importFeedback, setImportFeedback] = useState<string | null>(null);

  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    fetchLiveState().then(({ state: loaded, source }) => {
      setState(loaded);
      setDataSource(source);
    });
  }, []);

  function updateState(updater: (prev: AppState) => AppState) {
    setState((prev) => {
      if (!prev) return prev;
      const next = updater(prev);
      saveState(next);
      return next;
    });
  }

  const politician = useMemo(
    () => state?.politicians.find((p) => p.slug === slug) ?? null,
    [state, slug]
  );

  const topics = useMemo(() => {
    if (!state || !politician) return [];
    return state.topics
      .filter((t) => t.politicianId === politician.id)
      .sort((a, b) => a.priorityOrder - b.priorityOrder);
  }, [state, politician]);

  const assets = useMemo(() => {
    if (!state || !politician) return [];
    return state.assets.filter((a) => a.politicianId === politician.id);
  }, [state, politician]);

  const collaborators = useMemo(() => {
    if (!state || !politician) return [];
    return state.collaborators.filter((c) => c.politicianId === politician.id);
  }, [state, politician]);

  const waves = useMemo(() => {
    if (!state || !politician) return [];
    return state.waves.filter((w) => w.politicianId === politician.id);
  }, [state, politician]);

  // Dashboard metrics
  const metrics = useMemo(() => {
    let ownViews = 0;
    let redViews = 0;
    let haloViews = 0;
    let spentUsd = 0;
    let totalLinks = 0;

    waves.forEach((w) => {
      ownViews += w.ownViews;
      haloViews += w.haloViews;
      w.assignments.forEach((a) => {
        redViews += a.verifiedViews;
        spentUsd += a.payoutUsd;
        if (a.publishedUrl) totalLinks += 1;
      });
    });

    const totalViews = ownViews + redViews + haloViews;
    const paidBaseViews = ownViews + redViews;
    const haloMultiplier = paidBaseViews > 0 ? totalViews / paidBaseViews : 1;
    const effectiveCpm = totalViews > 0 ? (spentUsd / (totalViews / 1000)) : 0;

    return {
      ownViews,
      redViews,
      haloViews,
      totalViews,
      spentUsd,
      totalLinks,
      haloMultiplier,
      effectiveCpm,
    };
  }, [waves]);

  if (!state) {
    return (
      <div className="min-h-screen grid place-items-center text-sm font-mono text-[#4b5259]">
        Cargando Portal Privado...
      </div>
    );
  }

  if (!politician) {
    return (
      <div className="min-h-screen grid place-items-center p-6">
        <div className="bg-white rounded-2xl border border-black/10 p-8 max-w-md text-center">
          <h1 className="text-2xl font-black">Tenant no encontrado</h1>
          <p className="text-sm text-[#4b5259] mt-2">
            No existe un político con el identificador <code>{slug}</code>.
          </p>
          <Link
            href="/admin"
            className="mt-5 inline-block px-4 py-2 rounded-lg bg-[#1d4ed8] text-white text-sm font-bold"
          >
            Volver al Admin →
          </Link>
        </div>
      </div>
    );
  }

  function handleAddIdea(e: React.FormEvent) {
    e.preventDefault();
    if (!newTitle.trim() || !politician) return;
    const nextOrder = topics.length + 1;
    const item: TopicItem = {
      id: `top-${Date.now()}`,
      politicianId: politician.id,
      title: newTitle.trim(),
      pillar: newPillar.trim() || "Ciudad",
      goal: newGoal,
      topicType: "evergreen",
      priorityOrder: nextOrder,
      status: "backlog",
      notes: newNotes.trim(),
      createdBy: impersonating ? "concierge" : "politico",
    };
    updateState((prev) => ({ ...prev, topics: [...prev.topics, item] }));
    void syncMutation("add_topics", { items: [item] });
    setNewTitle("");
    setNewNotes("");
  }

  function handleAddCoyuntura(e: React.FormEvent) {
    e.preventDefault();
    if (!coyunturaText.trim() || !politician) return;
    const newItem: TopicItem = {
      id: `top-coy-${Date.now()}`,
      politicianId: politician.id,
      title: `🔥 ${coyunturaText.trim()}`,
      pillar: "Coyuntura",
      goal: "alcance",
      topicType: "coyuntura",
      priorityOrder: 1,
      status: "in_production",
      notes: "Prioridad máxima — agenda del día para entrar en el debate en 24 hs.",
      createdBy: impersonating ? "concierge" : "politico",
    };
    const bumped = topics.map((t) => ({ id: t.id, priorityOrder: t.priorityOrder + 1 }));
    updateState((prev) => ({
      ...prev,
      topics: [
        newItem,
        ...prev.topics.map((t) =>
          t.politicianId === politician.id ? { ...t, priorityOrder: t.priorityOrder + 1 } : t
        ),
      ],
    }));
    void syncMutation("reorder_topics", { updates: bumped }).then(() =>
      syncMutation("add_topics", { items: [newItem] })
    );
    setCoyunturaText("");
    setShowCoyunturaBox(false);
  }

  function moveTopic(index: number, dir: -1 | 1) {
    const swapIdx = index + dir;
    if (swapIdx < 0 || swapIdx >= topics.length || !politician) return;
    const reordered = [...topics];
    [reordered[index], reordered[swapIdx]] = [reordered[swapIdx], reordered[index]];
    const orderMap = new Map<string, number>();
    reordered.forEach((t, i) => orderMap.set(t.id, i + 1));

    updateState((prev) => ({
      ...prev,
      topics: prev.topics.map((t) =>
        orderMap.has(t.id) ? { ...t, priorityOrder: orderMap.get(t.id)! } : t
      ),
    }));
    void syncMutation("reorder_topics", {
      updates: reordered.map((t, i) => ({ id: t.id, priorityOrder: i + 1 })),
    });
  }

  function toggleGoal(id: string) {
    const current = topics.find((t) => t.id === id);
    const nextGoal: GoalType = current?.goal === "alcance" ? "profundidad" : "alcance";
    updateState((prev) => ({
      ...prev,
      topics: prev.topics.map((t) => (t.id === id ? { ...t, goal: nextGoal } : t)),
    }));
    void syncMutation("update_topic", { id, goal: nextGoal });
  }

  function changeStatus(id: string, status: TopicStatus) {
    updateState((prev) => ({
      ...prev,
      topics: prev.topics.map((t) => (t.id === id ? { ...t, status } : t)),
    }));
    void syncMutation("update_topic", { id, status });
  }

  function deleteTopic(id: string) {
    updateState((prev) => ({
      ...prev,
      topics: prev.topics.filter((t) => t.id !== id),
    }));
    void syncMutation("delete_topic", { id });
  }

  async function handleExcelUpload(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file || !politician) return;
    try {
      const data = await file.arrayBuffer();
      const workbook = XLSX.read(data, { type: "array" });
      const firstSheet = workbook.Sheets[workbook.SheetNames[0]];
      const rows = XLSX.utils.sheet_to_json<Record<string, unknown>>(firstSheet, { defval: "" });

      let baseOrder = topics.length;
      const imported: TopicItem[] = [];

      rows.forEach((row, idx) => {
        const title = String(
          row.titulo ?? row.Titulo ?? row.Title ?? row.idea ?? row.Idea ?? row.Tema ?? row.tema ?? Object.values(row)[0] ?? ""
        ).trim();
        if (!title) return;
        const pillar = String(row.eje ?? row.Eje ?? row.Pilar ?? row.categoria ?? "Ciudad").trim() || "Ciudad";
        const rawGoal = String(row.objetivo ?? row.Objetivo ?? row.goal ?? "profundidad").toLowerCase();
        const goal: GoalType = rawGoal.includes("alcance") || rawGoal.includes("reach") ? "alcance" : "profundidad";
        const notes = String(row.notas ?? row.Notas ?? row.resumen ?? row.Resumen ?? "").trim();

        baseOrder += 1;
        imported.push({
          id: `top-xls-${Date.now()}-${idx}`,
          politicianId: politician.id,
          title,
          pillar,
          goal,
          topicType: "evergreen",
          priorityOrder: baseOrder,
          status: "backlog",
          notes,
          createdBy: "excel",
        });
      });

      if (imported.length === 0) {
        setImportFeedback("No se encontraron filas con títulos válidos en la planilla.");
      } else {
        updateState((prev) => ({ ...prev, topics: [...prev.topics, ...imported] }));
        void syncMutation("add_topics", { items: imported });
        setImportFeedback(`✓ Se importaron ${imported.length} ideas desde "${file.name}".`);
      }
    } catch {
      setImportFeedback("Error leyendo el archivo. Asegurate de subir un .xlsx o .csv válido.");
    } finally {
      if (fileInputRef.current) fileInputRef.current.value = "";
    }
  }

  function downloadTemplateCsv() {
    const csv = [
      "titulo,eje,objetivo,notas",
      '"Reconversión de baldíos en plazas de bolsillo",Urbanismo,profundidad,"Sin gasto fiscal usando lotes impagos"',
      '"Debate nocturno sobre tránsito en el Microcentro",Movilidad,alcance,"Formato reacción rápida 45s"',
    ].join("\n");
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `plantilla-50-ideas-${politician?.slug || "politico"}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  }

  function handleAddAsset(e: React.FormEvent) {
    e.preventDefault();
    if (!assetTitle.trim() || !assetUrl.trim() || !politician) return;
    const newAsset = {
      id: `asset-${Date.now()}`,
      politicianId: politician.id,
      title: assetTitle.trim(),
      assetType: "presentation" as const,
      url: assetUrl.trim(),
      summary: assetSummary.trim(),
    };
    updateState((prev) => ({
      ...prev,
      assets: [...prev.assets, newAsset],
    }));
    void syncMutation("add_asset", newAsset);
    setAssetTitle("");
    setAssetUrl("");
    setAssetSummary("");
  }

  async function handleInviteCollaborator(e: React.FormEvent) {
    e.preventDefault();
    if (!colName.trim() || !colEmail.trim() || !politician) return;
    const newCol = {
      id: `col-${Date.now()}`,
      politicianId: politician.id,
      name: colName.trim(),
      email: colEmail.trim(),
      role: colRole,
      inviteStatus: "invited" as const,
    };
    updateState((prev) => ({ ...prev, collaborators: [...prev.collaborators, newCol] }));
    void syncMutation("add_collaborator", newCol);

    try {
      const res = await fetch("/api/invite", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({
          email: newCol.email,
          name: newCol.name,
          politicianName: politician.name,
          slug: politician.slug,
          role: newCol.role,
        }),
      });
      const data = (await res.json()) as { sent?: boolean; mode?: string; error?: string };
      if (data.sent) {
        setInviteFeedback(`✓ Invitación enviada por Brevo a ${newCol.email}.`);
      } else {
        setInviteFeedback(
          `✓ ${newCol.name} agregado al equipo. (Brevo en modo vista previa: agregá BREVO_API_KEY en Vercel para envío real.)`
        );
      }
    } catch {
      setInviteFeedback(`✓ ${newCol.name} agregado localmente.`);
    }

    setColName("");
    setColEmail("");
  }

  const activeBriefText = briefTopic
    ? briefMode === "piso"
      ? generatePisoPack(
          politician,
          briefTopic,
          assets.find((a) => a.id === briefTopic.assetId)
        )
      : generateClaudeBrief(
          politician,
          briefTopic,
          assets.find((a) => a.id === briefTopic.assetId)
        )
    : "";

  const atipicosStats = useMemo(() => {
    const list = state?.amplifiers ?? [];
    const activos = list.filter((a) => (a.lifecycleStatus || "activo") === "activo").length;
    const altas = list.filter((a) => a.lifecycleStatus === "alta_reciente").length;
    const bajas = list.filter((a) => a.lifecycleStatus === "baja").length;
    const legalOk = list.filter((a) => a.legalReviewed).length;
    const avgContinuity =
      list.length > 0
        ? (list.reduce((s, a) => s + (a.continuityWeeks ?? 1), 0) / list.length).toFixed(1)
        : "0";
    return { total: list.length, activos, altas, bajas, legalOk, avgContinuity };
  }, [state]);

  return (
    <AuthGuard>
    <div className="min-h-screen flex flex-col">
      {/* Impersonation / Concierge Banner */}
      {impersonating && (
        <div className="bg-[#b45309] text-white text-xs font-bold px-6 py-2.5 flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <ShieldAlert className="w-4 h-4" />
            MODO CONCIERGE (IMPERSONATION) — Estás operando el portal privado de{" "}
            <span className="underline">{politician.name}</span> como Super-Admin de Cosa Pública.
          </div>
          <Link
            href="/admin"
            className="px-3 py-1 rounded-md bg-white/15 hover:bg-white/25 transition"
          >
            Salir y volver al Admin →
          </Link>
        </div>
      )}

      {/* Header */}
      <header className="border-b border-black/10 bg-[#f6f4ef]/95 backdrop-blur sticky top-0 z-20">
        <div className="max-w-6xl mx-auto px-6 h-16 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <Link
              href="/"
              className="flex items-center gap-2 font-black text-xs uppercase tracking-wider text-[#4b5259] hover:text-black"
            >
              <span className="w-2.5 h-2.5 rounded-full bg-[#047857]" />
              Cosa Pública
            </Link>
            <span className="text-black/25">/</span>
            <div>
              <div className="font-black text-base leading-tight">{politician.name}</div>
              <div className="text-[11px] font-mono text-[#4b5259]">{politician.territory}</div>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <span
              className={`font-mono text-[11px] font-bold px-2.5 py-1 rounded-full ${
                dataSource === "supabase"
                  ? "bg-[#047857]/10 text-[#047857]"
                  : "bg-[#b45309]/10 text-[#b45309]"
              }`}
            >
              ● {dataSource === "supabase" ? "Supabase Live" : "Modo Local"}
            </span>
            <Link
              href={`/plataforma/${politician.slug}`}
              target="_blank"
              className="text-xs font-bold px-3 py-1.5 rounded-lg bg-[#047857]/10 text-[#047857] hover:bg-[#047857] hover:text-white transition"
            >
              🌐 Librería Abierta ↗
            </Link>
            <Link
              href="/admin"
              className="text-xs font-bold px-3 py-1.5 rounded-lg border border-black/15 bg-white hover:border-black"
            >
              Torre Admin
            </Link>
            <button
              onClick={async () => {
                await authClient.signOut();
                window.location.href = "/login";
              }}
              className="inline-flex items-center gap-1 text-xs font-bold px-3 py-1.5 rounded-lg border border-black/15 bg-white hover:border-red-600 hover:text-red-600 cursor-pointer"
              title="Cerrar sesión"
            >
              <LogOut className="w-3.5 h-3.5" /> Salir
            </button>
          </div>
        </div>
      </header>

      {/* Tabs */}
      <div className="border-b border-black/10 bg-white">
        <div className="max-w-6xl mx-auto px-6 flex gap-2 overflow-x-auto py-2">
          {[
            { id: "ideas", label: `Cola de Ideas (${topics.length})`, icon: ListChecks },
            { id: "dashboard", label: "Dashboard Ejecutivo", icon: BarChart3 },
            { id: "assets", label: `Presentaciones (${assets.length})`, icon: FolderKanban },
            { id: "team", label: `Equipo (${collaborators.length})`, icon: Users },
          ].map((tab) => {
            const Icon = tab.icon;
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id as typeof activeTab)}
                className={`inline-flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-bold whitespace-nowrap transition cursor-pointer ${
                  active
                    ? "bg-[#16191c] text-white"
                    : "text-[#4b5259] hover:bg-[#f6f4ef] hover:text-black"
                }`}
              >
                <Icon className="w-4 h-4" />
                {tab.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* Main Content */}
      <main className="max-w-6xl mx-auto px-6 py-8 w-full flex-1">
        {/* TAB 1: COLA DE 50 IDEAS + COYUNTURA */}
        {activeTab === "ideas" && (
          <div className="space-y-6">
            {/* Action Bar */}
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div>
                <h1 className="text-2xl font-black tracking-tight">
                  Cola Colaborativa de Ideas &amp; Coyuntura
                </h1>
                <p className="text-sm text-[#4b5259] font-medium">
                  Ordená prioridades, importá la planilla de Excel de 50 ideas o generá un{" "}
                  <strong>Brief para Claude</strong> en 1 clic.
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-2">
                <button
                  onClick={() => setShowCoyunturaBox((v) => !v)}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#b45309] text-white text-sm font-bold hover:bg-[#92400e] transition cursor-pointer"
                >
                  <Flame className="w-4 h-4" /> + Coyuntura Urgente
                </button>
                <button
                  onClick={() => fileInputRef.current?.click()}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#1d4ed8] text-white text-sm font-bold hover:bg-[#1e40af] transition cursor-pointer"
                >
                  <Upload className="w-4 h-4" /> Importar Excel / CSV
                </button>
                <button
                  onClick={downloadTemplateCsv}
                  className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border border-black/15 bg-white text-xs font-bold hover:border-black cursor-pointer"
                >
                  <FileSpreadsheet className="w-4 h-4" /> Plantilla CSV
                </button>
                <input
                  ref={fileInputRef}
                  type="file"
                  accept=".xlsx,.xls,.csv"
                  onChange={handleExcelUpload}
                  className="hidden"
                />
              </div>
            </div>

            {importFeedback && (
              <div className="p-3.5 rounded-xl bg-[#047857]/10 border border-[#047857]/25 text-sm font-bold text-[#047857]">
                {importFeedback}
              </div>
            )}

            {/* Quick Coyuntura Box */}
            {showCoyunturaBox && (
              <form
                onSubmit={handleAddCoyuntura}
                className="bg-[#fffbeb] border-2 border-[#b45309]/40 rounded-2xl p-5 flex flex-col sm:flex-row gap-3"
              >
                <input
                  type="text"
                  value={coyunturaText}
                  onChange={(e) => setCoyunturaText(e.target.value)}
                  placeholder="Ej: Respuesta al debate de hoy sobre tránsito en el Microcentro..."
                  className="flex-1 px-4 py-2.5 rounded-xl border border-black/15 bg-white text-sm font-medium"
                  required
                />
                <button
                  type="submit"
                  className="px-5 py-2.5 rounded-xl bg-[#b45309] text-white text-sm font-bold hover:bg-[#92400e] cursor-pointer"
                >
                  Colar al puesto #1 →
                </button>
              </form>
            )}

            {/* Add Regular Idea Form */}
            <form
              onSubmit={handleAddIdea}
              className="bg-white rounded-2xl border border-black/10 p-4 grid sm:grid-cols-12 gap-3 items-center"
            >
              <input
                type="text"
                value={newTitle}
                onChange={(e) => setNewTitle(e.target.value)}
                placeholder="Sumar nueva idea a la cola..."
                className="sm:col-span-5 px-3.5 py-2 rounded-lg border border-black/15 text-sm font-medium"
                required
              />
              <input
                type="text"
                value={newPillar}
                onChange={(e) => setNewPillar(e.target.value)}
                placeholder="Eje (ej. Urbanismo)"
                className="sm:col-span-2 px-3 py-2 rounded-lg border border-black/15 text-sm"
              />
              <select
                value={newGoal}
                onChange={(e) => setNewGoal(e.target.value as GoalType)}
                className="sm:col-span-2 px-3 py-2 rounded-lg border border-black/15 text-sm font-semibold bg-white"
              >
                <option value="profundidad">Profundidad</option>
                <option value="alcance">Alcance</option>
              </select>
              <input
                type="text"
                value={newNotes}
                onChange={(e) => setNewNotes(e.target.value)}
                placeholder="Notas / datos clave..."
                className="sm:col-span-2 px-3 py-2 rounded-lg border border-black/15 text-sm"
              />
              <button
                type="submit"
                className="sm:col-span-1 inline-flex items-center justify-center gap-1 px-3 py-2 rounded-lg bg-[#16191c] text-white text-sm font-bold hover:bg-black cursor-pointer"
              >
                <Plus className="w-4 h-4" />
              </button>
            </form>

            {/* Priority Topic Queue */}
            <div className="space-y-2.5">
              {topics.map((topic, index) => (
                <div
                  key={topic.id}
                  className={`rounded-2xl border p-4 flex flex-col md:flex-row md:items-center justify-between gap-4 transition ${
                    topic.topicType === "coyuntura"
                      ? "bg-[#fffbeb] border-[#b45309]/40"
                      : "bg-white border-black/10"
                  }`}
                >
                  <div className="flex items-start gap-3.5 min-w-0">
                    <div className="font-mono text-sm font-black text-[#4b5259] w-8 pt-0.5 shrink-0">
                      #{index + 1}
                    </div>
                    <div className="min-w-0">
                      <div className="font-black text-base leading-snug">{topic.title}</div>
                      {topic.notes && (
                        <p className="text-xs text-[#4b5259] mt-1 font-medium">{topic.notes}</p>
                      )}
                      <div className="flex flex-wrap items-center gap-2 mt-2">
                        <button
                          onClick={() => toggleGoal(topic.id)}
                          title="Clic para alternar Alcance / Profundidad"
                          className={`font-mono text-[11px] font-bold px-2.5 py-0.5 rounded-full cursor-pointer ${
                            topic.goal === "alcance"
                              ? "bg-[#b45309]/10 text-[#b45309]"
                              : "bg-[#047857]/10 text-[#047857]"
                          }`}
                        >
                          {topic.goal === "alcance" ? "Alcance" : "Profundidad"}
                        </button>
                        <span className="font-mono text-[11px] font-bold px-2.5 py-0.5 rounded-full bg-black/5 text-[#4b5259]">
                          {topic.pillar}
                        </span>
                        <select
                          value={topic.status}
                          onChange={(e) => changeStatus(topic.id, e.target.value as TopicStatus)}
                          className="text-[11px] font-bold px-2 py-0.5 rounded-md border border-black/15 bg-white"
                        >
                          <option value="backlog">Backlog</option>
                          <option value="in_production">En Producción (Félix)</option>
                          <option value="published">Publicado</option>
                          <option value="distributing">En Distribución</option>
                        </select>
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center gap-2 shrink-0 self-end md:self-center">
                    <button
                      onClick={() => {
                        setBriefMode("claude");
                        setBriefTopic(topic);
                        setCopiedBrief(false);
                      }}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#1d4ed8]/10 text-[#1d4ed8] text-xs font-bold hover:bg-[#1d4ed8] hover:text-white transition cursor-pointer"
                    >
                      <Sparkles className="w-3.5 h-3.5" /> Brief Claude
                    </button>
                    <button
                      onClick={() => {
                        setBriefMode("piso");
                        setBriefTopic(topic);
                        setCopiedBrief(false);
                      }}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#047857]/10 text-[#047857] text-xs font-bold hover:bg-[#047857] hover:text-white transition cursor-pointer"
                      title="Lógica y datos duros para productores y piso de TV/streaming"
                    >
                      Pack Piso / TV
                    </button>
                    <button
                      onClick={() => moveTopic(index, -1)}
                      disabled={index === 0}
                      className="w-8 h-8 rounded-lg border border-black/15 bg-[#f6f4ef] grid place-items-center hover:bg-black hover:text-white disabled:opacity-30 cursor-pointer"
                      title="Subir prioridad"
                    >
                      <ArrowUp className="w-4 h-4" />
                    </button>
                    <button
                      onClick={() => moveTopic(index, 1)}
                      disabled={index === topics.length - 1}
                      className="w-8 h-8 rounded-lg border border-black/15 bg-[#f6f4ef] grid place-items-center hover:bg-black hover:text-white disabled:opacity-30 cursor-pointer"
                      title="Bajar prioridad"
                    >
                      <ArrowDown className="w-4 h-4" />
                    </button>
                    <button
                      onClick={() => deleteTopic(topic.id)}
                      className="w-8 h-8 rounded-lg border border-black/10 text-[#4b5259] hover:text-red-600 grid place-items-center cursor-pointer"
                      title="Eliminar"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* TAB 2: DASHBOARD EJECUTIVO */}
        {activeTab === "dashboard" && (
          <div className="space-y-6">
            <div>
              <h1 className="text-2xl font-black tracking-tight">Dashboard Ejecutivo en Vivo</h1>
              <p className="text-sm text-[#4b5259] font-medium">
                Medición en 3 capas (Propio + Red + Efecto Halo Orgánico) con links verificados.
              </p>
            </div>

            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
              <div className="bg-white rounded-2xl border border-black/10 border-t-4 border-t-[#1d4ed8] p-5">
                <div className="text-xs font-mono font-bold text-[#4b5259] uppercase">Alcance Total</div>
                <div className="text-3xl font-black text-[#1d4ed8] mt-1">
                  {metrics.totalViews.toLocaleString("es-AR")}
                </div>
                <div className="text-xs text-[#4b5259] mt-1 font-medium">Propio + Red + Halo</div>
              </div>
              <div className="bg-white rounded-2xl border border-black/10 border-t-4 border-t-[#047857] p-5">
                <div className="text-xs font-mono font-bold text-[#4b5259] uppercase">Multiplicador Halo</div>
                <div className="text-3xl font-black text-[#047857] mt-1">
                  {metrics.haloMultiplier.toFixed(2)}×
                </div>
                <div className="text-xs text-[#4b5259] mt-1 font-medium">
                  +{metrics.haloViews.toLocaleString("es-AR")} vistas orgánicas gratis
                </div>
              </div>
              <div className="bg-white rounded-2xl border border-black/10 border-t-4 border-t-[#b45309] p-5">
                <div className="text-xs font-mono font-bold text-[#4b5259] uppercase">CPM Efectivo Real</div>
                <div className="text-3xl font-black text-[#16191c] mt-1">
                  USD ${metrics.effectiveCpm.toFixed(2)}
                </div>
                <div className="text-xs text-[#4b5259] mt-1 font-medium">
                  Meta: USD ${politician.cpmTargetUsd.toFixed(2)} / 1.000 vistas
                </div>
              </div>
              <div className="bg-white rounded-2xl border border-black/10 p-5">
                <div className="text-xs font-mono font-bold text-[#4b5259] uppercase">Fondo Ejecutado</div>
                <div className="text-3xl font-black mt-1">USD ${metrics.spentUsd}</div>
                <div className="text-xs text-[#4b5259] mt-1 font-medium">
                  de USD ${politician.monthlyBudgetUsd}/mes · {metrics.totalLinks} links verificados
                </div>
              </div>
            </div>

            {/* 3 Layers Breakdown */}
            <div className="bg-white rounded-2xl border border-black/10 p-6 space-y-4">
              <h2 className="text-lg font-black">Desglose por Capa de Distribución</h2>
              {[
                { label: "Cuenta Propia (Videos Semilla)", value: metrics.ownViews, color: "#1d4ed8" },
                { label: "Red de Amplificadores (Debate pago)", value: metrics.redViews, color: "#b45309" },
                { label: "Efecto Halo Orgánico (Terceros gratis)", value: metrics.haloViews, color: "#047857" },
              ].map((layer) => {
                const pct = metrics.totalViews > 0 ? Math.round((layer.value / metrics.totalViews) * 100) : 0;
                return (
                  <div key={layer.label}>
                    <div className="flex justify-between text-sm font-bold mb-1.5">
                      <span>{layer.label}</span>
                      <span>
                        {layer.value.toLocaleString("es-AR")} vistas ({pct}%)
                      </span>
                    </div>
                    <div className="h-3 rounded-full bg-[#ede9df] overflow-hidden">
                      <div
                        className="h-full rounded-full"
                        style={{ width: `${Math.max(4, pct)}%`, backgroundColor: layer.color }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Salud de la Red de Atípicos */}
            <div className="bg-white rounded-2xl border border-black/10 p-6">
              <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
                <h2 className="text-xl">Salud de la Red de Atípicos (Outliers)</h2>
                <span className="font-mono text-xs font-bold px-2.5 py-1 rounded-full bg-black/5">
                  Tablero Web Seguro · Cero Excel
                </span>
              </div>
              <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
                <div className="rounded-xl bg-[#f6f4ef] p-4">
                  <div className="text-2xl font-black text-[#1d4ed8]">{atipicosStats.activos}</div>
                  <div className="text-xs font-bold text-[#4b5259]">Activos</div>
                </div>
                <div className="rounded-xl bg-[#047857]/10 p-4">
                  <div className="text-2xl font-black text-[#047857]">+{atipicosStats.altas}</div>
                  <div className="text-xs font-bold text-[#047857]">Altas recientes</div>
                </div>
                <div className="rounded-xl bg-[#b45309]/10 p-4">
                  <div className="text-2xl font-black text-[#b45309]">{atipicosStats.bajas}</div>
                  <div className="text-xs font-bold text-[#b45309]">Bajas</div>
                </div>
                <div className="rounded-xl bg-[#f6f4ef] p-4">
                  <div className="text-2xl font-black">{atipicosStats.avgContinuity} sem</div>
                  <div className="text-xs font-bold text-[#4b5259]">Continuidad prom.</div>
                </div>
                <div className="rounded-xl bg-[#f6f4ef] p-4">
                  <div className="text-2xl font-black text-[#047857]">
                    {atipicosStats.legalOk}/{atipicosStats.total}
                  </div>
                  <div className="text-xs font-bold text-[#4b5259]">Revisión Legal OK</div>
                </div>
              </div>
            </div>

            {/* Active Waves Audit */}
            <div className="bg-white rounded-2xl border border-black/10 p-6">
              <h2 className="text-lg font-black mb-4">Oleadas Activas y Links Verificados</h2>
              <div className="space-y-4">
                {waves.map((wave) => (
                  <div key={wave.id} className="border border-black/10 rounded-xl p-4 bg-[#faf9f6]">
                    <div className="flex flex-wrap justify-between items-center gap-2 mb-3">
                      <div className="font-black text-base">{wave.title}</div>
                      <span className="font-mono text-xs font-bold px-2.5 py-1 rounded-full bg-[#047857]/10 text-[#047857]">
                        Presupuesto: USD ${wave.budgetUsd}
                      </span>
                    </div>
                    <div className="grid sm:grid-cols-3 gap-3">
                      {wave.assignments.map((asg) => {
                        const amp = state.amplifiers.find((a) => a.id === asg.amplifierId);
                        return (
                          <div key={asg.id} className="bg-white rounded-lg border border-black/10 p-3">
                            <div className="flex justify-between items-center">
                              <span className="font-bold text-sm">{amp?.handle || "Creador"}</span>
                              <span className="font-mono text-[10px] font-bold uppercase px-2 py-0.5 rounded-full bg-black/5">
                                {asg.angle}
                              </span>
                            </div>
                            <div className="text-lg font-black text-[#1d4ed8] mt-1">
                              {asg.verifiedViews.toLocaleString("es-AR")} vistas
                            </div>
                            <div className="text-[11px] text-[#047857] font-bold mt-1">
                              {asg.antiFraudOk ? "✓ Verificado antifraude" : "⚠ En revisión"}
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* TAB 3: PRESENTACIONES Y ACTIVOS ESTRATÉGICOS */}
        {activeTab === "assets" && (
          <div className="space-y-6">
            <div>
              <h1 className="text-2xl font-black tracking-tight">
                Biblioteca de Presentaciones y Activos Visuales
              </h1>
              <p className="text-sm text-[#4b5259] font-medium">
                Dossiers, mapas interactivos y videos semilla compartidos con {politician.name}.
              </p>
            </div>

            <div className="grid md:grid-cols-2 gap-5">
              {assets.map((asset) => (
                <div
                  key={asset.id}
                  className="bg-white rounded-2xl border border-black/10 p-5 flex flex-col justify-between gap-4"
                >
                  <div>
                    <span className="font-mono text-[11px] font-bold uppercase px-2.5 py-1 rounded-full bg-[#1d4ed8]/10 text-[#1d4ed8]">
                      {asset.assetType}
                    </span>
                    <h3 className="text-lg font-black mt-3">{asset.title}</h3>
                    <p className="text-sm text-[#4b5259] mt-1 font-medium">{asset.summary}</p>
                    {asset.assetType === "video" && (
                      <div className="mt-4 rounded-xl overflow-hidden bg-black max-w-[240px]">
                        <video controls playsInline preload="metadata" className="w-full">
                          <source src={asset.url} type="video/mp4" />
                        </video>
                      </div>
                    )}
                  </div>
                  <a
                    href={asset.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 text-sm font-bold text-[#1d4ed8] hover:underline"
                  >
                    Abrir recurso <ExternalLink className="w-4 h-4" />
                  </a>
                </div>
              ))}
            </div>

            <form
              onSubmit={handleAddAsset}
              className="bg-white rounded-2xl border border-black/10 p-5 space-y-3"
            >
              <h3 className="font-black text-base">+ Sumar nueva presentación o dossier</h3>
              <div className="grid sm:grid-cols-2 gap-3">
                <input
                  type="text"
                  value={assetTitle}
                  onChange={(e) => setAssetTitle(e.target.value)}
                  placeholder="Título (ej. Plan Movilidad 2027)"
                  className="px-3.5 py-2 rounded-lg border border-black/15 text-sm"
                  required
                />
                <input
                  type="url"
                  value={assetUrl}
                  onChange={(e) => setAssetUrl(e.target.value)}
                  placeholder="https://..."
                  className="px-3.5 py-2 rounded-lg border border-black/15 text-sm"
                  required
                />
              </div>
              <input
                type="text"
                value={assetSummary}
                onChange={(e) => setAssetSummary(e.target.value)}
                placeholder="Resumen de datos duros para los briefs de Félix..."
                className="w-full px-3.5 py-2 rounded-lg border border-black/15 text-sm"
              />
              <button
                type="submit"
                className="px-4 py-2 rounded-lg bg-[#16191c] text-white text-sm font-bold hover:bg-black cursor-pointer"
              >
                Guardar activo
              </button>
            </form>
          </div>
        )}

        {/* TAB 4: EQUIPO Y COLABORADORES */}
        {activeTab === "team" && (
          <div className="space-y-6">
            <div>
              <h1 className="text-2xl font-black tracking-tight">
                Equipo y Colaboradores de {politician.name}
              </h1>
              <p className="text-sm text-[#4b5259] font-medium">
                Invitá a prensa, asesores o jefes de campaña (envío automático vía Brevo).
              </p>
            </div>

            <form
              onSubmit={handleInviteCollaborator}
              className="bg-white rounded-2xl border border-black/10 p-5 grid sm:grid-cols-12 gap-3 items-center"
            >
              <input
                type="text"
                value={colName}
                onChange={(e) => setColName(e.target.value)}
                placeholder="Nombre y apellido"
                className="sm:col-span-4 px-3.5 py-2 rounded-lg border border-black/15 text-sm"
                required
              />
              <input
                type="email"
                value={colEmail}
                onChange={(e) => setColEmail(e.target.value)}
                placeholder="email@equipo.ar"
                className="sm:col-span-4 px-3.5 py-2 rounded-lg border border-black/15 text-sm"
                required
              />
              <select
                value={colRole}
                onChange={(e) => setColRole(e.target.value as "editor" | "viewer")}
                className="sm:col-span-2 px-3 py-2 rounded-lg border border-black/15 text-sm bg-white font-semibold"
              >
                <option value="editor">Editor</option>
                <option value="viewer">Solo lectura</option>
              </select>
              <button
                type="submit"
                className="sm:col-span-2 px-4 py-2 rounded-lg bg-[#1d4ed8] text-white text-sm font-bold hover:bg-[#1e40af] cursor-pointer"
              >
                Invitar
              </button>
            </form>

            {inviteFeedback && (
              <div className="p-3.5 rounded-xl bg-[#047857]/10 border border-[#047857]/25 text-sm font-bold text-[#047857]">
                {inviteFeedback}
              </div>
            )}

            <div className="bg-white rounded-2xl border border-black/10 divide-y divide-black/10">
              {collaborators.map((c) => (
                <div key={c.id} className="p-4 flex items-center justify-between gap-4">
                  <div>
                    <div className="font-bold text-sm">{c.name}</div>
                    <div className="text-xs text-[#4b5259] font-mono">{c.email}</div>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="font-mono text-xs font-bold px-2.5 py-1 rounded-full bg-black/5 uppercase">
                      {c.role}
                    </span>
                    <span className="font-mono text-xs font-bold px-2.5 py-1 rounded-full bg-[#047857]/10 text-[#047857]">
                      {c.inviteStatus}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </main>

      {/* CLAUDE BRIEF MODAL */}
      {briefTopic && (
        <div
          className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4"
          onClick={() => setBriefTopic(null)}
        >
          <div
            className="bg-[#f6f4ef] rounded-2xl border border-black/20 max-w-2xl w-full max-h-[85vh] flex flex-col overflow-hidden shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="px-6 py-4 bg-[#16191c] text-white flex items-center justify-between">
              <div className="flex items-center gap-2 font-black text-sm">
                <Sparkles className="w-4 h-4 text-[#60a5fa]" />{" "}
                {briefMode === "piso"
                  ? "Pack de Piso y Productores (TV / Streaming)"
                  : "Brief Maestro para Claude — Estilo Video Explosivo (Félix)"}
              </div>
              <button
                onClick={() => setBriefTopic(null)}
                className="text-xs font-bold px-2.5 py-1 rounded bg-white/10 hover:bg-white/20 cursor-pointer"
              >
                Cerrar ✕
              </button>
            </div>
            <pre className="p-6 text-xs font-mono whitespace-pre-wrap overflow-y-auto flex-1 text-[#16191c] bg-white">
              {activeBriefText}
            </pre>
            <div className="px-6 py-4 border-t border-black/10 flex flex-wrap justify-end gap-2 bg-[#f6f4ef]">
              <button
                onClick={() => {
                  const blob = new Blob([activeBriefText], { type: "text/markdown;charset=utf-8;" });
                  const url = URL.createObjectURL(blob);
                  const a = document.createElement("a");
                  a.href = url;
                  a.download = `brief-claude-${briefTopic.id}.md`;
                  a.click();
                  URL.revokeObjectURL(url);
                }}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg border border-black/20 bg-white text-xs font-bold hover:border-black cursor-pointer"
              >
                <Download className="w-3.5 h-3.5" /> Descargar .md
              </button>
              <button
                onClick={() => {
                  navigator.clipboard.writeText(activeBriefText);
                  setCopiedBrief(true);
                }}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[#1d4ed8] text-white text-xs font-bold hover:bg-[#1e40af] cursor-pointer"
              >
                {copiedBrief ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                {copiedBrief ? "¡Copiado para Claude!" : "Copiar para pegar en Claude"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
    </AuthGuard>
  );
}
