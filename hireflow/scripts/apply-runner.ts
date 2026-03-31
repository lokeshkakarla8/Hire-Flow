/**
 * Local apply runner: opens the next PENDING queue URL in headed Chromium.
 * Run while the app DB is available (same DATABASE_URL as Next.js).
 *
 *   npm run apply:run
 *
 * Optional: HIREFLOW_USER_EMAIL=you@example.com in .env (defaults to first user in DB).
 */
import { config } from "dotenv";
config({ path: ".env" });

import { PrismaClient } from "@prisma/client";
import { chromium } from "playwright";
import * as readline from "readline";

const prisma = new PrismaClient();

async function main() {
  const email = process.env.HIREFLOW_USER_EMAIL?.trim();

  const user =
    email != null && email.length > 0
      ? await prisma.user.findUnique({ where: { email } })
      : await prisma.user.findFirst({ orderBy: { createdAt: "asc" } });

  if (!user) {
    console.error("No user found. Register in the app or set HIREFLOW_USER_EMAIL.");
    process.exit(1);
  }

  const browser = await chromium.launch({ headless: false });
  const page = await browser.newPage();

  let processed = 0;
  while (true) {
    const job =
      (await prisma.applyJob.findFirst({
        where: { userId: user.id, status: "PENDING" },
        orderBy: { createdAt: "asc" },
      })) ??
      (await prisma.applyJob.findFirst({
        where: { userId: user.id, status: { in: ["PAUSED_CAPTCHA", "PAUSED_2FA"] } },
        orderBy: { createdAt: "asc" },
      }));

    if (!job) break;

    await prisma.applyJob.update({
      where: { id: job.id },
      data: { status: "RUNNING", statusDetail: "Opened in browser (CLI)", lastError: null },
    });

    try {
      await page.goto(job.targetUrl, { waitUntil: "domcontentloaded", timeout: 120_000 });
    } catch (e) {
      const msg = e instanceof Error ? e.message : String(e);
      await prisma.applyJob.update({
        where: { id: job.id },
        data: { status: "FAILED", lastError: msg.slice(0, 2000) },
      });
      console.error("Navigation failed:", msg);
      processed += 1;
      continue;
    }

    console.log(`\n[${processed + 1}] ${job.targetUrl}`);
    console.log("  → Complete CAPTCHA / 2FA / application in the browser window.");
    console.log(
      "  → Press ENTER here to mark COMPLETED, or type: captcha | 2fa | fail | skip\n",
    );

    const answer = await new Promise<string>((resolve) => {
      const rl = readline.createInterface({ input: process.stdin, output: process.stdout });
      rl.question("> ", (v) => {
        rl.close();
        resolve((v ?? "").trim().toLowerCase());
      });
    });

    if (answer === "captcha") {
      await prisma.applyJob.update({
        where: { id: job.id },
        data: { status: "PAUSED_CAPTCHA", statusDetail: "Paused by CLI for CAPTCHA" },
      });
    } else if (answer === "2fa") {
      await prisma.applyJob.update({
        where: { id: job.id },
        data: { status: "PAUSED_2FA", statusDetail: "Paused by CLI for 2FA" },
      });
    } else if (answer === "fail") {
      await prisma.applyJob.update({
        where: { id: job.id },
        data: { status: "FAILED", lastError: "Marked failed by CLI" },
      });
    } else if (answer === "skip") {
      await prisma.applyJob.update({
        where: { id: job.id },
        data: { status: "PENDING", statusDetail: "Skipped; left pending" },
      });
    } else {
      await prisma.applyJob.update({
        where: { id: job.id },
        data: { status: "COMPLETED", statusDetail: "Completed via apply:run CLI" },
      });
    }

    processed += 1;
  }

  await browser.close();
  console.log(`Done. Processed ${processed} queue item(s).`);
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
