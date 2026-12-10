-- ============================================================================
-- COSA PÚBLICA OS — Esquema Multi-Tenant Inicial para Supabase (PostgreSQL)
-- Pegar y ejecutar 1 vez en: Supabase → SQL Editor → New Query → Run
-- ============================================================================

CREATE TABLE IF NOT EXISTS politicians (
  id TEXT PRIMARY KEY,
  slug TEXT NOT NULL UNIQUE,
  name TEXT NOT NULL,
  role_title TEXT NOT NULL,
  territory TEXT NOT NULL,
  icp_summary TEXT NOT NULL DEFAULT '',
  tone_guide TEXT NOT NULL DEFAULT '',
  monthly_budget_usd INTEGER NOT NULL DEFAULT 1000,
  cpm_target_usd NUMERIC(6,2) NOT NULL DEFAULT 2.50,
  status TEXT NOT NULL DEFAULT 'pilot',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS collaborators (
  id TEXT PRIMARY KEY,
  politician_id TEXT NOT NULL REFERENCES politicians(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  email TEXT NOT NULL,
  role TEXT NOT NULL DEFAULT 'editor',
  invite_status TEXT NOT NULL DEFAULT 'active',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS strategic_assets (
  id TEXT PRIMARY KEY,
  politician_id TEXT NOT NULL REFERENCES politicians(id) ON DELETE CASCADE,
  title TEXT NOT NULL,
  asset_type TEXT NOT NULL DEFAULT 'presentation',
  url TEXT NOT NULL,
  summary TEXT NOT NULL DEFAULT '',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS topic_backlog (
  id TEXT PRIMARY KEY,
  politician_id TEXT NOT NULL REFERENCES politicians(id) ON DELETE CASCADE,
  title TEXT NOT NULL,
  pillar TEXT NOT NULL DEFAULT 'Ciudad',
  goal TEXT NOT NULL DEFAULT 'profundidad',
  topic_type TEXT NOT NULL DEFAULT 'evergreen',
  priority_order INTEGER NOT NULL DEFAULT 1,
  status TEXT NOT NULL DEFAULT 'backlog',
  notes TEXT NOT NULL DEFAULT '',
  asset_id TEXT REFERENCES strategic_assets(id) ON DELETE SET NULL,
  created_by TEXT NOT NULL DEFAULT 'concierge',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS amplifiers (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  handle TEXT NOT NULL,
  platform TEXT NOT NULL,
  niche TEXT NOT NULL,
  median_views INTEGER NOT NULL DEFAULT 15000,
  base_fee_usd INTEGER NOT NULL DEFAULT 30,
  bonus_cpm_usd NUMERIC(6,2) NOT NULL DEFAULT 1.50,
  hit_rate_pct INTEGER NOT NULL DEFAULT 20,
  active BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS distribution_waves (
  id TEXT PRIMARY KEY,
  politician_id TEXT NOT NULL REFERENCES politicians(id) ON DELETE CASCADE,
  topic_id TEXT REFERENCES topic_backlog(id) ON DELETE SET NULL,
  title TEXT NOT NULL,
  seed_url TEXT NOT NULL DEFAULT '',
  budget_usd INTEGER NOT NULL DEFAULT 250,
  own_views INTEGER NOT NULL DEFAULT 0,
  halo_views INTEGER NOT NULL DEFAULT 0,
  status TEXT NOT NULL DEFAULT 'active',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS amplifier_assignments (
  id TEXT PRIMARY KEY,
  wave_id TEXT NOT NULL REFERENCES distribution_waves(id) ON DELETE CASCADE,
  amplifier_id TEXT NOT NULL REFERENCES amplifiers(id) ON DELETE CASCADE,
  angle TEXT NOT NULL DEFAULT 'debate',
  published_url TEXT NOT NULL DEFAULT '',
  verified_views INTEGER NOT NULL DEFAULT 0,
  payout_usd INTEGER NOT NULL DEFAULT 0,
  payout_status TEXT NOT NULL DEFAULT 'pending',
  anti_fraud_ok BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Seed inicial: Político 1 (Horacio) + Oxígeno, Buenos Aires!
INSERT INTO politicians (id, slug, name, role_title, territory, icp_summary, tone_guide, monthly_budget_usd, cpm_target_usd, status)
VALUES (
  'pol-horacio',
  'horacio',
  'Horacio',
  'Referente Ciudad de Buenos Aires',
  'CABA · Argentina',
  'Vecinos urbanos, PyMEs, jóvenes profesionales y votantes independientes de CABA + AMBA.',
  'Directo, basado en datos concretos y soluciones urbanas tangibles. Cero discurso de barricada.',
  1000,
  2.50,
  'pilot'
) ON CONFLICT (id) DO NOTHING;

INSERT INTO strategic_assets (id, politician_id, title, asset_type, url, summary)
VALUES (
  'asset-oxigeno-pres',
  'pol-horacio',
  'Oxígeno, Buenos Aires! — Presentación Interactiva',
  'presentation',
  'https://superplantechnologies.github.io/oxigeno-buenos-aires/presentacion.html',
  '200 baldíos y lotes bajos (0–3p), 0 APH tocados, 7 pasajes + 3 esquinas + 10 calles-plaza, -3,5 °C, +22–35% plusvalía sin gasto fiscal.'
) ON CONFLICT (id) DO NOTHING;

INSERT INTO topic_backlog (id, politician_id, title, pillar, goal, topic_type, priority_order, status, notes, asset_id, created_by)
VALUES (
  'top-1',
  'pol-horacio',
  'Oxígeno, Buenos Aires! — Del Microcentro al Biocentro',
  'Urbanismo',
  'profundidad',
  'evergreen',
  1,
  'distributing',
  '200 baldíos/lotes bajos, 0 APH, sin gasto fiscal. Sliders de Paraguay y Maipú y Suipacha 574.',
  'asset-oxigeno-pres',
  'concierge'
) ON CONFLICT (id) DO NOTHING;
