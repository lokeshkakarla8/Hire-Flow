import { auth } from "@/auth";
import { APPLY_STATUS } from "@/lib/apply-status";
import { prisma } from "@/lib/prisma";
import { applyQueueCreateSchema } from "@/lib/validators";
import { NextResponse } from "next/server";

export async function GET() {
  const session = await auth();
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const items = await prisma.applyJob.findMany({
    where: { userId: session.user.id },
    orderBy: { createdAt: "desc" },
    include: {
      jobApplication: { select: { company: true, role: true } },
    },
  });

  return NextResponse.json({ items });
}

export async function POST(request: Request) {
  const session = await auth();
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON" }, { status: 400 });
  }

  const parsed = applyQueueCreateSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Validation failed", details: parsed.error.flatten() },
      { status: 400 },
    );
  }

  const { targetUrl, jobApplicationId } = parsed.data;

  if (jobApplicationId) {
    const app = await prisma.jobApplication.findFirst({
      where: { id: jobApplicationId, userId: session.user.id },
    });
    if (!app) {
      return NextResponse.json({ error: "Application not found." }, { status: 404 });
    }
  }

  const item = await prisma.applyJob.create({
    data: {
      userId: session.user.id,
      targetUrl,
      jobApplicationId: jobApplicationId ?? null,
      status: APPLY_STATUS.PENDING,
    },
    include: {
      jobApplication: { select: { company: true, role: true } },
    },
  });

  return NextResponse.json({ item }, { status: 201 });
}

// Bulk enqueue from existing applications that have a URL.
export async function PUT() {
  const session = await auth();
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const apps = await prisma.jobApplication.findMany({
    where: { userId: session.user.id, url: { not: null } },
    select: { id: true, url: true },
    orderBy: { createdAt: "desc" },
  });

  const created: string[] = [];
  for (const a of apps) {
    if (!a.url) continue;
    const exists = await prisma.applyJob.findFirst({
      where: { userId: session.user.id, jobApplicationId: a.id },
      select: { id: true },
    });
    if (exists) continue;

    const row = await prisma.applyJob.create({
      data: {
        userId: session.user.id,
        jobApplicationId: a.id,
        targetUrl: a.url,
        status: APPLY_STATUS.PENDING,
      },
      select: { id: true },
    });
    created.push(row.id);
  }

  return NextResponse.json({ ok: true, createdCount: created.length });
}
