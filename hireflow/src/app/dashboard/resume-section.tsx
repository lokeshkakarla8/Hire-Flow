"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";

type Props = {
  headline: string | null;
  resumeUpdatedAt: string | null;
  skills: string[];
  charCount: number;
};

export function ResumeSection({ headline, resumeUpdatedAt, skills, charCount }: Props) {
  const router = useRouter();
  const [status, setStatus] = useState<string | null>(null);
  const [pending, setPending] = useState(false);

  async function onFile(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;
    setStatus(null);
    setPending(true);
    const fd = new FormData();
    fd.set("file", file);
    const res = await fetch("/api/resume", { method: "POST", body: fd });
    setPending(false);
    const data = (await res.json().catch(() => ({}))) as { error?: string; skills?: string[] };
    if (!res.ok) {
      setStatus(data.error ?? "Upload failed.");
      return;
    }
    setStatus("Resume saved and parsed.");
    router.refresh();
  }

  return (
    <section className="rounded-xl border border-zinc-200 bg-white p-6 dark:border-zinc-800 dark:bg-zinc-950">
      <h2 className="text-lg font-semibold">Resume</h2>
      <p className="mt-1 text-sm text-zinc-600 dark:text-zinc-400">
        PDF or DOCX, max 5 MB. Text is extracted locally; nothing is sent to a third party for parsing.
      </p>
      <div className="mt-4 flex flex-wrap items-center gap-3">
        <label className="cursor-pointer rounded-md border border-zinc-300 bg-zinc-50 px-4 py-2 text-sm font-medium hover:bg-zinc-100 dark:border-zinc-700 dark:bg-zinc-900 dark:hover:bg-zinc-800">
          {pending ? "Uploading…" : "Upload resume"}
          <input type="file" accept=".pdf,.docx,application/pdf,application/vnd.openxmlformats-officedocument.wordprocessingml.document" className="sr-only" onChange={onFile} disabled={pending} />
        </label>
        {resumeUpdatedAt ? (
          <span className="text-xs text-zinc-500">
            Last update: {new Date(resumeUpdatedAt).toLocaleString()}
          </span>
        ) : null}
      </div>
      {status ? <p className="mt-3 text-sm text-zinc-700 dark:text-zinc-300">{status}</p> : null}
      {charCount > 0 ? (
        <div className="mt-4 space-y-2 text-sm">
          {headline ? (
            <p>
              <span className="font-medium">Headline: </span>
              {headline}
            </p>
          ) : null}
          <p className="text-zinc-600 dark:text-zinc-400">
            {charCount.toLocaleString()} characters extracted
            {skills.length > 0 ? (
              <>
                {" "}
                · {skills.length} skill keywords detected
              </>
            ) : null}
          </p>
          {skills.length > 0 ? (
            <p className="flex flex-wrap gap-1.5">
              {skills.slice(0, 24).map((s) => (
                <span
                  key={s}
                  className="rounded-full bg-zinc-100 px-2 py-0.5 text-xs dark:bg-zinc-800"
                >
                  {s}
                </span>
              ))}
            </p>
          ) : null}
        </div>
      ) : (
        <p className="mt-4 text-sm text-amber-800 dark:text-amber-200">
          Upload a resume to enable semantic matching below.
        </p>
      )}
    </section>
  );
}
