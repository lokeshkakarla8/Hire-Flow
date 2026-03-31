import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import { clientIp, rateLimit } from "@/lib/rate-limit";
import { ALLOWED_RESUME_TYPES, assertResumeSize, extractTextFromBuffer } from "@/lib/resume-parse";
import { extractSkillHints } from "@/lib/skills-extract";
import { NextResponse } from "next/server";

export const runtime = "nodejs";
export const maxDuration = 120;

export async function POST(request: Request) {
  const session = await auth();
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const ip = clientIp(request.headers);
  const limited = rateLimit(`resume:${ip}`, 20, 60 * 60 * 1000);
  if (!limited.ok) {
    return NextResponse.json({ error: "Too many uploads. Try again later." }, { status: 429 });
  }

  const ct = request.headers.get("content-type") ?? "";
  if (!ct.includes("multipart/form-data")) {
    return NextResponse.json({ error: "Expected multipart form data" }, { status: 400 });
  }

  let form: FormData;
  try {
    form = await request.formData();
  } catch {
    return NextResponse.json({ error: "Invalid form data" }, { status: 400 });
  }

  const file = form.get("file");
  if (!file || !(file instanceof File)) {
    return NextResponse.json({ error: "Missing file field" }, { status: 400 });
  }

  const mime = file.type || "application/octet-stream";
  if (!ALLOWED_RESUME_TYPES.has(mime)) {
    return NextResponse.json(
      { error: "Only PDF or DOCX files are allowed." },
      { status: 400 },
    );
  }

  assertResumeSize(file.size);

  const buf = Buffer.from(await file.arrayBuffer());
  let text: string;
  try {
    text = await extractTextFromBuffer(buf, mime);
  } catch (e) {
    const msg = e instanceof Error ? e.message : "Could not read file.";
    return NextResponse.json({ error: msg }, { status: 400 });
  }

  if (text.length < 40) {
    return NextResponse.json(
      { error: "Extracted text is too short. Try another file." },
      { status: 400 },
    );
  }

  const skills = extractSkillHints(text);
  const firstLine =
    text
      .split(/\r?\n/)
      .map((l) => l.trim())
      .find((l) => l.length > 0) ?? "";
  const headline = firstLine.slice(0, 160);

  await prisma.user.update({
    where: { id: session.user.id },
    data: {
      resumeText: text,
      resumeFileName: file.name.slice(0, 255),
      skills: JSON.stringify(skills),
      headline: headline || null,
      resumeUpdatedAt: new Date(),
    },
  });

  return NextResponse.json({
    ok: true,
    headline,
    skills,
    chars: text.length,
  });
}
