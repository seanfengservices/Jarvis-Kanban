import type { Metadata } from "next";
import Link from "next/link";
import { Geist, Geist_Mono } from "next/font/google";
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
  title: "Jarvis Kanban",
  description: "A lightweight Kanban board + schedule tracker for tasks you give Jarvis.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className={`${geistSans.variable} ${geistMono.variable} antialiased bg-zinc-50 text-zinc-900`}>
        <header className="border-b border-zinc-200 bg-white">
          <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-4 py-3">
            <div className="text-sm font-semibold">Jarvis Kanban</div>
            <nav className="flex items-center gap-2 text-sm">
              <Link className="rounded-md px-3 py-2 hover:bg-zinc-100" href="/">
                Board
              </Link>
              <Link
                className="rounded-md px-3 py-2 hover:bg-zinc-100"
                href="/schedule"
              >
                Schedule
              </Link>
            </nav>
          </div>
        </header>

        <main className="mx-auto max-w-6xl px-4 py-8">{children}</main>
      </body>
    </html>
  );
}
