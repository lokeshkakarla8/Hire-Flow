"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";

type Item = {
  id: string;
  targetUrl: string;
  status: string;
  statusDetail: string | null;
  lastError: string | null;
  jobApplication: { company: string; role: string } | null;
};

type Props = {
  initialItems: Item[];
  applicationOptions: { id: string; label: string }[];
};

export function QueueSection({ initialItems, applicationOptions }: Props) {
  const router = useRouter();
  const [targetUrl, setTargetUrl] = useState("");
  const [jobApplicationId, setJobApplicationId] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [pending, setPending] = useState(false);
  const [bulkPending, setBulkPending] = useState(false);

  async function enqueue(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setPending(true);
    const res = await fetch("/api/apply-queue", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        targetUrl,
        jobApplicationId: jobApplicationId || undefined,
      }),
    });
    setPending(false);
    const data = (await res.json().catch(() => ({}))) as { error?: string };
    if (!res.ok) {
      setError(data.error ?? "Could not enqueue.");
      return;
    }
    setTargetUrl("");
    setJobApplicationId("");
    router.refresh();
  }

  async function patch(
    id: string,
    action: "pause_captcha" | "pause_2fa" | "resume" | "complete" | "cancel",
  ) {
    const res = await fetch(`/api/apply-queue/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action }),
    });
    if (!res.ok) {
      const data = (await res.json().catch(() => ({}))) as { error?: string };
      setError(data.error ?? "Action failed.");
      return;
    }
    router.refresh();
  }

  async function bulkEnqueueFromApps() {
    setError(null);
    setBulkPending(true);
    const res = await fetch("/api/apply-queue", { method: "PUT" });
    setBulkPending(false);
    const data = (await res.json().catch(() => ({}))) as { error?: string };
    if (!res.ok) {
      setError(data.error ?? "Bulk enqueue failed.");
      return;
    }
    router.refresh();
  }

  return (
    <section className="rounded-xl border border-zinc-200 bg-white p-6 dark:border-zinc-800 dark:bg-zinc-950">
      <h2 className="text-lg font-semibold">Apply queue</h2>
      <p className="mt-1 text-sm text-zinc-600 dark:text-zinc-400">
        Enqueue URLs, then run <code className="rounded bg-zinc-100 px-1 text-xs dark:bg-zinc-800">npm run apply:run</code> in
        a terminal (headed browser). Use the buttons below to pause CAPTCHA/2FA or re-queue.
      </p>
      <form onSubmit={enqueue} className="mt-4 space-y-3">
        <div>
          <label htmlFor="targetUrl" className="block text-sm font-medium">
            Job posting URL
          </label>
          <input
            id="targetUrl"
            type="url"
            required
            value={targetUrl}
            onChange={(e) => setTargetUrl(e.target.value)}
            placeholder="https://"
            className="mt-1 w-full rounded-md border border-zinc-300 bg-white px-3 py-2 text-sm dark:border-zinc-700 dark:bg-zinc-900"
          />
        </div>
        <div>
          <label htmlFor="jobApplicationId" className="block text-sm font-medium">
            Link to application (optional)
          </label>
          <select
            id="jobApplicationId"
            value={jobApplicationId}
            onChange={(e) => setJobApplicationId(e.target.value)}
            className="mt-1 w-full rounded-md border border-zinc-300 bg-white px-3 py-2 text-sm dark:border-zinc-700 dark:bg-zinc-900"
          >
            <option value="">— none —</option>
            {applicationOptions.map((a) => (
              <option key={a.id} value={a.id}>
                {a.label}
              </option>
            ))}
          </select>
        </div>
        {error ? <p className="text-sm text-red-600 dark:text-red-400">{error}</p> : null}
        <button
          type="submit"
          disabled={pending}
          className="rounded-md bg-zinc-900 px-4 py-2 text-sm font-medium text-white hover:bg-zinc-800 disabled:opacity-60 dark:bg-zinc-100 dark:text-zinc-900 dark:hover:bg-white"
        >
          {pending ? "Adding…" : "Add to queue"}
        </button>
      </form>

      <div className="mt-4 flex flex-wrap items-center justify-between gap-2">
        <button
          type="button"
          onClick={() => void bulkEnqueueFromApps()}
          disabled={bulkPending}
          className="rounded-md border border-zinc-300 px-3 py-2 text-sm font-medium hover:bg-zinc-100 disabled:opacity-60 dark:border-zinc-700 dark:hover:bg-zinc-800"
        >
          {bulkPending ? "Bulk enqueuing…" : "Bulk enqueue from applications"}
        </button>
        <p className="text-xs text-zinc-500">
          Adds queue items for pipeline rows that already have a URL (skips duplicates).
        </p>
      </div>

      <ul className="mt-6 divide-y divide-zinc-200 rounded-lg border border-zinc-200 dark:divide-zinc-800 dark:border-zinc-800">
        {initialItems.length === 0 ? (
          <li className="p-4 text-sm text-zinc-500">Queue is empty.</li>
        ) : (
          initialItems.map((q) => (
            <li key={q.id} className="flex flex-col gap-2 p-4 sm:flex-row sm:items-start sm:justify-between">
              <div className="min-w-0">
                <p className="font-medium">
                  {q.jobApplication
                    ? `${q.jobApplication.company} — ${q.jobApplication.role}`
                    : "Custom URL"}
                </p>
                <a
                  href={q.targetUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="break-all text-sm text-zinc-600 underline dark:text-zinc-400"
                >
                  {q.targetUrl}
                </a>
                <p className="text-xs text-zinc-500">
                  {q.status}
                  {q.statusDetail ? ` — ${q.statusDetail}` : null}
                </p>
                {q.lastError ? <p className="text-xs text-red-600">{q.lastError}</p> : null}
              </div>
              <div className="flex flex-wrap gap-1.5">
                <button
                  type="button"
                  className="rounded border border-zinc-300 px-2 py-1 text-xs dark:border-zinc-600"
                  onClick={() => void patch(q.id, "pause_captcha")}
                >
                  Pause CAPTCHA
                </button>
                <button
                  type="button"
                  className="rounded border border-zinc-300 px-2 py-1 text-xs dark:border-zinc-600"
                  onClick={() => void patch(q.id, "pause_2fa")}
                >
                  Pause 2FA
                </button>
                <button
                  type="button"
                  className="rounded border border-zinc-300 px-2 py-1 text-xs dark:border-zinc-600"
                  onClick={() => void patch(q.id, "resume")}
                >
                  Re-queue
                </button>
                <button
                  type="button"
                  className="rounded border border-zinc-300 px-2 py-1 text-xs dark:border-zinc-600"
                  onClick={() => void patch(q.id, "complete")}
                >
                  Done
                </button>
                <button
                  type="button"
                  className="rounded border border-red-200 px-2 py-1 text-xs text-red-700 dark:border-red-900 dark:text-red-300"
                  onClick={() => void patch(q.id, "cancel")}
                >
                  Cancel
                </button>
              </div>
            </li>
          ))
        )}
      </ul>
    </section>
  );
}
