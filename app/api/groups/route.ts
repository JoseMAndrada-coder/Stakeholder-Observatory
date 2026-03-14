import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { z } from "zod";

const createSchema = z.object({
  name: z.string().min(1),
  description: z.string().optional(),
  owner: z.string().min(1),
  linkedInitiativeId: z.string().optional(),
});

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const initiativeId = searchParams.get("initiativeId");

    const groups = await prisma.stakeholderGroup.findMany({
      where: initiativeId ? { linkedInitiativeId: initiativeId } : undefined,
      include: {
        initiative: { select: { id: true, name: true } },
        stakeholders: {
          select: {
            id: true,
            name: true,
            title: true,
            stance: true,
            influenceLevel: true,
            strategicPriority: true,
          },
        },
        healthScoreSnapshots: {
          orderBy: { calculatedAt: "desc" },
          take: 1,
        },
        relationshipCoverages: {
          orderBy: { calculatedAt: "desc" },
          take: 1,
        },
        warnings: {
          where: { status: { in: ["open", "acknowledged"] } },
          select: { id: true, type: true, severity: true },
        },
      },
      orderBy: { name: "asc" },
    });

    return NextResponse.json(
      groups.map((g) => ({
        ...g,
        latestHealthScore: g.healthScoreSnapshots[0] ?? null,
        latestCoverage: g.relationshipCoverages[0] ?? null,
        healthScoreSnapshots: undefined,
        relationshipCoverages: undefined,
      }))
    );
  } catch (error) {
    console.error("Groups GET error:", error);
    return NextResponse.json(
      { error: "Failed to fetch groups" },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const data = createSchema.parse(body);

    const group = await prisma.stakeholderGroup.create({
      data: {
        name: data.name,
        description: data.description || null,
        owner: data.owner,
        linkedInitiativeId: data.linkedInitiativeId || null,
      },
    });

    return NextResponse.json(group, { status: 201 });
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json({ error: error.errors }, { status: 400 });
    }
    return NextResponse.json(
      { error: "Failed to create group" },
      { status: 500 }
    );
  }
}
