import "./globals.css";
import type { ReactNode } from "react";

export const metadata = {
  title: "MovieNight",
  description: "Group movie voting with vetoes"
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en">
      <body>
        <div className="min-h-screen">
          <header className="border-b border-slate-800 bg-slate-950">
            <div className="mx-auto flex max-w-5xl items-center justify-between px-4 py-4">
              <a href="/" className="text-xl font-semibold text-white">
                MovieNight
              </a>
              <a
                href="/create"
                className="rounded-md border border-slate-700 px-3 py-1 text-sm text-slate-200 hover:border-slate-500"
              >
                Create session
              </a>
            </div>
          </header>
          <main className="mx-auto max-w-5xl px-4 py-8">{children}</main>
        </div>
      </body>
    </html>
  );
}
