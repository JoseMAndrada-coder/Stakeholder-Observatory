import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET() {
  try {
    const [
      stakeholders,
      healthSnapshots,
      openWarnings,
      overdueInteractions,
      recommendations,
      initiatives,
      initiativeSnapshots,
    ] = await Promise.all([
      prisma.stakeholder.findMany({ select: { id: true } }),
      prisma.healthScoreSnapshot.findMany({
        where: { stakeholderId: { not: null } },
        orderBy: { calculatedAt: "desc" },
        distinct: ["stakeholderId"],
      }),
      prisma.warning.findMany({
        where: { status: { in: ["open", "acknowledged"] } },
        include: {
          stakeholder: { select: { id: true, name: true, title: true } },
          stakeholderGroup: { select: { id: true, name: true } },
          initiative: { select: { id: true, name: true } },
        },
        orderBy: [{ severity: "desc" }, { triggeredAt: "desc" }],
      }),
      prisma.interaction.findMany({
        where: { followUpStatus: "overdue" },
        include: { stakeholder: { select: { id: true, name: true } } },
      }),
      prisma.recommendation.findMany({
        where: { status: "open" },
        include: {
          stakeholder: { select: { id: true, name: true, title: true } },
          stakeholderGroup: { select: { id: true, name: true } },
          initiative: { select: { id: true, name: true } },
        },
        orderBy: [{ priority: "desc" }, { createdAt: "desc" }],
        take: 8,
      }),
      prisma.initiative.findMany({
        where: { status: "active" },
        select: { id: true, name: true, status: true, owner: true },
      }),
      prisma.healthScoreSnapshot.findMany({
        where: { initiativeId: { not: null } },
        orderBy: { calculatedAt: "desc" },
        distinct: ["initiativeId"],
      }),
    ]);

    // Build RAG distribution
    const ragDistribution = { green: 0, amber: 0, red: 0 };
    for (const snap of healthSnapshots) {
      ragDistribution[snap.ragStatus as keyof typeof ragDistribution]++;
    }

    // Risk leaderboard: lowest scoring stakeholders (top 5)
    const stakeholderScoreMap = new Map(
      healthSnapshots.map((s) => [s.stakeholderId!, s])
    );
    const riskLeaderboard = await prisma.stakeholder.findMany({
      where: {
        id: {
          in: healthSnapshots
            .filter((s) => s.ragStatus !== "green")
            .sort((a, b) => a.scoreNumeric - b.scoreNumeric)
            .slice(0, 6)
            .map((s) => s.stakeholderId!),
        },
      },
      select: {
        id: true,
        name: true,
        title: true,
        stance: true,
        strategicPriority: true,
        influenceLevel: true,
        relationshipOwner: true,
      },
    });

    const riskLeaderboardWithScores = riskLeaderboard
      .map((s) => ({
        ...s,
        latestHealthScore: stakeholderScoreMap.get(s.id) || null,
      }))
      .sort(
        (a, b) =>
          (a.latestHealthScore?.scoreNumeric ?? 0) -
          (b.latestHealthScore?.scoreNumeric ?? 0)
      );

    // Initiative health
    const initiativeSnapMap = new Map(
      initiativeSnapshots.map((s) => [s.initiativeId!, s])
    );
    const initiativeHealthSummary = initiatives.map((i) => ({
      ...i,
      latestHealthScore: initiativeSnapMap.get(i.id) || null,
    }));

    // Build trend data (last 7 days of health scores bucketed)
    const healthTrend = buildHealthTrend(healthSnapshots);

    return NextResponse.json({
      totalStakeholders: stakeholders.length,
      ragDistribution,
      openWarnings: openWarnings.length,
      criticalWarnings: openWarnings.filter((w) => w.severity === "critical")
        .length,
      overdueFollowUps: overdueInteractions.length,
      topWarnings: openWarnings.slice(0, 6),
      topRecommendations: recommendations,
      riskLeaderboard: riskLeaderboardWithScores,
      initiativeHealthSummary,
      healthTrend,
    });
  } catch (error) {
    console.error("Dashboard error:", error);
    return NextResponse.json(
      { error: "Failed to load dashboard" },
      { status: 500 }
    );
  }
}

function buildHealthTrend(snapshots: Array<{ scoreNumeric: number; ragStatus: string; calculatedAt: Date }>) {
  // Return distribution summary for the chart
  return {
    green: snapshots.filter((s) => s.ragStatus === "green").length,
    amber: snapshots.filter((s) => s.ragStatus === "amber").length,
    red: snapshots.filter((s) => s.ragStatus === "red").length,
    avgScore:
      snapshots.length > 0
        ? Math.round(
            snapshots.reduce((s, x) => s + x.scoreNumeric, 0) /
              snapshots.length
          )
        : 0,
  };
}
