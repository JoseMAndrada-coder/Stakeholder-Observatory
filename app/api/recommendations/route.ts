import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const status = searchParams.get("status") ?? "open";

    const recommendations = await prisma.recommendation.findMany({
      where: { status },
      include: {
        stakeholder: { select: { id: true, name: true, title: true } },
        stakeholderGroup: { select: { id: true, name: true } },
        initiative: { select: { id: true, name: true } },
      },
      orderBy: [{ priority: "desc" }, { createdAt: "desc" }],
    });

    return NextResponse.json(recommendations);
  } catch (error) {
    console.error("Recommendations GET error:", error);
    return NextResponse.json(
      { error: "Failed to fetch recommendations" },
      { status: 500 }
    );
  }
}

export async function PATCH(request: NextRequest) {
  try {
    const body = await request.json();
    const { id, status } = body;

    const recommendation = await prisma.recommendation.update({
      where: { id },
      data: { status },
    });

    return NextResponse.json(recommendation);
  } catch (error) {
    console.error("Recommendation PATCH error:", error);
    return NextResponse.json(
      { error: "Failed to update recommendation" },
      { status: 500 }
    );
  }
}
