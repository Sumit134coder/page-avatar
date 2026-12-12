import type { Metadata } from 'next';
import Link from 'next/link';
import './globals.css';

export const metadata: Metadata = {
  title: 'Page Avatar — Interactive Mascot Ecosystem',
  description: 'Documentation and playground for the Page Avatar mascot library.',
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className="flex min-h-screen flex-col bg-slate-950 text-slate-100 antialiased">
        <header className="border-b border-slate-800 bg-slate-950/80 backdrop-blur">
          <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-4 sm:px-6">
            <Link href="/" className="text-lg font-semibold tracking-tight text-white">
              Page Avatar
            </Link>
            <nav className="flex items-center gap-6 text-sm text-slate-300">
              <Link href="/" className="transition-colors hover:text-white">
                Home
              </Link>
              <Link href="/docs" className="transition-colors hover:text-white">
                Docs
              </Link>
              <Link href="/integrations" className="transition-colors hover:text-white">
                Integrations
              </Link>
              <Link href="/dev-playground" className="transition-colors hover:text-white">
                Dev Playground
              </Link>
            </nav>
          </div>
        </header>

        <main className="flex-1">{children}</main>

        <footer className="border-t border-slate-800 py-8 text-center text-sm text-slate-400">
          <div className="mx-auto max-w-6xl px-4 sm:px-6">
            Page Avatar Monorepo &middot; Phase 1 Infrastructure
          </div>
        </footer>
      </body>
    </html>
  );
}
