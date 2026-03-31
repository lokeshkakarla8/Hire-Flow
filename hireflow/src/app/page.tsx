import Link from "next/link";

export default function Home() {
  return (
    <div className="flex flex-1 flex-col items-center justify-center gap-8 px-6 py-24">
      <div className="max-w-lg text-center">
        <h1 className="text-3xl font-semibold tracking-tight sm:text-4xl">HireFlow</h1>
        <p className="mt-3 text-lg text-zinc-600 dark:text-zinc-400">
          Resume upload (PDF/DOCX), local semantic matching (MiniLM-style), application pipeline, and an
          apply queue with a headed-browser CLI runner for CAPTCHA/2FA flows.
        </p>
      </div>
      <div className="flex flex-wrap items-center justify-center gap-4">
        <Link
          href="/login"
          className="rounded-full bg-zinc-900 px-6 py-3 text-sm font-medium text-white transition hover:bg-zinc-800 dark:bg-zinc-100 dark:text-zinc-900 dark:hover:bg-white"
        >
          Sign in
        </Link>
        <Link
          href="/register"
          className="rounded-full border border-zinc-300 px-6 py-3 text-sm font-medium hover:bg-zinc-100 dark:border-zinc-700 dark:hover:bg-zinc-800"
        >
          Create account
        </Link>
      </div>
    </div>
  );
}
