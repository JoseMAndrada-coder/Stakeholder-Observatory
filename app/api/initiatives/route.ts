import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { z } from "zod";

const createSchema = z.object({
  name: z.string().min(1),
  description: z.string().optional(),
  status: z.enum(["active", "paused", "completed", "cancelled"]).default("active"),
  startDate: z.string().optional(),
  endDate: z.string().optional(),
  owner: z.string().min(1),
});

export async function GET() {
  try {
    const initiatives = await prisma.initiative.findMany({
      include: {
        stakeholderGroups: {
          select: { id: true, name: true },
        },
        stakeholders: {
          select: { id: true, name: true, stance: true, influenceLevel: true },
        },
        milestones: {
          orderBy: { dueDate: "asc" },
        },
        warnings: {
          where: { status: { in: ["open", "acknowledged"] } },
          select: { id: true, type: true, severity: true },
        },
        healthScoreSnapshots: {
          orderBy: { calculatedAt: "desc" },
          take: 1,
        },
      },
      orderBy: { createdAt: "desc" },
    });

    return NextResponse.json(
      initiatives.map((i) => ({
        ...i,
        latestHealthScore: i.healthScoreSnapshots[0] ?? null,
        healthScoreSnapshots: undefined,
      }))
    );
  } catch (error) {
    console.error("Initiatives GET error:", error);
    return NextResponse.json(
      { error: "Failed to fetch initiatives" },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const data = createSchema.parse(body);

    const initiative = await prisma.initiative.create({
      data: {
        name: data.name,
        description: data.description || null,
        status: data.status,
        startDate: data.startDate ? new Date(data.startDate) : null,
        endDate: data.endDate ? new Date(data.endDate) : null,
        owner: data.owner,
      },
    });

    return NextResponse.json(initiative, { status: 201 });
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json({ error: error.errors }, { status: 400 });
    }
    return NextResponse.json(
      { error: "Failed to create initiative" },
      { status: 500 }
    );
  }
}
