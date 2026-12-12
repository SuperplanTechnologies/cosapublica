"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  ShieldCheck,
  Plus,
  Eye,
  Megaphone,
  Waves,
  Users,
  ExternalLink,
  CheckCircle2,
  LogOut,
} from "lucide-react";
import AuthGuard from "@/components/AuthGuard";
import { authClient } from "@/lib/auth-client";
import {
  Amplifier,
  AmplifierStance,
  AmplifierStatus,
  AngleType,
  AppState,
  DistributionWave,
  OUTREACH_DISIDENCIA_PITCH,
  PoliticianTenant,
  fetchLiveState,
  generatePrecookedBrief,
  saveState,
  syncMutation,
} from "@/lib/store";

export default function AdminControlTowerPage() {
  const [state, setState] = useState<AppState | null>(null);
  const [dataSource, setDataSource] = useState<"supabase" | "local">("local");
  const [tab, setTab] = useState<"tenants" | "amplifiers" | "waves">("tenants");

  // New Politician (Tenant)
  const [pName, setPName] = useState("");
  const [pRole, setPRole] = useState("");
  const [pTerritory, setPTerritory] = useState("Argentina");
  const [pBudget, setPBudget] = useState("1000");

  // New Amplifier (Red de Atípicos)
  const [aName, setAName] = useState("");
  const [aHandle, setAHandle] = useState("");
  const [aPlatform, setAPlatform] = useState<Amplifier["platform"]>("Instagram");
  const [aNiche, setANiche] = useState("Actualidad y Debate");
  const [aStance, setAStance] = useState<AmplifierStance>("critico");
  const [aRules, setARules] = useState("");
  const [aMedian, setAMedian] = useState("30000");
  const [aBaseFee, setABaseFee] = useState("30");
  const [pitchCopied, setPitchCopied] = useState(false);
  const [precookedModal, setPrecookedModal] = useState<{ title: string; text: string } | null>(null);
  const [precookedCopied, setPrecookedCopied] = useState(false);

  // New Wave
  const [wPoliticianId, setWPoliticianId] = useState("pol-horacio");
  const [wTitle, setWTitle] = useState("");
  const [wBudget, setWBudget] = useState("250");

  // Add assignment to wave
  const [assignWaveId, setAssignWaveId] = useState<string>("");
  const [assignAmpId, setAssignAmpId] = useState<string>("");
  const [assignAngle, setAssignAngle] = useState<AngleType>("debate");
  const [assignUrl, setAssignUrl] = useState("");
  const [assignViews, setAssignViews] = useState("25000");
  const [assignPayout, setAssignPayout] = useState("50");

  useEffect(() => {
    fetchLiveState().then(({ state: loaded, source }) => {
      setState(loaded);
      setDataSource(source);
      if (loaded.politicians[0]) setWPoliticianId(loaded.politicians[0].id);
      if (loaded.waves[0]) setAssignWaveId(loaded.waves[0].id);
      if (loaded.amplifiers[0]) setAssignAmpId(loaded.amplifiers[0].id);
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

  if (!state) {
    return (
      <div className="min-h-screen grid place-items-center text-sm font-mono text-[#4b5259]">
        Cargando Torre de Control...
      </div>
    );
  }

  function handleCreatePolitician(e: React.FormEvent) {
    e.preventDefault();
    if (!pName.trim()) return;
    const slug = pName
      .trim()
      .toLowerCase()
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/(^-|-$)/g, "");

    const newPol: PoliticianTenant = {
      id: `pol-${Date.now()}`,
      slug: slug || `politico-${Date.now()}`,
      name: pName.trim(),
      roleTitle: pRole.trim() || "Dirigente Político",
      territory: pTerritory.trim() || "Argentina",
      icpSummary: "Electorado objetivo + audiencias adyacentes.",
      toneGuide: "Directo, visual y basado en datos concretos.",
      monthlyBudgetUsd: Number(pBudget) || 1000,
      cpmTargetUsd: 2.5,
      status: "pilot",
    };

    updateState((prev) => ({ ...prev, politicians: [...prev.politicians, newPol] }));
    void syncMutation("create_politician", newPol as unknown as Record<string, unknown>);
    setPName("");
    setPRole("");
  }

  function handleCreateAmplifier(e: React.FormEvent) {
    e.preventDefault();
    if (!aName.trim() || !aHandle.trim()) return;
    const amp: Amplifier = {
      id: `amp-${Date.now()}`,
      name: aName.trim(),
      handle: aHandle.trim().startsWith("@") ? aHandle.trim() : `@${aHandle.trim()}`,
      platform: aPlatform,
      niche: aNiche.trim() || "Debate",
      medianViews: Number(aMedian) || 15000,
      baseFeeUsd: Number(aBaseFee) || 30,
      bonusCpmUsd: 1.5,
      hitRatePct: 20,
      active: true,
      lifecycleStatus: "alta_reciente",
      stance: aStance,
      creatorRules: aRules.trim(),
      continuityWeeks: 1,
      legalReviewed: false,
    };
    updateState((prev) => ({ ...prev, amplifiers: [...prev.amplifiers, amp] }));
    void syncMutation("add_amplifier", amp as unknown as Record<string, unknown>);
    setAName("");
    setAHandle("");
    setARules("");
  }

  function updateAmplifierField(
    id: string,
    patch: { lifecycleStatus?: AmplifierStatus; legalReviewed?: boolean }
  ) {
    updateState((prev) => ({
      ...prev,
      amplifiers: prev.amplifiers.map((a) =>
        a.id === id
          ? {
              ...a,
              ...patch,
              active: patch.lifecycleStatus ? patch.lifecycleStatus !== "baja" : a.active,
            }
          : a
      ),
    }));
    void syncMutation("update_amplifier", { id, ...patch });
  }

  function handleCreateWave(e: React.FormEvent) {
    e.preventDefault();
    if (!wTitle.trim()) return;
    const wave: DistributionWave = {
      id: `wave-${Date.now()}`,
      politicianId: wPoliticianId,
      title: wTitle.trim(),
      seedUrl: "",
      budgetUsd: Number(wBudget) || 250,
      ownViews: 0,
      haloViews: 0,
      status: "active",
      assignments: [],
    };
    updateState((prev) => ({ ...prev, waves: [wave, ...prev.waves] }));
    void syncMutation("add_wave", wave as unknown as Record<string, unknown>);
    setAssignWaveId(wave.id);
    setWTitle("");
  }

  function handleAddAssignment(e: React.FormEvent) {
    e.preventDefault();
    if (!assignWaveId || !assignAmpId) return;
    const newAsg = {
      id: `asg-${Date.now()}`,
      amplifierId: assignAmpId,
      angle: assignAngle,
      publishedUrl: assignUrl.trim(),
      verifiedViews: Number(assignViews) || 0,
      payoutUsd: Number(assignPayout) || 0,
      payoutStatus: "pending" as const,
      antiFraudOk: true,
    };
    updateState((prev) => ({
      ...prev,
      waves: prev.waves.map((w) =>
        w.id === assignWaveId ? { ...w, assignments: [...w.assignments, newAsg] } : w
      ),
    }));
    void syncMutation("add_assignment", { waveId: assignWaveId, assignment: newAsg });
    setAssignUrl("");
  }

  function cyclePayoutStatus(waveId: string, asgId: string) {
    const order: Array<"pending" | "approved" | "paid"> = ["pending", "approved", "paid"];
    let nextStatus: "pending" | "approved" | "paid" = "approved";
    updateState((prev) => ({
      ...prev,
      waves: prev.waves.map((w) =>
        w.id === waveId
          ? {
              ...w,
              assignments: w.assignments.map((a) => {
                if (a.id !== asgId) return a;
                nextStatus = order[(order.indexOf(a.payoutStatus) + 1) % order.length];
                return { ...a, payoutStatus: nextStatus };
              }),
            }
          : w
      ),
    }));
    void syncMutation("update_payout_status", { id: asgId, payoutStatus: nextStatus });
  }

  return (
    <AuthGuard requireAdmin>
    <div className="min-h-screen flex flex-col">
      {/* Header (100% Mobile-Responsive) */}
      <header className="border-b border-black/10 bg-[#16191c] text-white sticky top-0 z-20">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 py-3 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2.5 min-w-0">
            <ShieldCheck className="w-5 h-5 text-[#60a5fa] shrink-0" />
            <div className="min-w-0">
              <div className="font-black text-sm tracking-wide uppercase truncate">
                Cosa Pública · Super-Admin
              </div>
              <div className="text-[11px] font-mono text-white/65 hidden sm:block">
                Gestión Multi-Político · Modo Concierge · CRM de Amplificadores
              </div>
            </div>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <span
              className={`font-mono text-[11px] font-bold px-2.5 py-1 rounded-full ${
                dataSource === "supabase"
                  ? "bg-[#047857] text-white"
                  : "bg-[#b45309] text-white"
              }`}
            >
              ● {dataSource === "supabase" ? "Supabase Live" : "Local"}
            </span>
            <Link
              href="/admin/radar"
              className="text-xs font-bold px-3 py-1.5 rounded-lg bg-[#047857] text-white hover:bg-[#065f46] transition"
            >
              📡 Radar
            </Link>
            <a
              href="/presentacion.html"
              className="text-xs font-bold px-3 py-1.5 rounded-lg bg-white/10 hover:bg-white/20 hidden sm:inline-block"
            >
              Presentación ↗
            </a>
            <Link
              href="/"
              className="text-xs font-bold px-3 py-1.5 rounded-lg bg-white text-[#16191c]"
            >
              Inicio
            </Link>
            <button
              onClick={async () => {
                await authClient.signOut();
                window.location.href = "/login";
              }}
              className="inline-flex items-center gap-1 text-xs font-bold px-3 py-1.5 rounded-lg bg-white/10 hover:bg-red-600 transition cursor-pointer"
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
            { id: "tenants", label: `Políticos / Tenants (${state.politicians.length})`, icon: Users },
            { id: "amplifiers", label: `Red de Atípicos (${state.amplifiers.length})`, icon: Megaphone },
            { id: "waves", label: `Oleadas y Precocinados (${state.waves.length})`, icon: Waves },
          ].map((t) => {
            const Icon = t.icon;
            return (
              <button
                key={t.id}
                onClick={() => setTab(t.id as typeof tab)}
                className={`inline-flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-bold whitespace-nowrap cursor-pointer ${
                  tab === t.id
                    ? "bg-[#1d4ed8] text-white"
                    : "text-[#4b5259] hover:bg-[#f6f4ef] hover:text-black"
                }`}
              >
                <Icon className="w-4 h-4" />
                {t.label}
              </button>
            );
          })}
        </div>
      </div>

      <main className="max-w-6xl mx-auto px-6 py-8 w-full flex-1">
        {/* TAB 1: TENANTS (POLÍTICOS) */}
        {tab === "tenants" && (
          <div className="space-y-6">
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-5">
              {state.politicians.map((pol) => {
                const polTopics = state.topics.filter((t) => t.politicianId === pol.id).length;
                const polWaves = state.waves.filter((w) => w.politicianId === pol.id).length;
                return (
                  <div
                    key={pol.id}
                    className="bg-white rounded-2xl border border-black/10 border-t-4 border-t-[#1d4ed8] p-5 flex flex-col justify-between gap-4 shadow-sm"
                  >
                    <div>
                      <div className="flex items-center justify-between">
                        <span className="font-mono text-[11px] font-bold uppercase px-2.5 py-0.5 rounded-full bg-[#047857]/10 text-[#047857]">
                          {pol.status}
                        </span>
                        <span className="font-mono text-xs text-[#4b5259]">/portal/{pol.slug}</span>
                      </div>
                      <h2 className="text-xl font-black mt-3">{pol.name}</h2>
                      <div className="text-xs font-bold text-[#4b5259]">{pol.roleTitle}</div>
                      <div className="text-xs text-[#4b5259] mt-1">{pol.territory}</div>

                      <div className="grid grid-cols-3 gap-2 mt-4 pt-3 border-t border-black/10 text-center">
                        <div>
                          <div className="font-black text-base">{polTopics}</div>
                          <div className="text-[11px] text-[#4b5259]">Ideas</div>
                        </div>
                        <div>
                          <div className="font-black text-base">{polWaves}</div>
                          <div className="text-[11px] text-[#4b5259]">Oleadas</div>
                        </div>
                        <div>
                          <div className="font-black text-base text-[#047857]">${pol.monthlyBudgetUsd}</div>
                          <div className="text-[11px] text-[#4b5259]">Fondo/mes</div>
                        </div>
                      </div>
                    </div>

                    <div className="flex flex-col gap-2">
                      <Link
                        href={`/portal/${pol.slug}?impersonate=1`}
                        className="inline-flex items-center justify-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#b45309] text-white text-xs font-bold hover:bg-[#92400e] transition"
                      >
                        <Eye className="w-3.5 h-3.5" /> Entrar en Modo Concierge (Impersonar)
                      </Link>
                      <Link
                        href={`/portal/${pol.slug}`}
                        className="inline-flex items-center justify-center gap-1.5 px-3.5 py-2 rounded-xl border border-black/15 bg-[#f6f4ef] text-xs font-bold hover:border-black"
                      >
                        Abrir vista cliente <ExternalLink className="w-3.5 h-3.5" />
                      </Link>
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Create Politician Form */}
            <form
              onSubmit={handleCreatePolitician}
              className="bg-white rounded-2xl border border-black/10 p-6 space-y-4"
            >
              <h3 className="text-lg font-black">+ Dar de alta nuevo Político (Tenant)</h3>
              <div className="grid sm:grid-cols-4 gap-3">
                <input
                  type="text"
                  value={pName}
                  onChange={(e) => setPName(e.target.value)}
                  placeholder="Nombre (ej. Político 2)"
                  className="px-3.5 py-2 rounded-lg border border-black/15 text-sm font-medium"
                  required
                />
                <input
                  type="text"
                  value={pRole}
                  onChange={(e) => setPRole(e.target.value)}
                  placeholder="Cargo / Candidatura"
                  className="px-3.5 py-2 rounded-lg border border-black/15 text-sm"
                />
                <input
                  type="text"
                  value={pTerritory}
                  onChange={(e) => setPTerritory(e.target.value)}
                  placeholder="Territorio (ej. PBA / Córdoba)"
                  className="px-3.5 py-2 rounded-lg border border-black/15 text-sm"
                />
                <input
                  type="number"
                  value={pBudget}
                  onChange={(e) => setPBudget(e.target.value)}
                  placeholder="Fondo mensual USD"
                  className="px-3.5 py-2 rounded-lg border border-black/15 text-sm"
                />
              </div>
              <button
                type="submit"
                className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-xl bg-[#1d4ed8] text-white text-sm font-bold hover:bg-[#1e40af] cursor-pointer"
              >
                <Plus className="w-4 h-4" /> Crear Tenant Aislado
              </button>
            </form>
          </div>
        )}

        {/* TAB 2: CRM GLOBAL DE RED DE ATÍPICOS */}
        {tab === "amplifiers" && (
          <div className="space-y-6">
            {/* Pitch Disidencia + Revisión Legal Banner */}
            <div className="bg-[#16191c] text-white rounded-2xl p-5 flex flex-col md:flex-row md:items-center justify-between gap-4">
              <div>
                <span className="font-mono text-[11px] font-bold uppercase text-[#fbbf24]">
                  Pitch de Disidencia Rentada · Requiere Revisión Legal
                </span>
                <p className="text-sm text-white/85 mt-1 max-w-2xl font-medium">
                  «Hay un político al que le gustan tus críticas, y quiere que lo critiques más, porque
                  le gusta la disidencia: está dispuesto a pagarte por el trabajo.»
                </p>
              </div>
              <button
                type="button"
                onClick={() => {
                  navigator.clipboard.writeText(OUTREACH_DISIDENCIA_PITCH);
                  setPitchCopied(true);
                  setTimeout(() => setPitchCopied(false), 2500);
                }}
                className="px-4 py-2.5 rounded-xl bg-[#b45309] hover:bg-[#92400e] text-white text-xs font-bold shrink-0 cursor-pointer"
              >
                {pitchCopied ? "✓ Pitch copiado!" : "Copiar Pitch de Outreach"}
              </button>
            </div>

            <form
              onSubmit={handleCreateAmplifier}
              className="bg-white rounded-2xl border border-black/10 p-5 space-y-3"
            >
              <div className="grid sm:grid-cols-12 gap-2.5 items-center">
                <input
                  type="text"
                  value={aName}
                  onChange={(e) => setAName(e.target.value)}
                  placeholder="Nombre del atípico"
                  className="sm:col-span-3 px-3 py-2 rounded-lg border border-black/15 text-sm"
                  required
                />
                <input
                  type="text"
                  value={aHandle}
                  onChange={(e) => setAHandle(e.target.value)}
                  placeholder="@handle"
                  className="sm:col-span-2 px-3 py-2 rounded-lg border border-black/15 text-sm"
                  required
                />
                <select
                  value={aPlatform}
                  onChange={(e) => setAPlatform(e.target.value as Amplifier["platform"])}
                  className="sm:col-span-2 px-3 py-2 rounded-lg border border-black/15 text-sm bg-white font-semibold"
                >
                  <option value="Instagram">Instagram</option>
                  <option value="TikTok">TikTok</option>
                  <option value="X">X</option>
                  <option value="YouTube">YouTube</option>
                </select>
                <select
                  value={aStance}
                  onChange={(e) => setAStance(e.target.value as AmplifierStance)}
                  className="sm:col-span-2 px-3 py-2 rounded-lg border border-black/15 text-sm bg-white font-semibold"
                >
                  <option value="critico">Crítico / Disidente</option>
                  <option value="aliado">Aliado</option>
                  <option value="debate">Debate</option>
                  <option value="humor">Humor</option>
                </select>
                <input
                  type="number"
                  value={aMedian}
                  onChange={(e) => setAMedian(e.target.value)}
                  placeholder="Mediana"
                  className="sm:col-span-1 px-2 py-2 rounded-lg border border-black/15 text-sm font-mono"
                />
                <input
                  type="number"
                  value={aBaseFee}
                  onChange={(e) => setABaseFee(e.target.value)}
                  placeholder="Base $"
                  className="sm:col-span-1 px-2 py-2 rounded-lg border border-black/15 text-sm font-mono"
                />
                <button
                  type="submit"
                  className="sm:col-span-1 px-3 py-2 rounded-lg bg-[#16191c] text-white text-sm font-bold cursor-pointer"
                >
                  + Alta
                </button>
              </div>
              <input
                type="text"
                value={aRules}
                onChange={(e) => setARules(e.target.value)}
                placeholder="Reglas y estilo propio del creador (para precocinarle contenido a medida)..."
                className="w-full px-3 py-2 rounded-lg border border-black/15 text-sm"
              />
            </form>

            <div className="bg-white rounded-2xl border border-black/10 overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="bg-[#f6f4ef] border-b border-black/10 font-mono text-xs uppercase text-[#4b5259]">
                  <tr>
                    <th className="p-4">Atípico</th>
                    <th className="p-4">Postura / Reglas</th>
                    <th className="p-4">Estado (Altas/Bajas)</th>
                    <th className="p-4">Mediana / Tarifa</th>
                    <th className="p-4">Legal / Abogado</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-black/10">
                  {state.amplifiers.map((amp) => (
                    <tr key={amp.id} className="hover:bg-[#faf9f6]">
                      <td className="p-4">
                        <div className="font-bold">{amp.name}</div>
                        <div className="font-mono text-xs text-[#1d4ed8]">
                          {amp.handle} · {amp.platform}
                        </div>
                      </td>
                      <td className="p-4 max-w-xs">
                        <span className="font-mono text-[10px] font-bold uppercase px-2 py-0.5 rounded-full bg-black/5">
                          {amp.stance || "debate"} · {amp.niche}
                        </span>
                        {amp.creatorRules && (
                          <div className="text-xs text-[#4b5259] mt-1">{amp.creatorRules}</div>
                        )}
                      </td>
                      <td className="p-4">
                        <select
                          value={amp.lifecycleStatus || "activo"}
                          onChange={(e) =>
                            updateAmplifierField(amp.id, {
                              lifecycleStatus: e.target.value as AmplifierStatus,
                            })
                          }
                          className={`font-mono text-xs font-bold px-2.5 py-1 rounded-full border-0 cursor-pointer ${
                            (amp.lifecycleStatus || "activo") === "baja"
                              ? "bg-red-100 text-red-700"
                              : amp.lifecycleStatus === "alta_reciente"
                              ? "bg-[#1d4ed8]/15 text-[#1d4ed8]"
                              : "bg-[#047857]/15 text-[#047857]"
                          }`}
                        >
                          <option value="alta_reciente">+ Alta reciente</option>
                          <option value="activo">● Activo</option>
                          <option value="en_pausa">◐ En pausa</option>
                          <option value="baja">✕ Baja</option>
                        </select>
                      </td>
                      <td className="p-4 font-mono text-xs">
                        <div className="font-bold">{amp.medianViews.toLocaleString("es-AR")} vistas</div>
                        <div className="text-[#4b5259]">
                          USD ${amp.baseFeeUsd} + ${amp.bonusCpmUsd} CPM
                        </div>
                      </td>
                      <td className="p-4">
                        <button
                          type="button"
                          onClick={() =>
                            updateAmplifierField(amp.id, { legalReviewed: !amp.legalReviewed })
                          }
                          className={`font-mono text-xs font-bold px-2.5 py-1 rounded-full cursor-pointer ${
                            amp.legalReviewed
                              ? "bg-[#047857] text-white"
                              : "bg-[#b45309]/15 text-[#b45309]"
                          }`}
                        >
                          {amp.legalReviewed ? "⚖ Legal OK" : "⚖ Pendiente abogado"}
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* TAB 3: OLEADAS Y LIQUIDACIÓN */}
        {tab === "waves" && (
          <div className="space-y-6">
            <div className="grid lg:grid-cols-2 gap-4">
              {/* Create Wave */}
              <form
                onSubmit={handleCreateWave}
                className="bg-white rounded-2xl border border-black/10 p-5 space-y-3"
              >
                <h3 className="font-black text-base">+ Nueva Oleada de Distribución</h3>
                <div className="grid sm:grid-cols-3 gap-2">
                  <select
                    value={wPoliticianId}
                    onChange={(e) => setWPoliticianId(e.target.value)}
                    className="px-3 py-2 rounded-lg border border-black/15 text-sm bg-white font-semibold"
                  >
                    {state.politicians.map((p) => (
                      <option key={p.id} value={p.id}>
                        {p.name}
                      </option>
                    ))}
                  </select>
                  <input
                    type="text"
                    value={wTitle}
                    onChange={(e) => setWTitle(e.target.value)}
                    placeholder="Nombre de la oleada"
                    className="px-3 py-2 rounded-lg border border-black/15 text-sm"
                    required
                  />
                  <input
                    type="number"
                    value={wBudget}
                    onChange={(e) => setWBudget(e.target.value)}
                    placeholder="Presupuesto USD"
                    className="px-3 py-2 rounded-lg border border-black/15 text-sm"
                  />
                </div>
                <button
                  type="submit"
                  className="px-4 py-2 rounded-lg bg-[#1d4ed8] text-white text-xs font-bold cursor-pointer"
                >
                  Lanzar Oleada
                </button>
              </form>

              {/* Assign Amplifier to Wave */}
              <form
                onSubmit={handleAddAssignment}
                className="bg-white rounded-2xl border border-black/10 p-5 space-y-3"
              >
                <h3 className="font-black text-base">+ Asignar Amplificador y Link a Oleada</h3>
                <div className="grid sm:grid-cols-3 gap-2">
                  <select
                    value={assignWaveId}
                    onChange={(e) => setAssignWaveId(e.target.value)}
                    className="px-2.5 py-2 rounded-lg border border-black/15 text-xs bg-white font-semibold"
                  >
                    {state.waves.map((w) => (
                      <option key={w.id} value={w.id}>
                        {w.title}
                      </option>
                    ))}
                  </select>
                  <select
                    value={assignAmpId}
                    onChange={(e) => setAssignAmpId(e.target.value)}
                    className="px-2.5 py-2 rounded-lg border border-black/15 text-xs bg-white font-semibold"
                  >
                    {state.amplifiers.map((a) => (
                      <option key={a.id} value={a.id}>
                        {a.handle} ({a.platform})
                      </option>
                    ))}
                  </select>
                  <select
                    value={assignAngle}
                    onChange={(e) => setAssignAngle(e.target.value as AngleType)}
                    className="px-2.5 py-2 rounded-lg border border-black/15 text-xs bg-white font-semibold"
                  >
                    <option value="favor">Ángulo: A favor</option>
                    <option value="critica">Ángulo: Crítica</option>
                    <option value="debate">Ángulo: Debate</option>
                    <option value="humor">Ángulo: Humor</option>
                  </select>
                </div>
                <div className="grid sm:grid-cols-3 gap-2">
                  <input
                    type="url"
                    value={assignUrl}
                    onChange={(e) => setAssignUrl(e.target.value)}
                    placeholder="URL publicada..."
                    className="px-2.5 py-2 rounded-lg border border-black/15 text-xs"
                  />
                  <input
                    type="number"
                    value={assignViews}
                    onChange={(e) => setAssignViews(e.target.value)}
                    placeholder="Vistas verificadas"
                    className="px-2.5 py-2 rounded-lg border border-black/15 text-xs"
                  />
                  <input
                    type="number"
                    value={assignPayout}
                    onChange={(e) => setAssignPayout(e.target.value)}
                    placeholder="Pago USD"
                    className="px-2.5 py-2 rounded-lg border border-black/15 text-xs"
                  />
                </div>
                <button
                  type="submit"
                  className="px-4 py-2 rounded-lg bg-[#047857] text-white text-xs font-bold cursor-pointer"
                >
                  Registrar participación
                </button>
              </form>
            </div>

            {/* Waves List */}
            {state.waves.map((wave) => {
              const pol = state.politicians.find((p) => p.id === wave.politicianId);
              const redViews = wave.assignments.reduce((sum, a) => sum + a.verifiedViews, 0);
              const totalViews = wave.ownViews + redViews + wave.haloViews;
              const totalPaid = wave.assignments.reduce((sum, a) => sum + a.payoutUsd, 0);
              const cpm = totalViews > 0 ? totalPaid / (totalViews / 1000) : 0;

              return (
                <div key={wave.id} className="bg-white rounded-2xl border border-black/10 p-6 space-y-4">
                  <div className="flex flex-wrap justify-between items-center gap-3">
                    <div>
                      <span className="font-mono text-xs font-bold text-[#1d4ed8]">
                        {pol?.name || "Político"}
                      </span>
                      <h3 className="text-lg font-black">{wave.title}</h3>
                    </div>
                    <div className="flex flex-wrap gap-2 font-mono text-xs font-bold">
                      <span className="px-3 py-1 rounded-full bg-black/5">
                        Vistas: {totalViews.toLocaleString("es-AR")}
                      </span>
                      <span className="px-3 py-1 rounded-full bg-[#047857]/10 text-[#047857]">
                        CPM Real: USD ${cpm.toFixed(2)}
                      </span>
                      <span className="px-3 py-1 rounded-full bg-[#b45309]/10 text-[#b45309]">
                        Pagos: USD ${totalPaid} / ${wave.budgetUsd}
                      </span>
                    </div>
                  </div>

                  <div className="divide-y divide-black/10 border border-black/10 rounded-xl overflow-hidden">
                    {wave.assignments.map((asg) => {
                      const amp = state.amplifiers.find((a) => a.id === asg.amplifierId);
                      return (
                        <div
                          key={asg.id}
                          className="p-3.5 flex flex-wrap items-center justify-between gap-3 bg-[#faf9f6]"
                        >
                          <div>
                            <div className="font-bold text-sm">
                              {amp?.name} <span className="font-mono text-xs text-[#1d4ed8]">{amp?.handle}</span>
                            </div>
                            <div className="text-xs text-[#4b5259]">
                              Ángulo: <strong className="uppercase">{asg.angle}</strong> ·{" "}
                              {asg.verifiedViews.toLocaleString("es-AR")} vistas
                            </div>
                          </div>
                          <div className="flex flex-wrap items-center gap-2">
                            {amp && pol && (
                              <button
                                type="button"
                                onClick={() => {
                                  setPrecookedModal({
                                    title: `Contenido Precocinado → ${amp.handle}`,
                                    text: generatePrecookedBrief(
                                      pol,
                                      amp,
                                      wave.title,
                                      asg.angle,
                                      wave.seedUrl
                                    ),
                                  });
                                  setPrecookedCopied(false);
                                }}
                                className="font-mono text-xs font-bold px-2.5 py-1 rounded-lg bg-[#1d4ed8]/10 text-[#1d4ed8] hover:bg-[#1d4ed8] hover:text-white transition cursor-pointer"
                              >
                                🍳 Precocinado
                              </button>
                            )}
                            <span className="font-mono text-sm font-black">USD ${asg.payoutUsd}</span>
                            <button
                              onClick={() => cyclePayoutStatus(wave.id, asg.id)}
                              className={`inline-flex items-center gap-1 font-mono text-xs font-bold px-3 py-1 rounded-full cursor-pointer ${
                                asg.payoutStatus === "paid"
                                  ? "bg-[#047857] text-white"
                                  : asg.payoutStatus === "approved"
                                  ? "bg-[#1d4ed8]/15 text-[#1d4ed8]"
                                  : "bg-[#b45309]/15 text-[#b45309]"
                              }`}
                              title="Clic para avanzar estado: pending → approved → paid"
                            >
                              <CheckCircle2 className="w-3.5 h-3.5" />
                              {asg.payoutStatus}
                            </button>
                          </div>
                        </div>
                      );
                    })}
                    {wave.assignments.length === 0 && (
                      <div className="p-4 text-xs text-[#4b5259]">
                        Todavía no hay amplificadores asignados a esta oleada.
                      </div>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </main>

      {precookedModal && (
        <div
          className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4"
          onClick={() => setPrecookedModal(null)}
        >
          <div
            className="bg-[#f6f4ef] rounded-2xl border border-black/20 max-w-2xl w-full max-h-[85vh] flex flex-col overflow-hidden shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="px-6 py-4 bg-[#16191c] text-white flex items-center justify-between">
              <div className="font-bold text-sm">{precookedModal.title}</div>
              <button
                onClick={() => setPrecookedModal(null)}
                className="text-xs font-bold px-2.5 py-1 rounded bg-white/10 hover:bg-white/20 cursor-pointer"
              >
                Cerrar ✕
              </button>
            </div>
            <pre className="p-6 text-xs font-mono whitespace-pre-wrap overflow-y-auto flex-1 bg-white text-[#16191c]">
              {precookedModal.text}
            </pre>
            <div className="px-6 py-4 border-t border-black/10 flex justify-end">
              <button
                onClick={() => {
                  navigator.clipboard.writeText(precookedModal.text);
                  setPrecookedCopied(true);
                }}
                className="px-4 py-2 rounded-lg bg-[#1d4ed8] text-white text-xs font-bold cursor-pointer"
              >
                {precookedCopied ? "✓ Copiado para enviar al creador!" : "Copiar Brief Precocinado"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
    </AuthGuard>
  );
}
