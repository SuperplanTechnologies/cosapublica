import {
  pgTable,
  text,
  integer,
  boolean,
  timestamp,
  numeric,
} from "drizzle-orm/pg-core";

/**
 * Multi-Tenant Schema for Cosa Pública OS (PostgreSQL / Supabase)
 * Designed to pair with Better Auth `organization` (tenants) + `admin` (super-admin & impersonation).
 */

export const politicians = pgTable("politicians", {
  id: text("id").primaryKey(),
  slug: text("slug").notNull().unique(),
  name: text("name").notNull(),
  roleTitle: text("role_title").notNull(),
  territory: text("territory").notNull(),
  icpSummary: text("icp_summary").notNull().default(""),
  toneGuide: text("tone_guide").notNull().default(""),
  monthlyBudgetUsd: integer("monthly_budget_usd").notNull().default(1000),
  cpmTargetUsd: numeric("cpm_target_usd", { precision: 6, scale: 2 }).notNull().default("2.50"),
  status: text("status").notNull().default("active"), // active | pilot | paused
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const collaborators = pgTable("collaborators", {
  id: text("id").primaryKey(),
  politicianId: text("politician_id")
    .notNull()
    .references(() => politicians.id, { onDelete: "cascade" }),
  name: text("name").notNull(),
  email: text("email").notNull(),
  role: text("role").notNull().default("editor"), // owner | editor | viewer
  inviteStatus: text("invite_status").notNull().default("active"), // active | invited
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const strategicAssets = pgTable("strategic_assets", {
  id: text("id").primaryKey(),
  politicianId: text("politician_id")
    .notNull()
    .references(() => politicians.id, { onDelete: "cascade" }),
  title: text("title").notNull(),
  assetType: text("asset_type").notNull().default("presentation"), // presentation | video | dossier
  url: text("url").notNull(),
  summary: text("summary").notNull().default(""),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const topicBacklog = pgTable("topic_backlog", {
  id: text("id").primaryKey(),
  politicianId: text("politician_id")
    .notNull()
    .references(() => politicians.id, { onDelete: "cascade" }),
  title: text("title").notNull(),
  pillar: text("pillar").notNull().default("Ciudad"),
  goal: text("goal").notNull().default("profundidad"), // alcance | profundidad
  topicType: text("topic_type").notNull().default("evergreen"), // evergreen | coyuntura
  priorityOrder: integer("priority_order").notNull().default(1),
  status: text("status").notNull().default("backlog"), // backlog | in_production | published | distributing
  notes: text("notes").notNull().default(""),
  assetId: text("asset_id").references(() => strategicAssets.id, { onDelete: "set null" }),
  createdBy: text("created_by").notNull().default("concierge"), // politico | felix | concierge | excel
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const amplifiers = pgTable("amplifiers", {
  id: text("id").primaryKey(),
  name: text("name").notNull(),
  handle: text("handle").notNull(),
  platform: text("platform").notNull(), // Instagram | TikTok | X | YouTube
  niche: text("niche").notNull(),
  medianViews: integer("median_views").notNull().default(15000),
  baseFeeUsd: integer("base_fee_usd").notNull().default(30),
  bonusCpmUsd: numeric("bonus_cpm_usd", { precision: 6, scale: 2 }).notNull().default("1.50"),
  hitRatePct: integer("hit_rate_pct").notNull().default(20),
  active: boolean("active").notNull().default(true),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const distributionWaves = pgTable("distribution_waves", {
  id: text("id").primaryKey(),
  politicianId: text("politician_id")
    .notNull()
    .references(() => politicians.id, { onDelete: "cascade" }),
  topicId: text("topic_id").references(() => topicBacklog.id, { onDelete: "set null" }),
  title: text("title").notNull(),
  seedUrl: text("seed_url").notNull().default(""),
  budgetUsd: integer("budget_usd").notNull().default(250),
  ownViews: integer("own_views").notNull().default(0),
  haloViews: integer("halo_views").notNull().default(0),
  status: text("status").notNull().default("active"), // draft | active | closed
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const amplifierAssignments = pgTable("amplifier_assignments", {
  id: text("id").primaryKey(),
  waveId: text("wave_id")
    .notNull()
    .references(() => distributionWaves.id, { onDelete: "cascade" }),
  amplifierId: text("amplifier_id")
    .notNull()
    .references(() => amplifiers.id, { onDelete: "cascade" }),
  angle: text("angle").notNull().default("debate"), // favor | critica | debate | humor
  publishedUrl: text("published_url").notNull().default(""),
  verifiedViews: integer("verified_views").notNull().default(0),
  payoutUsd: integer("payout_usd").notNull().default(0),
  payoutStatus: text("payout_status").notNull().default("pending"), // pending | approved | paid
  antiFraudOk: boolean("anti_fraud_ok").notNull().default(true),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});
