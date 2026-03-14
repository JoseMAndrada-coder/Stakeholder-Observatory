import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { z } from "zod";

const createSchema = z.object({
  name: z.string().min(1),
  title: z.string().optional(),
  function: z.string().optional(),
  businessUnit: z.string().optional(),
  geography: z.string().optional(),
  email: z.string().email().optional().or(z.literal("")),
  stakeholderGroupId: z.string().optional(),
  linkedInitiativeId: z.string().optional(),
  influenceLevel: z.enum(["low", "medium", "high", "critical"]).default("medium"),
  interestLevel: z.enum(["low", "medium", "high"]).default("medium"),
  stance: z.enum(["supporter", "neutral", "blocker", "unknown"]).default("unknown"),
  strategicPriority: z.enum(["low", "medium", "high", "critical"]).default("medium"),
  relationshipOwner: z.string().optional(),
  communicationPref: z.string().optional(),
  decisionRole: z
    .enum(["decision_maker", "influencer", "recommender", "executor", "observer"])
    .optional(),
  engagementStrategy: z.string().optional(),
  notes: z.string().optional(),
});

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const search = searchParams.get("search");
    const initiativeId = searchParams.get("initiativeId");
    const groupId = searchParams.get("groupId");
    const stance = searchParams.get("stance");
    const influence = searchParams.get("influence");
    const rag = searchParams.get("rag");
    const owner = searchParams.get("owner");

    const where: Record<string, unknown> = {};

    if (search) {
      where.OR = [
        { name: { contains: search, mode: "insensitive" } },
        { title: { contains: search, mode: "insensitive" } },
        { function: { contains: search, mode: "insensitive" } },
        { businessUnit: { contains: search, mode: "insensitive" } },
      ];
    }
    if (initiativeId) where.linkedInitiativeId = initiativeId;
    if (groupId) where.stakeholderGroupId = groupId;
    if (stance) where.stance = stance;
    if (influence) where.influenceLevel = influence;
    if (owner) where.relationshipOwner = { contains: owner, mode: "insensitive" };

    const stakeholders = await prisma.stakeholder.findMany({
      where,
      include: {
        stakeholderGroup: { select: { id: true, name: true } },
        initiative: { select: { id: true, name: true } },
        healthScoreSnapshots: {
          orderBy: { calculatedAt: "desc" },
          take: 1,
        },
        interactions: {
          orderBy: { date: "desc" },
          take: 1,
          select: { id: true, date: true, sentiment: true, channel: true },
        },
        warnings: {
          where: { status: { in: ["open", "acknowledged"] } },
          select: { id: true, type: true, severity: true },
        },
      },
      orderBy: { name: "asc" },
    });

    // Filter by RAG after query (since it's computed)
    let filtered = stakeholders;
    if (rag) {
      filtered = stakeholders.filter(
        (s) => s.healthScoreSnapshots[0]?.ragStatus === rag
      );
    }

    return NextResponse.json(
      filtered.map((s) => ({
        ...s,
        latestHealthScore: s.healthScoreSnapshots[0] ?? null,
        latestInteraction: s.interactions[0] ?? null,
        healthScoreSnapshots: undefined,
        interactions: undefined,
      }))
    );
  } catch (error) {
    console.error("Stakeholders GET error:", error);
    return NextResponse.json(
      { error: "Failed to fetch stakeholders" },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const data = createSchema.parse(body);

    const stakeholder = await prisma.stakeholder.create({
      data: {
        name: data.name,
        title: data.title || null,
        function: data.function || null,
        businessUnit: data.businessUnit || null,
        geography: data.geography || null,
        email: data.email || null,
        stakeholderGroupId: data.stakeholderGroupId || null,
        linkedInitiativeId: data.linkedInitiativeId || null,
        influenceLevel: data.influenceLevel,
        interestLevel: data.interestLevel,
        stance: data.stance,
        strategicPriority: data.strategicPriority,
        relationshipOwner: data.relationshipOwner || null,
        communicationPref: data.communicationPref || null,
        decisionRole: data.decisionRole || null,
        engagementStrategy: data.engagementStrategy || null,
        notes: data.notes || null,
      },
    });

    return NextResponse.json(stakeholder, { status: 201 });
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json({ error: error.errors }, { status: 400 });
    }
    console.error("Stakeholders POST error:", error);
    return NextResponse.json(
      { error: "Failed to create stakeholder" },
      { status: 500 }
    );
  }
}
