import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const status = searchParams.get("status");
    const severity = searchParams.get("severity");

    const warnings = await prisma.warning.findMany({
      where: {
        ...(status ? { status } : { status: { in: ["open", "acknowledged"] } }),
        ...(severity ? { severity } : {}),
      },
      include: {
        stakeholder: { select: { id: true, name: true, title: true } },
        stakeholderGroup: { select: { id: true, name: true } },
        initiative: { select: { id: true, name: true } },
      },
      orderBy: [{ severity: "desc" }, { triggeredAt: "desc" }],
    });

    return NextResponse.json(warnings);
  } catch (error) {
    console.error("Warnings GET error:", error);
    return NextResponse.json(
      { error: "Failed to fetch warnings" },
      { status: 500 }
    );
  }
}

export async function PATCH(request: NextRequest) {
  try {
    const body = await request.json();
    const { id, status } = body;

    const warning = await prisma.warning.update({
      where: { id },
      data: {
        status,
        resolvedAt: status === "resolved" ? new Date() : null,
      },
    });

    return NextResponse.json(warning);
  } catch (error) {
    console.error("Warning PATCH error:", error);
    return NextResponse.json(
      { error: "Failed to update warning" },
      { status: 500 }
    );
  }
}
