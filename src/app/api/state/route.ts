import { NextRequest, NextResponse } from "next/server";
import { eq, asc, desc } from "drizzle-orm";
import { getDb } from "@/db";
import {
  politicians,
  collaborators,
  strategicAssets,
  topicBacklog,
  amplifiers,
  distributionWaves,
  amplifierAssignments,
} from "@/db/schema";
import type {
  AppState,
  PoliticianTenant,
  Collaborator,
  StrategicAsset,
  TopicItem,
  Amplifier,
  DistributionWave,
  WaveAssignment,
} from "@/lib/store";

export async function GET() {
  const db = getDb();
  if (!db) {
    return NextResponse.json({ ok: false, source: "local", state: null });
  }

  try {
    const [polRows, colRows, assetRows, topicRows, ampRows, waveRows, asgRows] =
      await Promise.all([
        db.select().from(politicians).orderBy(asc(politicians.createdAt)),
        db.select().from(collaborators).orderBy(asc(collaborators.createdAt)),
        db.select().from(strategicAssets).orderBy(asc(strategicAssets.createdAt)),
        db.select().from(topicBacklog).orderBy(asc(topicBacklog.priorityOrder)),
        db.select().from(amplifiers).orderBy(asc(amplifiers.createdAt)),
        db.select().from(distributionWaves).orderBy(desc(distributionWaves.createdAt)),
        db.select().from(amplifierAssignments).orderBy(asc(amplifierAssignments.createdAt)),
      ]);

    const assignmentsByWave = new Map<string, WaveAssignment[]>();
    asgRows.forEach((a) => {
      const list = assignmentsByWave.get(a.waveId) ?? [];
      list.push({
        id: a.id,
        amplifierId: a.amplifierId,
        angle: a.angle as WaveAssignment["angle"],
        publishedUrl: a.publishedUrl,
        verifiedViews: a.verifiedViews,
        payoutUsd: a.payoutUsd,
        payoutStatus: a.payoutStatus as WaveAssignment["payoutStatus"],
        antiFraudOk: a.antiFraudOk,
      });
      assignmentsByWave.set(a.waveId, list);
    });

    const state: AppState = {
      politicians: polRows.map((p) => ({
        id: p.id,
        slug: p.slug,
        name: p.name,
        roleTitle: p.roleTitle,
        territory: p.territory,
        icpSummary: p.icpSummary,
        toneGuide: p.toneGuide,
        monthlyBudgetUsd: p.monthlyBudgetUsd,
        cpmTargetUsd: Number(p.cpmTargetUsd),
        status: p.status as PoliticianTenant["status"],
      })),
      collaborators: colRows.map((c) => ({
        id: c.id,
        politicianId: c.politicianId,
        name: c.name,
        email: c.email,
        role: c.role as Collaborator["role"],
        inviteStatus: c.inviteStatus as Collaborator["inviteStatus"],
      })),
      assets: assetRows.map((a) => ({
        id: a.id,
        politicianId: a.politicianId,
        title: a.title,
        assetType: a.assetType as StrategicAsset["assetType"],
        url: a.url,
        summary: a.summary,
      })),
      topics: topicRows.map((t) => ({
        id: t.id,
        politicianId: t.politicianId,
        title: t.title,
        pillar: t.pillar,
        goal: t.goal as TopicItem["goal"],
        topicType: t.topicType as TopicItem["topicType"],
        priorityOrder: t.priorityOrder,
        status: t.status as TopicItem["status"],
        notes: t.notes,
        assetId: t.assetId ?? undefined,
        createdBy: t.createdBy as TopicItem["createdBy"],
      })),
      amplifiers: ampRows.map((a) => ({
        id: a.id,
        name: a.name,
        handle: a.handle,
        platform: a.platform as Amplifier["platform"],
        niche: a.niche,
        medianViews: a.medianViews,
        baseFeeUsd: a.baseFeeUsd,
        bonusCpmUsd: Number(a.bonusCpmUsd),
        hitRatePct: a.hitRatePct,
        active: a.active,
      })),
      waves: waveRows.map((w) => ({
        id: w.id,
        politicianId: w.politicianId,
        topicId: w.topicId ?? undefined,
        title: w.title,
        seedUrl: w.seedUrl,
        budgetUsd: w.budgetUsd,
        ownViews: w.ownViews,
        haloViews: w.haloViews,
        status: w.status as DistributionWave["status"],
        assignments: assignmentsByWave.get(w.id) ?? [],
      })),
    };

    return NextResponse.json({ ok: true, source: "supabase", state });
  } catch (err) {
    return NextResponse.json(
      {
        ok: false,
        source: "local",
        error: err instanceof Error ? err.message : "Error leyendo Supabase",
        state: null,
      },
      { status: 500 }
    );
  }
}

export async function POST(req: NextRequest) {
  const db = getDb();
  if (!db) {
    return NextResponse.json({ ok: false, source: "local", error: "DATABASE_URL no configurada" });
  }

  try {
    const body = (await req.json()) as { action: string; payload: Record<string, unknown> };
    const { action, payload } = body;

    switch (action) {
      case "create_politician": {
        const p = payload as unknown as PoliticianTenant;
        await db.insert(politicians).values({
          id: p.id,
          slug: p.slug,
          name: p.name,
          roleTitle: p.roleTitle,
          territory: p.territory,
          icpSummary: p.icpSummary,
          toneGuide: p.toneGuide,
          monthlyBudgetUsd: p.monthlyBudgetUsd,
          cpmTargetUsd: String(p.cpmTargetUsd),
          status: p.status,
        });
        break;
      }

      case "add_topics": {
        const items = payload.items as TopicItem[];
        if (items?.length) {
          await db.insert(topicBacklog).values(
            items.map((t) => ({
              id: t.id,
              politicianId: t.politicianId,
              title: t.title,
              pillar: t.pillar,
              goal: t.goal,
              topicType: t.topicType,
              priorityOrder: t.priorityOrder,
              status: t.status,
              notes: t.notes,
              assetId: t.assetId ?? null,
              createdBy: t.createdBy,
            }))
          );
        }
        break;
      }

      case "reorder_topics": {
        const updates = payload.updates as Array<{ id: string; priorityOrder: number }>;
        for (const u of updates) {
          await db
            .update(topicBacklog)
            .set({ priorityOrder: u.priorityOrder })
            .where(eq(topicBacklog.id, u.id));
        }
        break;
      }

      case "update_topic": {
        const { id, goal, status } = payload as {
          id: string;
          goal?: string;
          status?: string;
        };
        const patch: Record<string, string> = {};
        if (goal) patch.goal = goal;
        if (status) patch.status = status;
        if (Object.keys(patch).length) {
          await db.update(topicBacklog).set(patch).where(eq(topicBacklog.id, id));
        }
        break;
      }

      case "delete_topic": {
        const { id } = payload as { id: string };
        await db.delete(topicBacklog).where(eq(topicBacklog.id, id));
        break;
      }

      case "add_asset": {
        const a = payload as unknown as StrategicAsset;
        await db.insert(strategicAssets).values({
          id: a.id,
          politicianId: a.politicianId,
          title: a.title,
          assetType: a.assetType,
          url: a.url,
          summary: a.summary,
        });
        break;
      }

      case "add_collaborator": {
        const c = payload as unknown as Collaborator;
        await db.insert(collaborators).values({
          id: c.id,
          politicianId: c.politicianId,
          name: c.name,
          email: c.email,
          role: c.role,
          inviteStatus: c.inviteStatus,
        });
        break;
      }

      case "add_amplifier": {
        const a = payload as unknown as Amplifier;
        await db.insert(amplifiers).values({
          id: a.id,
          name: a.name,
          handle: a.handle,
          platform: a.platform,
          niche: a.niche,
          medianViews: a.medianViews,
          baseFeeUsd: a.baseFeeUsd,
          bonusCpmUsd: String(a.bonusCpmUsd),
          hitRatePct: a.hitRatePct,
          active: a.active,
        });
        break;
      }

      case "add_wave": {
        const w = payload as unknown as DistributionWave;
        await db.insert(distributionWaves).values({
          id: w.id,
          politicianId: w.politicianId,
          topicId: w.topicId ?? null,
          title: w.title,
          seedUrl: w.seedUrl,
          budgetUsd: w.budgetUsd,
          ownViews: w.ownViews,
          haloViews: w.haloViews,
          status: w.status,
        });
        break;
      }

      case "add_assignment": {
        const { waveId, assignment } = payload as {
          waveId: string;
          assignment: WaveAssignment;
        };
        await db.insert(amplifierAssignments).values({
          id: assignment.id,
          waveId,
          amplifierId: assignment.amplifierId,
          angle: assignment.angle,
          publishedUrl: assignment.publishedUrl,
          verifiedViews: assignment.verifiedViews,
          payoutUsd: assignment.payoutUsd,
          payoutStatus: assignment.payoutStatus,
          antiFraudOk: assignment.antiFraudOk,
        });
        break;
      }

      case "update_payout_status": {
        const { id, payoutStatus } = payload as { id: string; payoutStatus: string };
        await db
          .update(amplifierAssignments)
          .set({ payoutStatus })
          .where(eq(amplifierAssignments.id, id));
        break;
      }

      default:
        return NextResponse.json({ ok: false, error: `Acción desconocida: ${action}` }, { status: 400 });
    }

    return NextResponse.json({ ok: true, source: "supabase" });
  } catch (err) {
    return NextResponse.json(
      { ok: false, error: err instanceof Error ? err.message : "Error escribiendo en Supabase" },
      { status: 500 }
    );
  }
}
