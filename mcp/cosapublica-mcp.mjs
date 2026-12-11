#!/usr/bin/env node
/**
 * Cosa Pública OS — Servidor MCP nativo para Claude Desktop / Claude Code
 * Cero dependencias externas (Node.js 18+ estándar).
 * Conecta directamente con https://cosapublica.vercel.app (Supabase Live).
 */

import readline from "node:readline";

const BASE_URL = (process.env.COSAPUBLICA_API_URL || "https://cosapublica.vercel.app").replace(/\/$/, "");

const TOOLS = [
  {
    name: "list_politicians",
    description: "Lista todos los políticos (tenants) registrados en Cosa Pública OS con su territorio, presupuesto y métricas.",
    inputSchema: { type: "object", properties: {}, required: [] },
  },
  {
    name: "get_politician_backlog",
    description: "Obtiene la cola priorizada de ideas (50 ideas + coyuntura) y los activos/presentaciones (ej. Oxígeno, Buenos Aires!) de un político por su slug.",
    inputSchema: {
      type: "object",
      properties: {
        slug: { type: "string", description: "Slug del político (ej. 'horacio')" },
      },
      required: ["slug"],
    },
  },
  {
    name: "get_radar_outliers",
    description: "Trae los videos outlier detectados en el Radar de Outliers con su Outlier Score, análisis de hook e ideas de adaptación.",
    inputSchema: {
      type: "object",
      properties: {
        language: { type: "string", description: "Filtro opcional de idioma: EN, PT, ES" },
      },
      required: [],
    },
  },
  {
    name: "scan_youtube_channel",
    description: "Escanea en vivo un canal de YouTube (@handle o URL), calcula su mediana real de vistas y guarda los videos outlier (>= 2x) en Supabase.",
    inputSchema: {
      type: "object",
      properties: {
        handleOrUrl: { type: "string", description: "Handle o URL de YouTube (ej. '@NotJustBikes')" },
        language: { type: "string", description: "Idioma del canal: EN, ES o PT" },
      },
      required: ["handleOrUrl"],
    },
  },
  {
    name: "add_idea_to_backlog",
    description: "Agrega una nueva idea o guión propuesto por Claude a la cola priorizada de un político en Supabase.",
    inputSchema: {
      type: "object",
      properties: {
        politicianId: { type: "string", description: "ID del político (ej. 'pol-horacio')" },
        title: { type: "string", description: "Título del tema o video" },
        pillar: { type: "string", description: "Eje narrativo (ej. 'Urbanismo', 'Seguridad')" },
        goal: { type: "string", enum: ["alcance", "profundidad"], description: "Objetivo científico del video" },
        notes: { type: "string", description: "Guión, hooks o notas de producción" },
      },
      required: ["politicianId", "title"],
    },
  },
];

async function callTool(name, args = {}) {
  if (name === "list_politicians") {
    const res = await fetch(`${BASE_URL}/api/state`);
    const data = await res.json();
    return data.state?.politicians || [];
  }

  if (name === "get_politician_backlog") {
    const res = await fetch(`${BASE_URL}/api/state`);
    const data = await res.json();
    const state = data.state;
    const pol = state?.politicians?.find((p) => p.slug === args.slug);
    if (!pol) return { error: `Político '${args.slug}' no encontrado.` };
    const topics = (state.topics || [])
      .filter((t) => t.politicianId === pol.id)
      .sort((a, b) => a.priorityOrder - b.priorityOrder);
    const assets = (state.assets || []).filter((a) => a.politicianId === pol.id);
    return { politician: pol, topics, assets };
  }

  if (name === "get_radar_outliers") {
    const res = await fetch(`${BASE_URL}/api/radar`);
    const data = await res.json();
    let outliers = data.outliers || [];
    if (args.language) {
      outliers = outliers.filter((o) => o.language === String(args.language).toUpperCase());
    }
    return { count: outliers.length, outliers };
  }

  if (name === "scan_youtube_channel") {
    const res = await fetch(`${BASE_URL}/api/radar/scan`, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({
        handleOrUrl: args.handleOrUrl,
        language: args.language || "EN",
        minScore: 2.0,
      }),
    });
    return await res.json();
  }

  if (name === "add_idea_to_backlog") {
    const stateRes = await fetch(`${BASE_URL}/api/state`);
    const stateData = await stateRes.json();
    const existing = (stateData.state?.topics || []).filter(
      (t) => t.politicianId === args.politicianId
    );
    const nextOrder = existing.length + 1;
    const item = {
      id: `top-mcp-${Date.now()}`,
      politicianId: args.politicianId,
      title: args.title,
      pillar: args.pillar || "Ciudad",
      goal: args.goal || "profundidad",
      topicType: "evergreen",
      priorityOrder: nextOrder,
      status: "backlog",
      notes: args.notes || "",
      createdBy: "felix",
    };
    const res = await fetch(`${BASE_URL}/api/state`, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ action: "add_topics", payload: { items: [item] } }),
    });
    const out = await res.json();
    return { saved: out.ok, item };
  }

  throw new Error(`Herramienta desconocida: ${name}`);
}

function send(obj) {
  process.stdout.write(JSON.stringify(obj) + "\n");
}

const rl = readline.createInterface({ input: process.stdin, crlfDelay: Infinity });

rl.on("line", async (line) => {
  if (!line.trim()) return;
  let req;
  try {
    req = JSON.parse(line);
  } catch {
    return;
  }

  const { id, method, params } = req;

  try {
    if (method === "initialize") {
      send({
        jsonrpc: "2.0",
        id,
        result: {
          protocolVersion: "2024-11-05",
          capabilities: { tools: {} },
          serverInfo: { name: "cosapublica-os", version: "1.0.0" },
        },
      });
    } else if (method === "notifications/initialized") {
      // no response needed
    } else if (method === "tools/list") {
      send({ jsonrpc: "2.0", id, result: { tools: TOOLS } });
    } else if (method === "tools/call") {
      const result = await callTool(params?.name, params?.arguments || {});
      send({
        jsonrpc: "2.0",
        id,
        result: {
          content: [{ type: "text", text: JSON.stringify(result, null, 2) }],
        },
      });
    } else if (id !== undefined) {
      send({
        jsonrpc: "2.0",
        id,
        error: { code: -32601, message: `Method not found: ${method}` },
      });
    }
  } catch (err) {
    if (id !== undefined) {
      send({
        jsonrpc: "2.0",
        id,
        error: { code: -32000, message: err instanceof Error ? err.message : String(err) },
      });
    }
  }
});
