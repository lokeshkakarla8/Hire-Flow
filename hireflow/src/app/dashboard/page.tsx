import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import { redirect } from "next/navigation";
import Link from "next/link";
import { AddApplicationForm } from "./add-application-form";
import { signOutAction } from "./actions";
import { MatchSection } from "./match-section";
import { QueueSection } from "./queue-section";
import { ResumeSection } from "./resume-section";

function parseSkills(json: string | null): string[] {
  if (!json) return [];
  try {
    const v = JSON.parse(json) as unknown;
    return Array.isArray(v) ? v.filter((x): x is string => typeof x === "string") : [];
  } catch {
    return [];
  }
}

export default async function DashboardPage() {
  const session = await auth();
  if (!session?.user?.id) {
    redirect("/login");
  }

  const user = await prisma.user.findUnique({
    where: { id: session.user.id },
    select: {
      headline: true,
      resumeText: true,
      skills: true,
      resumeUpdatedAt: true,
    },
  });

  const applications = await prisma.jobApplication.findMany({
    where: { userId: session.user.id },
    orderBy: { updatedAt: "desc" },
  });

  const applyJobs = await prisma.applyJob.findMany({
    where: { userId: session.user.id },
    orderBy: { createdAt: "desc" },
    include: {
      jobApplication: { select: { company: true, role: true } },
    },
  });

  const skills = parseSkills(user?.skills ?? null);
  const charCount = user?.resumeText?.length ?? 0;
  const hasResume = charCount >= 40;

  const scoredApplications = applications
    .filter((a) => typeof a.matchScore === "number")
    .sort((a, b) => (b.matchScore ?? 0) - (a.matchScore ?? 0));

  return (
    <div className="mx-auto flex min-h-full w-full max-w-3xl flex-col gap-10 px-4 py-10">
      <header className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">Dashboard</h1>
          <p className="text-sm text-zinc-600 dark:text-zinc-400">
            Signed in as {session.user.email}
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          {(session.user.role === "SUPER_ADMIN" || session.user.role === "ADMIN") ? (
            <Link
              href="/admin"
              className="rounded-md border border-zinc-300 px-3 py-1.5 text-sm font-medium hover:bg-zinc-100 dark:border-zinc-700 dark:hover:bg-zinc-800"
            >
              Admin
            </Link>
          ) : null}
          <form action={signOutAction}>
            <button
              type="submit"
              className="rounded-md border border-zinc-300 px-3 py-1.5 text-sm font-medium hover:bg-zinc-100 dark:border-zinc-700 dark:hover:bg-zinc-800"
            >
              Sign out
            </button>
          </form>
        </div>
      </header>

      <ResumeSection
        headline={user?.headline ?? null}
        resumeUpdatedAt={user?.resumeUpdatedAt?.toISOString() ?? null}
        skills={skills}
        charCount={charCount}
      />

      <MatchSection
        hasResume={hasResume}
        applications={applications.map((a) => ({
          id: a.id,
          company: a.company,
          role: a.role,
        }))}
      />

      <AddApplicationForm />

      {scoredApplications.length > 0 ? (
        <section>
          <h2 className="mb-2 text-lg font-semibold">Best matches</h2>
          <p className="mb-4 text-sm text-zinc-600 dark:text-zinc-400">
            Based on your latest resume and the job descriptions you scored, these are the
            strongest matches first.
          </p>
          <ul className="divide-y divide-zinc-200 rounded-xl border border-zinc-200 dark:divide-zinc-800 dark:border-zinc-800">
            {scoredApplications.map((a) => (
              <li
                key={a.id}
                className="flex flex-col gap-1 px-4 py-4 sm:flex-row sm:items-center sm:justify-between"
              >
                <div>
                  <p className="font-medium">
                    {a.company} — {a.role}
                  </p>
                  <p className="text-sm text-zinc-600 dark:text-zinc-400">
                    Match {Math.round(a.matchScore ?? 0)}%
                    {a.url ? (
                      <>
                        {" · "}
                        <Link
                          href={a.url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="underline underline-offset-2"
                        >
                          listing
                        </Link>
                      </>
                    ) : null}
                  </p>
                  {a.matchSummary ? (
                    <p className="mt-1 max-w-prose text-xs text-zinc-500">{a.matchSummary}</p>
                  ) : null}
                </div>
              </li>
            ))}
          </ul>
        </section>
      ) : null}

      <section>
        <h2 className="mb-4 text-lg font-semibold">Your pipeline</h2>
        {applications.length === 0 ? (
          <p className="rounded-lg border border-dashed border-zinc-300 p-8 text-center text-sm text-zinc-500 dark:border-zinc-700">
            No applications yet. Add one above.
          </p>
        ) : (
          <ul className="divide-y divide-zinc-200 rounded-xl border border-zinc-200 dark:divide-zinc-800 dark:border-zinc-800">
            {applications.map((a) => (
              <li
                key={a.id}
                className="flex flex-col gap-1 px-4 py-4 sm:flex-row sm:items-center sm:justify-between"
              >
                <div>
                  <p className="font-medium">
                    {a.company} — {a.role}
                  </p>
                  <p className="text-sm text-zinc-600 dark:text-zinc-400">
                    {a.status}
                    {a.matchScore != null ? (
                      <> · Match: {Math.round(a.matchScore)}%</>
                    ) : null}
                    {a.url ? (
                      <>
                        {" · "}
                        <Link
                          href={a.url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="underline underline-offset-2"
                        >
                          listing
                        </Link>
                      </>
                    ) : null}
                  </p>
                  {a.matchSummary ? (
                    <p className="mt-1 max-w-prose text-xs text-zinc-500">{a.matchSummary}</p>
                  ) : null}
                  {a.notes ? (
                    <p className="mt-1 max-w-prose text-sm text-zinc-500">{a.notes}</p>
                  ) : null}
                </div>
              </li>
            ))}
          </ul>
        )}
      </section>

      <QueueSection
        applicationOptions={applications.map((a) => ({
          id: a.id,
          label: `${a.company} — ${a.role}`,
        }))}
        initialItems={applyJobs.map((q) => ({
          id: q.id,
          targetUrl: q.targetUrl,
          status: q.status,
          statusDetail: q.statusDetail,
          lastError: q.lastError,
          jobApplication: q.jobApplication,
        }))}
      />
    </div>
  );
}
