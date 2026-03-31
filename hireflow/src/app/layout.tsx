import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import { Providers } from "@/components/providers";
import Link from "next/link";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "HireFlow",
  description: "Private job search tracker",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col bg-zinc-50 text-zinc-950 dark:bg-black dark:text-zinc-50">
        <Providers>
          <header className="sticky top-0 z-10 border-b border-zinc-200 bg-white/80 backdrop-blur dark:border-zinc-800 dark:bg-zinc-950/70">
            <div className="mx-auto flex w-full max-w-5xl items-center justify-between px-4 py-3">
              <Link href="/" className="font-semibold tracking-tight">
                HireFlow
              </Link>
              <nav className="flex items-center gap-3 text-sm">
                <Link
                  href="/dashboard"
                  className="rounded-md px-2 py-1 hover:bg-zinc-100 dark:hover:bg-zinc-900"
                >
                  Dashboard
                </Link>
                <Link
                  href="/admin"
                  className="rounded-md px-2 py-1 hover:bg-zinc-100 dark:hover:bg-zinc-900"
                >
                  Admin
                </Link>
              </nav>
            </div>
          </header>
          <main className="flex flex-1 flex-col">{children}</main>
          <footer className="border-t border-zinc-200 bg-white dark:border-zinc-800 dark:bg-zinc-950">
            <div className="mx-auto w-full max-w-5xl px-4 py-6 text-xs text-zinc-500">
              Local-first. CAPTCHA/2FA steps are manual by design.
            </div>
          </footer>
        </Providers>
      </body>
    </html>
  );
}
