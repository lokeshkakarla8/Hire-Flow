import { auth } from "@/auth";
import { APPLY_STATUS } from "@/lib/apply-status";
import { prisma } from "@/lib/prisma";
import { applyQueuePatchSchema } from "@/lib/validators";
import { NextResponse } from "next/server";

type Params = { params: Promise<{ id: string }> };

export async function PATCH(request: Request, context: Params) {
  const session = await auth();
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { id } = await context.params;

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON" }, { status: 400 });
  }

  const parsed = applyQueuePatchSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Validation failed", details: parsed.error.flatten() },
      { status: 400 },
    );
  }

  const row = await prisma.applyJob.findFirst({
    where: { id, userId: session.user.id },
  });
  if (!row) {
    return NextResponse.json({ error: "Not found." }, { status: 404 });
  }

  const { action, message } = parsed.data;

  let status = row.status;
  let statusDetail: string | null = row.statusDetail;
  let lastError: string | null = row.lastError;

  switch (action) {
    case "pause_captcha":
      status = APPLY_STATUS.PAUSED_CAPTCHA;
      statusDetail = "Paused for CAPTCHA or manual step.";
      break;
    case "pause_2fa":
      status = APPLY_STATUS.PAUSED_2FA;
      statusDetail = "Paused for 2FA.";
      break;
    case "resume":
      status = APPLY_STATUS.PENDING;
      statusDetail = "Re-queued.";
      lastError = null;
      break;
    case "complete":
      status = APPLY_STATUS.COMPLETED;
      statusDetail = message ?? "Marked complete.";
      break;
    case "fail":
      status = APPLY_STATUS.FAILED;
      lastError = message ?? "Failed.";
      break;
    case "cancel":
      status = APPLY_STATUS.CANCELLED;
      statusDetail = "Cancelled.";
      break;
    default:
      break;
  }

  const updated = await prisma.applyJob.update({
    where: { id },
    data: { status, statusDetail, lastError },
    include: {
      jobApplication: { select: { company: true, role: true } },
    },
  });

  return NextResponse.json({ item: updated });
}
