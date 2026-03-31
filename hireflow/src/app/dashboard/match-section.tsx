"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";

type AppRow = { id: string; company: string; role: string };

type Props = {
  applications: AppRow[];
  hasResume: boolean;
};

export function MatchSection({ applications, hasResume }: Props) {
  const router = useRouter();
  const [jobDescription, setJobDescription] = useState("");
  const [applicationId, setApplicationId] = useState("");
  const [result, setResult] = useState<string | null>(null);
  const [percent, setPercent] = useState<number | null>(null);
  const [pending, setPending] = useState(false);

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setResult(null);
    setPercent(null);
    setPending(true);
    const res = await fetch("/api/match", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        jobDescription,
        applicationId: applicationId || undefined,
      }),
    });
    setPending(false);
    const data = (await res.json().catch(() => ({}))) as {
      error?: string;
      percent?: number;
      summary?: string;
    };
    if (!res.ok) {
      setResult(data.error ?? "Match failed.");
      return;
    }
    setPercent(data.percent ?? null);
    setResult(data.summary ?? "");
    router.refresh();
  }

  if (!hasResume) {
    return (
      <section className="rounded-xl border border-dashed border-zinc-300 p-6 text-sm text-zinc-500 dark:border-zinc-700">
        Match scoring appears after you upload a resume.
      </section>
    );
  }

  return (
    <section className="rounded-xl border border-zinc-200 bg-white p-6 dark:border-zinc-800 dark:bg-zinc-950">
      <h2 className="text-lg font-semibold">Match job description</h2>
      <p className="mt-1 text-sm text-zinc-600 dark:text-zinc-400">
        Local MiniLM-style embeddings + keyword overlap. Paste a full job description (20+ characters).
      </p>
      <form onSubmit={onSubmit} className="mt-4 space-y-3">
        <div>
          <label htmlFor="applicationId" className="block text-sm font-medium">
            Link to application (optional)
          </label>
          <select
            id="applicationId"
            value={applicationId}
            onChange={(e) => setApplicationId(e.target.value)}
            className="mt-1 w-full rounded-md border border-zinc-300 bg-white px-3 py-2 text-sm dark:border-zinc-700 dark:bg-zinc-900"
          >
            <option value="">— none —</option>
            {applications.map((a) => (
              <option key={a.id} value={a.id}>
                {a.company} — {a.role}
              </option>
            ))}
          </select>
        </div>
        <div>
          <label htmlFor="jd" className="block text-sm font-medium">
            Job description
          </label>
          <textarea
            id="jd"
            required
            minLength={20}
            rows={8}
            value={jobDescription}
            onChange={(e) => setJobDescription(e.target.value)}
            className="mt-1 w-full rounded-md border border-zinc-300 bg-white px-3 py-2 text-sm dark:border-zinc-700 dark:bg-zinc-900"
            placeholder="Paste the full posting from the job board…"
          />
        </div>
        <button
          type="submit"
          disabled={pending}
          className="rounded-md bg-zinc-900 px-4 py-2 text-sm font-medium text-white hover:bg-zinc-800 disabled:opacity-60 dark:bg-zinc-100 dark:text-zinc-900 dark:hover:bg-white"
        >
          {pending ? "Scoring… (first run may download the model)" : "Score match"}
        </button>
      </form>
      {percent != null ? (
        <p className="mt-4 text-2xl font-semibold tabular-nums">{percent}%</p>
      ) : null}
      {result ? <p className="mt-2 whitespace-pre-wrap text-sm text-zinc-700 dark:text-zinc-300">{result}</p> : null}
    </section>
  );
}
