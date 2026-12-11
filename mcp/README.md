# Conector MCP de Cosa Pública OS para Claude (Desktop / Claude Code)

Este servidor MCP conecta la cuenta de **Claude** de Charlie (y luego de Félix) directamente con tu instancia en producción de **Cosa Pública OS** (`https://cosapublica.vercel.app`) sin dependencias externas.

## Herramientas disponibles dentro de Claude
1. `list_politicians` — Lista todos los políticos (tenants).
2. `get_politician_backlog` — Trae la cola priorizada de 50 ideas + dossiers/presentaciones (ej. *Oxígeno, Buenos Aires!*) de `horacio` u otro político.
3. `get_radar_outliers` — Trae los formatos *outlier* detectados en el Radar.
4. `scan_youtube_channel` — Escanea en vivo un canal de YouTube y guarda los *outliers* en Supabase.
5. `add_idea_to_backlog` — Guarda una nueva idea o guión directamente en la cola del político en Supabase.

## Cómo conectarlo en Claude Desktop (Windows — 30 segundos)
Abrí `%APPDATA%\Claude\claude_desktop_config.json` y agregá:

```json
{
  "mcpServers": {
    "cosapublica": {
      "command": "node",
      "args": ["D:/D - COSAPUBLICA/mcp/cosapublica-mcp.mjs"],
      "env": {
        "COSAPUBLICA_API_URL": "https://cosapublica.vercel.app"
      }
    }
  }
}
```

Reiniciá Claude Desktop y ya podés pedirle:
> *"Traeme el tema #1 de la cola de Horacio, los últimos outliers del Radar y armame un guión de 55 segundos."*
