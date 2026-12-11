import { NextRequest, NextResponse } from "next/server";
import { Pool } from "pg";

let scanPool: Pool | null = null;

function getPool(): Pool | null {
  const url = process.env.DATABASE_URL;
  if (!url) return null;
  if (!scanPool) {
    scanPool = new Pool({
      connectionString: url,
      ssl: url.includes("supabase") || url.includes("neon")
        ? { rejectUnauthorized: false }
        : undefined,
    });
  }
  return scanPool;
}

interface ParsedVideo {
  videoId: string;
  title: string;
  url: string;
  views: number;
  published: string;
}

function decodeXmlEntities(str: string): string {
  return str
    .replace(/&amp;/g, "&")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'");
}

function computeMedian(nums: number[]): number {
  if (nums.length === 0) return 1;
  const sorted = [...nums].sort((a, b) => a - b);
  const mid = Math.floor(sorted.length / 2);
  return sorted.length % 2 === 0
    ? Math.round((sorted[mid - 1] + sorted[mid]) / 2)
    : sorted[mid];
}

async function resolveYouTubeChannelId(input: string): Promise<{ channelId: string; handle: string; channelName: string }> {
  const clean = input.trim();

  // Direct channel ID UC...
  if (/^UC[\w-]{20,}$/.test(clean)) {
    return { channelId: clean, handle: clean, channelName: clean };
  }

  // Extract handle or channel URL
  let targetUrl = clean;
  if (!clean.startsWith("http")) {
    const h = clean.startsWith("@") ? clean : `@${clean}`;
    targetUrl = `https://www.youtube.com/${h}`;
  }

  const res = await fetch(targetUrl, {
    headers: {
      "User-Agent":
        "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/122.0.0.0 Safari/537.36",
      "Accept-Language": "en-US,en;q=0.9,es;q=0.8",
    },
  });

  if (!res.ok) {
    throw new Error(`No se pudo abrir el canal de YouTube (${res.status})`);
  }

  const html = await res.text();
  const idMatch =
    html.match(/"externalId":"(UC[\w-]+)"/) ||
    html.match(/"channelId":"(UC[\w-]+)"/) ||
    html.match(/channel_id=(UC[\w-]+)/);

  if (!idMatch) {
    throw new Error("No se pudo encontrar el channel_id de ese canal de YouTube.");
  }

  const titleMatch = html.match(/<title>(.*?)\s*-\s*YouTube<\/title>/);
  const handleMatch = targetUrl.match(/(@[\w.-]+)/);

  return {
    channelId: idMatch[1],
    handle: handleMatch ? handleMatch[1] : clean.startsWith("@") ? clean : `@${clean}`,
    channelName: titleMatch ? decodeXmlEntities(titleMatch[1].trim()) : clean,
  };
}

async function fetchYouTubeFeed(channelId: string): Promise<ParsedVideo[]> {
  const rssUrl = `https://www.youtube.com/feeds/videos.xml?channel_id=${channelId}`;
  const res = await fetch(rssUrl, {
    headers: { "User-Agent": "Mozilla/5.0" },
  });
  if (!res.ok) {
    throw new Error(`Error leyendo feed RSS de YouTube (${res.status})`);
  }
  const xml = await res.text();
  const entries = xml.match(/<entry>[\s\S]*?<\/entry>/g) || [];

  const videos: ParsedVideo[] = [];
  for (const entry of entries) {
    const idM = entry.match(/<yt:videoId>(.*?)<\/yt:videoId>/);
    const titleM = entry.match(/<title>([\s\S]*?)<\/title>/);
    const viewsM = entry.match(/<media:statistics\s+views="(\d+)"/);
    const pubM = entry.match(/<published>(.*?)<\/published>/);

    if (idM && titleM) {
      const videoId = idM[1].trim();
      videos.push({
        videoId,
        title: decodeXmlEntities(titleM[1].trim()),
        url: `https://www.youtube.com/watch?v=${videoId}`,
        views: viewsM ? Number(viewsM[1]) : 0,
        published: pubM ? pubM[1].trim() : "",
      });
    }
  }
  return videos;
}

export async function POST(req: NextRequest) {
  try {
    const body = (await req.json()) as {
      handleOrUrl?: string;
      accountId?: string;
      language?: string;
      minScore?: number;
      saveToDb?: boolean;
    };

    if (!body.handleOrUrl?.trim()) {
      return NextResponse.json({ ok: false, error: "Ingresá un @handle o URL de YouTube." }, { status: 400 });
    }

    const { channelId, handle, channelName } = await resolveYouTubeChannelId(body.handleOrUrl);
    const videos = await fetchYouTubeFeed(channelId);

    if (videos.length === 0) {
      return NextResponse.json({ ok: false, error: "El canal no tiene videos públicos en su feed." }, { status: 404 });
    }

    const validViews = videos.map((v) => v.views).filter((v) => v > 0);
    const medianViews = computeMedian(validViews.length ? validViews : [1]);
    const minScore = Number(body.minScore) || 2.0;

    const scored = videos
      .map((v) => ({
        ...v,
        medianViews,
        outlierScore: Number((v.views / Math.max(1, medianViews)).toFixed(2)),
      }))
      .sort((a, b) => b.outlierScore - a.outlierScore);

    // Pick videos >= minScore, or top 2 if channel is super consistent
    const detected = scored.filter((v) => v.outlierScore >= minScore);
    const toSave = detected.length > 0 ? detected.slice(0, 5) : scored.slice(0, 2);

    let savedCount = 0;
    const pool = getPool();

    if (pool && body.saveToDb !== false) {
      // Update watchlist account median if linked
      if (body.accountId) {
        await pool.query("UPDATE watchlist_accounts SET median_views = $1 WHERE id = $2", [
          medianViews,
          body.accountId,
        ]);
      }

      for (const item of toSave) {
        const exists = await pool.query("SELECT id FROM outlier_videos WHERE url = $1 LIMIT 1", [
          item.url,
        ]);
        if (exists.rows.length === 0) {
          const fitScore = item.outlierScore >= 5 ? 9 : item.outlierScore >= 3 ? 8 : 7;
          await pool.query(
            `INSERT INTO outlier_videos (id, account_id, account_handle, platform, language, title, url, views, median_views, outlier_score, freshness, fit_score, hook_analysis, structure_notes, adaptation_idea)
             VALUES ($1,$2,$3,'YouTube',$4,$5,$6,$7,$8,$9,'ventana_abierta',$10,$11,'','')`,
            [
              `out-yt-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
              body.accountId ?? null,
              handle,
              body.language || "EN",
              item.title,
              item.url,
              item.views,
              medianViews,
              item.outlierScore,
              fitScore,
              `Detectado automáticamente vía Radar YouTube (${item.views.toLocaleString("es-AR")} vistas vs. mediana real de ${medianViews.toLocaleString("es-AR")}).`,
            ]
          );
          savedCount += 1;
        }
      }
    }

    return NextResponse.json({
      ok: true,
      channelName,
      handle,
      channelId,
      totalScanned: videos.length,
      medianViews,
      outliersDetected: detected.length,
      savedCount,
      topVideos: scored.slice(0, 5),
    });
  } catch (err) {
    return NextResponse.json(
      { ok: false, error: err instanceof Error ? err.message : "Error escaneando YouTube" },
      { status: 500 }
    );
  }
}
