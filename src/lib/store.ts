export type GoalType = "alcance" | "profundidad";
export type TopicType = "evergreen" | "coyuntura";
export type TopicStatus = "backlog" | "in_production" | "published" | "distributing";
export type AngleType = "favor" | "critica" | "debate" | "humor";

export interface PoliticianTenant {
  id: string;
  slug: string;
  name: string;
  roleTitle: string;
  territory: string;
  icpSummary: string;
  toneGuide: string;
  monthlyBudgetUsd: number;
  cpmTargetUsd: number;
  status: "pilot" | "active" | "paused";
}

export interface Collaborator {
  id: string;
  politicianId: string;
  name: string;
  email: string;
  role: "owner" | "editor" | "viewer";
  inviteStatus: "active" | "invited";
}

export interface StrategicAsset {
  id: string;
  politicianId: string;
  title: string;
  assetType: "presentation" | "video" | "dossier";
  url: string;
  summary: string;
}

export interface TopicItem {
  id: string;
  politicianId: string;
  title: string;
  pillar: string;
  goal: GoalType;
  topicType: TopicType;
  priorityOrder: number;
  status: TopicStatus;
  notes: string;
  assetId?: string;
  createdBy: "politico" | "felix" | "concierge" | "excel";
}

export type AmplifierStatus = "activo" | "alta_reciente" | "en_pausa" | "baja";
export type AmplifierStance = "critico" | "aliado" | "debate" | "humor";

export interface Amplifier {
  id: string;
  name: string;
  handle: string;
  platform: "Instagram" | "TikTok" | "X" | "YouTube";
  niche: string;
  medianViews: number;
  baseFeeUsd: number;
  bonusCpmUsd: number;
  hitRatePct: number;
  active: boolean;
  lifecycleStatus?: AmplifierStatus;
  stance?: AmplifierStance;
  creatorRules?: string;
  continuityWeeks?: number;
  legalReviewed?: boolean;
}

export interface WaveAssignment {
  id: string;
  amplifierId: string;
  angle: AngleType;
  publishedUrl: string;
  verifiedViews: number;
  payoutUsd: number;
  payoutStatus: "pending" | "approved" | "paid";
  antiFraudOk: boolean;
}

export interface DistributionWave {
  id: string;
  politicianId: string;
  topicId?: string;
  title: string;
  seedUrl: string;
  budgetUsd: number;
  ownViews: number;
  haloViews: number;
  status: "draft" | "active" | "closed";
  assignments: WaveAssignment[];
}

export interface AppState {
  politicians: PoliticianTenant[];
  collaborators: Collaborator[];
  assets: StrategicAsset[];
  topics: TopicItem[];
  amplifiers: Amplifier[];
  waves: DistributionWave[];
}

export const INITIAL_STATE: AppState = {
  politicians: [
    {
      id: "pol-horacio",
      slug: "horacio",
      name: "Horacio",
      roleTitle: "Referente Ciudad de Buenos Aires",
      territory: "CABA · Argentina",
      icpSummary: "Vecinos urbanos, PyMEs, jóvenes profesionales y votantes independientes de CABA + AMBA.",
      toneGuide: "Directo, basado en datos concretos y soluciones urbanas tangibles. Cero discurso de barricada.",
      monthlyBudgetUsd: 1000,
      cpmTargetUsd: 2.5,
      status: "pilot",
    },
  ],
  collaborators: [
    {
      id: "col-1",
      politicianId: "pol-horacio",
      name: "Equipo de Prensa (Político 1)",
      email: "prensa@equipo-ejemplo.ar",
      role: "editor",
      inviteStatus: "active",
    },
  ],
  assets: [
    {
      id: "asset-oxigeno-pres",
      politicianId: "pol-horacio",
      title: "Oxígeno, Buenos Aires! — Presentación Interactiva",
      assetType: "presentation",
      url: "https://superplantechnologies.github.io/oxigeno-buenos-aires/presentacion.html",
      summary: "200 baldíos y lotes bajos (0–3p), 0 APH tocados, 7 pasajes + 3 esquinas + 10 calles-plaza, -3,5 °C, +22–35% plusvalía sin gasto fiscal.",
    },
    {
      id: "asset-oxigeno-vid",
      politicianId: "pol-horacio",
      title: "Video Semilla #1 — Oxígeno, Buenos Aires! (Félix)",
      assetType: "video",
      url: "/assets/video/oxigeno-felix.mp4",
      summary: "Motion graphics 58s con avatar pixel-art, sliders antes/después (Paraguay y Maipú, Suipacha 574) y grilla de 200 lotes.",
    },
  ],
  topics: [
    {
      id: "top-1",
      politicianId: "pol-horacio",
      title: "Oxígeno, Buenos Aires! — Del Microcentro al Biocentro",
      pillar: "Urbanismo",
      goal: "profundidad",
      topicType: "evergreen",
      priorityOrder: 1,
      status: "distributing",
      notes: "200 baldíos/lotes bajos, 0 APH, sin gasto fiscal. Usar sliders de Paraguay y Maipú y Suipacha 574.",
      assetId: "asset-oxigeno-pres",
      createdBy: "concierge",
    },
    {
      id: "top-2",
      politicianId: "pol-horacio",
      title: "Reconversión de oficinas vacías en vivienda sin subsidios",
      pillar: "Economía Urbana",
      goal: "alcance",
      topicType: "evergreen",
      priorityOrder: 2,
      status: "in_production",
      notes: "Contraste rápido: por qué hoy fracasa reciclar oficinas sin sol ni verde, y cómo se destraba.",
      assetId: "asset-oxigeno-pres",
      createdBy: "excel",
    },
    {
      id: "top-3",
      politicianId: "pol-horacio",
      title: "Corredores escolares seguros con monitoreo inteligente",
      pillar: "Seguridad",
      goal: "profundidad",
      topicType: "evergreen",
      priorityOrder: 3,
      status: "backlog",
      notes: "Mostrar mapa real de escuelas y tiempos de respuesta.",
      createdBy: "excel",
    },
    {
      id: "top-4",
      politicianId: "pol-horacio",
      title: "Habilitaciones PyME y comercios en 48 horas",
      pillar: "Producción",
      goal: "profundidad",
      topicType: "evergreen",
      priorityOrder: 4,
      status: "backlog",
      notes: "Comparativa burocracia actual vs. trámite digital en 1 paso.",
      createdBy: "excel",
    },
  ],
  amplifiers: [
    {
      id: "amp-1",
      name: "ArquiUrbano BA",
      handle: "@arquiurbano.ba",
      platform: "Instagram",
      niche: "Arquitectura y Ciudad",
      medianViews: 42000,
      baseFeeUsd: 40,
      bonusCpmUsd: 1.5,
      hitRatePct: 35,
      active: true,
    },
    {
      id: "amp-2",
      name: "Opinión Porteña",
      handle: "@opinionportena",
      platform: "TikTok",
      niche: "Actualidad y Debate",
      medianViews: 65000,
      baseFeeUsd: 35,
      bonusCpmUsd: 1.5,
      hitRatePct: 28,
      active: true,
    },
    {
      id: "amp-3",
      name: "Datos y Ciudad",
      handle: "@datosyciudad",
      platform: "X",
      niche: "Economía / Real Estate",
      medianViews: 28000,
      baseFeeUsd: 25,
      bonusCpmUsd: 1.2,
      hitRatePct: 22,
      active: true,
    },
    {
      id: "amp-4",
      name: "Crítico del Centro",
      handle: "@criticodelcentro",
      platform: "TikTok",
      niche: "Humor / Crítica Urbana",
      medianViews: 55000,
      baseFeeUsd: 30,
      bonusCpmUsd: 1.5,
      hitRatePct: 30,
      active: true,
    },
  ],
  waves: [
    {
      id: "wave-1",
      politicianId: "pol-horacio",
      topicId: "top-1",
      title: "Oleada #1 · Oxígeno, Buenos Aires!",
      seedUrl: "/assets/video/oxigeno-felix.mp4",
      budgetUsd: 250,
      ownViews: 48000,
      haloViews: 36000,
      status: "active",
      assignments: [
        {
          id: "asg-1",
          amplifierId: "amp-1",
          angle: "favor",
          publishedUrl: "https://instagram.com/reel/demo-arquiurbano",
          verifiedViews: 54000,
          payoutUsd: 80,
          payoutStatus: "approved",
          antiFraudOk: true,
        },
        {
          id: "asg-2",
          amplifierId: "amp-4",
          angle: "critica",
          publishedUrl: "https://tiktok.com/@criticodelcentro/video/demo-2",
          verifiedViews: 72000,
          payoutUsd: 95,
          payoutStatus: "pending",
          antiFraudOk: true,
        },
        {
          id: "asg-3",
          amplifierId: "amp-2",
          angle: "debate",
          publishedUrl: "https://tiktok.com/@opinionportena/video/demo-3",
          verifiedViews: 39000,
          payoutUsd: 65,
          payoutStatus: "pending",
          antiFraudOk: true,
        },
      ],
    },
  ],
};

const STORAGE_KEY = "cosapublica_os_state_v1";

export function loadState(): AppState {
  if (typeof window === "undefined") return INITIAL_STATE;
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return INITIAL_STATE;
    const parsed = JSON.parse(raw) as Partial<AppState>;
    return {
      politicians: parsed.politicians?.length ? parsed.politicians : INITIAL_STATE.politicians,
      collaborators: parsed.collaborators ?? INITIAL_STATE.collaborators,
      assets: parsed.assets ?? INITIAL_STATE.assets,
      topics: parsed.topics ?? INITIAL_STATE.topics,
      amplifiers: parsed.amplifiers ?? INITIAL_STATE.amplifiers,
      waves: parsed.waves ?? INITIAL_STATE.waves,
    };
  } catch {
    return INITIAL_STATE;
  }
}

export function saveState(state: AppState): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // ignore storage quota errors
  }
}

export async function fetchLiveState(): Promise<{ state: AppState; source: "supabase" | "local" }> {
  try {
    const res = await fetch("/api/state", { cache: "no-store" });
    if (res.ok) {
      const data = (await res.json()) as { ok: boolean; source: string; state: AppState | null };
      if (data.ok && data.source === "supabase" && data.state && data.state.politicians.length > 0) {
        return { state: data.state, source: "supabase" };
      }
    }
  } catch {
    // fallback to local
  }
  return { state: loadState(), source: "local" };
}

export async function syncMutation(action: string, payload: Record<string, unknown>): Promise<void> {
  try {
    await fetch("/api/state", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ action, payload }),
    });
  } catch {
    // fallback already saved in localStorage
  }
}

export function generateClaudeBrief(
  politician: PoliticianTenant,
  topic: TopicItem,
  asset?: StrategicAsset
): string {
  return `# BRIEF DE VIDEO SEMILLA — COSA PÚBLICA OS

## 1. Político (Tenant)
- **Nombre:** ${politician.name} (${politician.roleTitle})
- **Territorio:** ${politician.territory}
- **Audiencia (ICP):** ${politician.icpSummary}
- **Tono y Reglas:** ${politician.toneGuide}

## 2. Tema Seleccionado (Prioridad #${topic.priorityOrder})
- **Título:** ${topic.title}
- **Eje Narrativo:** ${topic.pillar}
- **Tipo:** ${topic.topicType === "coyuntura" ? "🔥 COYUNTURA URGENTE (Salida en 24 hs)" : "Idea de Plataforma (Evergreen)"}
- **Objetivo Científico:** ${topic.goal === "alcance" ? "ALCANCE (Reach) — Optimizar para vistas masivas, debate y compartidos" : "PROFUNDIDAD (Depth) — Optimizar para retención, autoridad técnica y guardados"}
- **Notas / Datos clave:** ${topic.notes || "Sin notas adicionales."}
${asset ? `\n## 3. Activo Visual / Dossier Vinculado\n- **Recurso:** ${asset.title}\n- **Link:** ${asset.url}\n- **Resumen de datos:** ${asset.summary}` : ""}

## 4. Línea Editorial de Marca (Obligatoria)
- **Identidad:** Estilo «Video Explosivo» (motion graphics ágil, sliders antes/después, datos reales en pantalla, avatar/visual pop).
- **Tono:** **Propositivo mezclado con disruptivo** — hechos verificables y soluciones concretas (cero humo), presentados con un corte visual que rompe el molde político tradicional.

## 5. Entregable Solicitado a Claude (para Félix)
1. **3 variantes de Hook (00:00–00:03):** Cero saludo ("Hola cómo andás"). Arrancar con tensión visual o contraste fuerte.
2. **Guión completo de 55 segundos** (estilo video explosivo propositivo + disruptivo para TikTok/Reels/Shorts).
3. **Cierre disparador de debate (últimos 3 segundos):** 1 pregunta abierta para multiplicar comentarios.
4. **Pack de 3 ángulos para la Red de Atípicos:**
   - Ángulo A Favor (técnico / respaldo)
   - Ángulo Crítico / Disidente (cuestionamiento inteligente que encienda el debate)
   - Ángulo Humor / Cotidiano (traducción para público no político)
`;
}

export const OUTREACH_DISIDENCIA_PITCH = `Hola! Seguimos tus videos y nos encanta cómo pensás y criticás. Hay un político al que le gustan tus críticas y quiere que lo critiques más, porque valora la disidencia y el debate real: está dispuesto a pagarte por tu trabajo (con contrato transparente y total libertad editorial). Además te pasamos material visual y datos abiertos precocinados en tu propio formato para que te sea súper fácil armar la pieza. ¿Te interesa que te pasemos los detalles?`;

export function generatePisoPack(
  politician: PoliticianTenant,
  topic: TopicItem,
  asset?: StrategicAsset
): string {
  return `# PACK DE PISO Y PRODUCTORES — ${politician.name.toUpperCase()}

## Tema: ${topic.title}
- **Eje:** ${topic.pillar} · **Objetivo:** ${topic.goal === "alcance" ? "Alcance / Debate" : "Profundidad / Propuesta"}
- **Principio:** Hechos, no palabras (propositivo + disruptivo).

## 1. Tesis en 30 segundos (para abrir en el piso)
${topic.notes || "Presentar el diagnóstico concreto, la solución técnica verificable y el impacto real en el vecino sin gasto innecesario."}

## 2. Herramienta y Material Visual para Pantalla en Vivo
${asset ? `- **Activo interactivo:** ${asset.title}\n- **Link listo para pantalla / producción:** ${asset.url}\n- **Datos duros verificados:** ${asset.summary}` : "- Vincular presentación interactiva desde la Biblioteca de Activos."}

## 3. Guía rápida para Productores y Periodistas
- **Por qué importa hoy:** Convierte un problema cotidiano visible en una solución medible con mapa/herramienta abierta.
- **Librería abierta (cualquiera puede auditarlo o criticarlo):** https://cosapublica.vercel.app/plataforma/${politician.slug}
- **Preguntas sugeridas para el piso:**
  1. ¿Cómo se financia sin aumentar el gasto fiscal?
  2. ¿Qué pasa si alguien critica la propuesta? (Invitar a usar la librería abierta y debatir con datos).
  3. ¿Cuál es la primera etapa concreta que vería el vecino?
`;
}

export function generatePrecookedBrief(
  politician: PoliticianTenant,
  amplifier: Amplifier,
  waveTitle: string,
  angle: AngleType,
  seedUrl?: string
): string {
  const angleGuide: Record<AngleType, string> = {
    critica: "CRÍTICA / DISIDENCIA: Cuestioná el punto más polémico con tu estilo habitual. Tenés libertad total — lo valioso es abrir debate real.",
    favor: "RESPALDO / PROPOSITIVO: Destacá el dato técnico o el antes/después más fuerte y explicalo en tu lenguaje.",
    debate: "DEBATE ABIERTO: Planteá los dos lados («¿genialidad o humo?») y pedile a tu audiencia que vote en comentarios.",
    humor: "HUMOR / IRONÍA: Traducí la propuesta a una situación cotidiana porteña con remate rápido.",
  };

  return `# CONTENIDO PRECOCINADO PARA ${amplifier.name.toUpperCase()} (${amplifier.handle})

## 1. Reglas y Estilo del Creador (respetar 100%)
- **Plataforma:** ${amplifier.platform} · **Nicho:** ${amplifier.niche}
- **Reglas propias:** ${amplifier.creatorRules || "Video vertical ágil de 35–55s, ritmo directo a cámara o pantalla dividida, subtítulos grandes y cierre con pregunta."}

## 2. Campaña / Oleada: ${waveTitle}
- **Político:** ${politician.name} (${politician.territory})
- **Ángulo sugerido:** ${angleGuide[angle]}
- **Video semilla / Material abierto:** ${seedUrl || `https://cosapublica.vercel.app/plataforma/${politician.slug}`}
- **Librería abierta (datos y placas editables con IA):** https://cosapublica.vercel.app/plataforma/${politician.slug}

## 3. Estructura Precocinada (lista para grabar en 10 min)
1. **Segundo 0–3 (Hook en tu estilo):** Reaccioná directo sobre el primer plano del video semilla o el mapa antes/después.
2. **Segundo 4–30 (Tu lectura):** Bajá 1 o 2 datos concretos (a favor, en contra o irónicos según tu postura).
3. **Segundo 31–45 (Disparador):** Cerrá preguntando a tu comunidad qué opina para encender los comentarios.
`;
}
