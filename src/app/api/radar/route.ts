import { NextRequest, NextResponse } from "next/server";
import { Pool } from "pg";

let radarPool: Pool | null = null;
let radarTablesReady = false;

function getPool(): Pool | null {
  const url = process.env.DATABASE_URL;
  if (!url) return null;
  if (!radarPool) {
    radarPool = new Pool({
      connectionString: url,
      ssl: url.includes("supabase") || url.includes("neon") ? { rejectUnauthorized: false } : undefined,
    });
  }
  return radarPool;
}

async function ensureRadarTables(pool: Pool) {
  if (radarTablesReady) return;
  await pool.query(`
    CREATE TABLE IF NOT EXISTS watchlist_accounts (
      id TEXT PRIMARY KEY,
      name TEXT NOT NULL,
      handle TEXT NOT NULL,
      platform TEXT NOT NULL DEFAULT 'Instagram',
      niche TEXT NOT NULL DEFAULT 'Urbanismo / Arquitectura',
      language TEXT NOT NULL DEFAULT 'EN',
      watch_type TEXT NOT NULL DEFAULT 'cross_niche',
      followers INTEGER NOT NULL DEFAULT 25000,
      median_views INTEGER NOT NULL DEFAULT 15000,
      created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    );

    CREATE TABLE IF NOT EXISTS outlier_videos (
      id TEXT PRIMARY KEY,
      account_id TEXT REFERENCES watchlist_accounts(id) ON DELETE SET NULL,
      account_handle TEXT NOT NULL,
      platform TEXT NOT NULL DEFAULT 'Instagram',
      language TEXT NOT NULL DEFAULT 'EN',
      title TEXT NOT NULL,
      url TEXT NOT NULL DEFAULT '',
      views INTEGER NOT NULL DEFAULT 0,
      median_views INTEGER NOT NULL DEFAULT 15000,
      outlier_score NUMERIC(8,2) NOT NULL DEFAULT 1.00,
      freshness TEXT NOT NULL DEFAULT 'ventana_abierta',
      fit_score INTEGER NOT NULL DEFAULT 8,
      hook_analysis TEXT NOT NULL DEFAULT '',
      structure_notes TEXT NOT NULL DEFAULT '',
      adaptation_idea TEXT NOT NULL DEFAULT '',
      created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    );
  `);

  // Seed initial multi-language cross-niche watchlist + 2 sample outliers if empty
  const { rows } = await pool.query<{ count: string }>("SELECT COUNT(*)::text AS count FROM watchlist_accounts");
  if (Number(rows[0]?.count ?? 0) === 0) {
    await pool.query(`
      INSERT INTO watchlist_accounts (id, name, handle, platform, niche, language, watch_type, followers, median_views)
      VALUES
        ('wl-1', 'Urbanist Visuals', '@urbanistvisuals', 'Instagram', 'Urbanismo / Antes y Después', 'EN', 'cross_niche', 38000, 18000),
        ('wl-2', 'Tech $1 vs $1M', '@techcontrasts', 'TikTok', 'Tech / Contrastes Visuales', 'EN', 'cross_niche', 22000, 14000),
        ('wl-3', 'Arquitetura Viva BR', '@arquiteturavivabr', 'Instagram', 'Ciudades y Arquitectura', 'PT', 'cross_niche', 41000, 21000),
        ('wl-4', 'Debate Porteño', '@debateporteno', 'TikTok', 'Actualidad CABA', 'ES', 'direct_niche', 19000, 11000)
      ON CONFLICT (id) DO NOTHING;

      INSERT INTO outlier_videos (id, account_id, account_handle, platform, language, title, url, views, median_views, outlier_score, freshness, fit_score, hook_analysis, structure_notes, adaptation_idea)
      VALUES
        (
          'out-1', 'wl-1', '@urbanistvisuals', 'Instagram', 'EN',
          'Why this 1 empty lot is killing 4 city blocks (Before/After 3D)',
          'https://instagram.com/reel/example-urban-lot',
          320000, 18000, 17.78, 'ventana_abierta', 10,
          'Arranca en el segundo 0 con un zoom satelital rojo sobre un baldío real + texto grande de tensión.',
          '0-3s problema satelital → 3-15s datos de calor/valor → 15-40s slider antes/después → 40-50s pregunta polémica.',
          'Adaptar directo a 1 esquina real del Microcentro (Suipacha 330) con el avatar de Horacio y los datos de Oxígeno.'
        ),
        (
          'out-2', 'wl-2', '@techcontrasts', 'TikTok', 'EN',
          '$0 Fiscal Cost vs $50M Waste: How cities actually fix downtowns',
          'https://tiktok.com/@techcontrasts/video/example-contrast',
          215000, 14000, 15.36, 'ventana_abierta', 9,
          'Formato contraste extremo en pantalla dividida (Izquierda gasto estatal / Derecha solución sin gasto fiscal).',
          'Ritmo rápido con contadores numéricos animados y sello de verificación en pantalla.',
          'Usar para explicar «Sin gasto fiscal: TCC y lotes ociosos» en 45 segundos para público joven y PyMEs.'
        )
      ON CONFLICT (id) DO NOTHING;
    `);
  }

  radarTablesReady = true;
}

export async function GET() {
  const pool = getPool();
  if (!pool) {
    return NextResponse.json({ ok: false, error: "DATABASE_URL no configurada" }, { status: 503 });
  }
  try {
    await ensureRadarTables(pool);
    const [accountsRes, outliersRes] = await Promise.all([
      pool.query("SELECT * FROM watchlist_accounts ORDER BY created_at DESC"),
      pool.query("SELECT * FROM outlier_videos ORDER BY outlier_score DESC, created_at DESC"),
    ]);

    return NextResponse.json({
      ok: true,
      hasAiKey: Boolean(process.env.ANTHROPIC_API_KEY || process.env.GEMINI_API_KEY),
      accounts: accountsRes.rows,
      outliers: outliersRes.rows,
    });
  } catch (err) {
    return NextResponse.json(
      { ok: false, error: err instanceof Error ? err.message : "Error cargando Radar" },
      { status: 500 }
    );
  }
}

export async function POST(req: NextRequest) {
  const pool = getPool();
  if (!pool) {
    return NextResponse.json({ ok: false, error: "DATABASE_URL no configurada" }, { status: 503 });
  }
  try {
    await ensureRadarTables(pool);
    const body = (await req.json()) as { action: string; payload: Record<string, unknown> };
    const { action, payload } = body;

    if (action === "add_account") {
      const id = `wl-${Date.now()}`;
      const handleRaw = String(payload.handle || "").trim();
      const handle = handleRaw.startsWith("@") ? handleRaw : `@${handleRaw}`;
      await pool.query(
        `INSERT INTO watchlist_accounts (id, name, handle, platform, niche, language, watch_type, followers, median_views)
         VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9)`,
        [
          id,
          String(payload.name || handle),
          handle,
          String(payload.platform || "Instagram"),
          String(payload.niche || "Urbanismo"),
          String(payload.language || "EN"),
          String(payload.watch_type || "cross_niche"),
          Number(payload.followers) || 20000,
          Number(payload.median_views) || 10000,
        ]
      );
      return NextResponse.json({ ok: true, id });
    }

    if (action === "delete_account") {
      await pool.query("DELETE FROM watchlist_accounts WHERE id = $1", [String(payload.id)]);
      return NextResponse.json({ ok: true });
    }

    if (action === "add_outlier") {
      const id = `out-${Date.now()}`;
      const views = Math.max(1, Number(payload.views) || 100000);
      const median = Math.max(1, Number(payload.median_views) || 15000);
      const score = Number((views / median).toFixed(2));
      const handleRaw = String(payload.account_handle || "@creador").trim();
      const handle = handleRaw.startsWith("@") ? handleRaw : `@${handleRaw}`;

      await pool.query(
        `INSERT INTO outlier_videos (id, account_id, account_handle, platform, language, title, url, views, median_views, outlier_score, freshness, fit_score, hook_analysis, structure_notes, adaptation_idea)
         VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14,$15)`,
        [
          id,
          payload.account_id ? String(payload.account_id) : null,
          handle,
          String(payload.platform || "Instagram"),
          String(payload.language || "EN"),
          String(payload.title || "Video Outlier"),
          String(payload.url || ""),
          views,
          median,
          score,
          String(payload.freshness || "ventana_abierta"),
          Math.min(10, Math.max(1, Number(payload.fit_score) || 8)),
          String(payload.hook_analysis || ""),
          String(payload.structure_notes || ""),
          String(payload.adaptation_idea || ""),
        ]
      );
      return NextResponse.json({ ok: true, id, outlier_score: score });
    }

    if (action === "update_freshness") {
      await pool.query("UPDATE outlier_videos SET freshness = $1 WHERE id = $2", [
        String(payload.freshness),
        String(payload.id),
      ]);
      return NextResponse.json({ ok: true });
    }

    if (action === "delete_outlier") {
      await pool.query("DELETE FROM outlier_videos WHERE id = $1", [String(payload.id)]);
      return NextResponse.json({ ok: true });
    }

    if (action === "send_to_backlog") {
      const politicianId = String(payload.politician_id || "pol-horacio");
      const title = String(payload.title || "Idea desde Outlier");
      const notes = String(payload.notes || "");
      const goal = String(payload.goal || "alcance");
      const { rows } = await pool.query<{ max_order: string }>(
        "SELECT COALESCE(MAX(priority_order), 0)::text AS max_order FROM topic_backlog WHERE politician_id = $1",
        [politicianId]
      );
      const nextOrder = Number(rows[0]?.max_order ?? 0) + 1;
      const newId = `top-out-${Date.now()}`;
      await pool.query(
        `INSERT INTO topic_backlog (id, politician_id, title, pillar, goal, topic_type, priority_order, status, notes, created_by)
         VALUES ($1,$2,$3,$4,$5,'evergreen',$6,'backlog',$7,'felix')`,
        [newId, politicianId, title, "Formato Outlier", goal, nextOrder, notes]
      );
      return NextResponse.json({ ok: true, topicId: newId });
    }

    return NextResponse.json({ ok: false, error: `Acción desconocida: ${action}` }, { status: 400 });
  } catch (err) {
    return NextResponse.json(
      { ok: false, error: err instanceof Error ? err.message : "Error en Radar API" },
      { status: 500 }
    );
  }
}
