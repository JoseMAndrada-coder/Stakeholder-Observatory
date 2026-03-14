import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { generateMeetingBrief } from "@/services/recommendation-engine";
import { z } from "zod";

const updateSchema = z.object({
  name: z.string().min(1).optional(),
  title: z.string().optional().nullable(),
  function: z.string().optional().nullable(),
  businessUnit: z.string().optional().nullable(),
  geography: z.string().optional().nullable(),
  email: z.string().email().optional().nullable().or(z.literal("")),
  stakeholderGroupId: z.string().optional().nullable(),
  linkedInitiativeId: z.string().optional().nullable(),
  influenceLevel: z.enum(["low", "medium", "high", "critical"]).optional(),
  interestLevel: z.enum(["low", "medium", "high"]).optional(),
  stance: z.enum(["supporter", "neutral", "blocker", "unknown"]).optional(),
  strategicPriority: z.enum(["low", "medium", "high", "critical"]).optional(),
  relationshipOwner: z.string().optional().nullable(),
  communicationPref: z.string().optional().nullable(),
  decisionRole: z
    .enum(["decision_maker", "influencer", "recommender", "executor", "observer"])
    .optional()
    .nullable(),
  engagementStrategy: z.string().optional().nullable(),
  notes: z.string().optional().nullable(),
});

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const stakeholder = await prisma.stakeholder.findUnique({
      where: { id },
      include: {
        stakeholderGroup: true,
        initiative: true,
        interactions: {
          orderBy: { date: "desc" },
        },
        warnings: {
          where: { status: { in: ["open", "acknowledged"] } },
          orderBy: [{ severity: "desc" }, { triggeredAt: "desc" }],
        },
        recommendations: {
          where: { status: "open" },
          orderBy: [{ priority: "desc" }, { createdAt: "desc" }],
        },
        healthScoreSnapshots: {
          orderBy: { calculatedAt: "desc" },
          take: 5,
        },
        milestoneRequirements: {
          include: {
            milestone: {
              include: { initiative: { select: { id: true, name: true } } },
            },
          },
        },
      },
    });

    if (!stakeholder) {
      return NextResponse.json(
        { error: "Stakeholder not found" },
        { status: 404 }
      );
    }

    const latestScore = stakeholder.healthScoreSnapshots[0];
    const lastInteraction = stakeholder.interactions[0];

    // Generate meeting brief
    const brief = generateMeetingBrief({
      name: stakeholder.name,
      title: stakeholder.title,
      stance: stakeholder.stance,
      influenceLevel: stakeholder.influenceLevel,
      strategicPriority: stakeholder.strategicPriority,
      decisionRole: stakeholder.decisionRole,
      lastInteraction: lastInteraction
        ? {
            date: lastInteraction.date,
            summary: lastInteraction.summary,
            sentiment: lastInteraction.sentiment,
            commitmentsMade: lastInteraction.commitmentsMade,
            followUpStatus: lastInteraction.followUpStatus,
          }
        : null,
      currentScore: latestScore?.scoreNumeric ?? 50,
      ragStatus: latestScore?.ragStatus ?? "amber",
      openWarnings: stakeholder.warnings.map((w) => ({
        type: w.type,
        description: w.description,
        severity: w.severity,
      })),
      openRecommendations: stakeholder.recommendations.map((r) => ({
        type: r.type,
        recommendationText: r.recommendationText,
        priority: r.priority,
      })),
    });

    return NextResponse.json({
      ...stakeholder,
      latestHealthScore: latestScore ?? null,
      latestInteraction: lastInteraction ?? null,
      meetingBrief: brief,
    });
  } catch (error) {
    console.error("Stakeholder GET error:", error);
    return NextResponse.json(
      { error: "Failed to fetch stakeholder" },
      { status: 500 }
    );
  }
}

export async function PATCH(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const body = await request.json();
    const data = updateSchema.parse(body);

    const stakeholder = await prisma.stakeholder.update({
      where: { id },
      data,
    });

    return NextResponse.json(stakeholder);
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json({ error: error.errors }, { status: 400 });
    }
    console.error("Stakeholder PATCH error:", error);
    return NextResponse.json(
      { error: "Failed to update stakeholder" },
      { status: 500 }
    );
  }
}

export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    await prisma.stakeholder.delete({ where: { id } });
    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("Stakeholder DELETE error:", error);
    return NextResponse.json(
      { error: "Failed to delete stakeholder" },
      { status: 500 }
    );
  }
}
