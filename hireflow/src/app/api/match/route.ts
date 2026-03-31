import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import { computeMatchScore } from "@/lib/match-score";
import { matchRequestSchema } from "@/lib/validators";
import { NextResponse } from "next/server";

export const runtime = "nodejs";
export const maxDuration = 120;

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

  const parsed = matchRequestSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Validation failed", details: parsed.error.flatten() },
      { status: 400 },
    );
  }

  const { jobDescription, applicationId } = parsed.data;

  const user = await prisma.user.findUnique({
    where: { id: session.user.id },
    select: { resumeText: true },
  });
  if (!user?.resumeText || user.resumeText.length < 40) {
    return NextResponse.json(
      { error: "Upload a resume first (Dashboard → Resume)." },
      { status: 400 },
    );
  }

  if (applicationId) {
    const app = await prisma.jobApplication.findFirst({
      where: { id: applicationId, userId: session.user.id },
    });
    if (!app) {
      return NextResponse.json({ error: "Application not found." }, { status: 404 });
    }
  }

  const result = await computeMatchScore(user.resumeText, jobDescription);

  if (applicationId) {
    await prisma.jobApplication.update({
      where: { id: applicationId },
      data: {
        matchScore: result.percent,
        matchSummary: result.summary,
        lastMatchAt: new Date(),
      },
    });
  }

  return NextResponse.json({
    percent: result.percent,
    summary: result.summary,
    resumeSkills: result.resumeSkills,
    semanticRaw: result.semanticRaw,
    boost: result.boost,
  });
}
