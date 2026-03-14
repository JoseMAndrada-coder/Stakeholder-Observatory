import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { z } from "zod";

const createSchema = z.object({
  stakeholderId: z.string().min(1),
  date: z.string(),
  channel: z.enum(["meeting", "email", "slack", "teams", "call", "workshop", "informal"]),
  type: z.enum([
    "one_to_one",
    "team_meeting",
    "steering_committee",
    "workshop",
    "update",
    "escalation",
    "check_in",
  ]),
  summary: z.string().min(1),
  sentiment: z.enum(["positive", "neutral", "mixed", "negative"]).default("neutral"),
  engagementQuality: z.enum(["low", "medium", "high"]).default("medium"),
  commitmentsMade: z.string().optional(),
  followUpDate: z.string().optional(),
  followUpStatus: z
    .enum(["none", "pending", "completed", "overdue"])
    .default("none"),
  meetingOutcome: z.string().optional(),
  keyTopics: z.array(z.string()).optional().default([]),
});

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const stakeholderId = searchParams.get("stakeholderId");
    const limit = parseInt(searchParams.get("limit") ?? "50");

    const interactions = await prisma.interaction.findMany({
      where: stakeholderId ? { stakeholderId } : undefined,
      include: {
        stakeholder: {
          select: { id: true, name: true, title: true },
        },
      },
      orderBy: { date: "desc" },
      take: limit,
    });

    return NextResponse.json(interactions);
  } catch (error) {
    console.error("Interactions GET error:", error);
    return NextResponse.json(
      { error: "Failed to fetch interactions" },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const data = createSchema.parse(body);

    const interaction = await prisma.interaction.create({
      data: {
        stakeholderId: data.stakeholderId,
        date: new Date(data.date),
        channel: data.channel,
        type: data.type,
        summary: data.summary,
        sentiment: data.sentiment,
        engagementQuality: data.engagementQuality,
        commitmentsMade: data.commitmentsMade || null,
        followUpDate: data.followUpDate ? new Date(data.followUpDate) : null,
        followUpStatus: data.followUpStatus,
        meetingOutcome: data.meetingOutcome || null,
        keyTopics: data.keyTopics,
      },
      include: {
        stakeholder: {
          select: { id: true, name: true, title: true },
        },
      },
    });

    return NextResponse.json(interaction, { status: 201 });
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json({ error: error.errors }, { status: 400 });
    }
    console.error("Interactions POST error:", error);
    return NextResponse.json(
      { error: "Failed to create interaction" },
      { status: 500 }
    );
  }
}
