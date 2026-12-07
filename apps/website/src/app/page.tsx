import Link from 'next/link';
import { DEFAULT_ASSETS_MANIFEST } from '@page-avatar/assets';
import { getCoreInfo } from '@page-avatar/core';
import { getReactAdapterInfo } from '@page-avatar/react';

export default function HomePage() {
  const coreInfo = getCoreInfo();
  const reactInfo = getReactAdapterInfo();

  return (
    <div className="mx-auto max-w-6xl space-y-16 px-4 py-12 sm:px-6 sm:py-20">
      {/* Placeholder Hero Section */}
      <section className="space-y-6 text-center">
        <span className="inline-block rounded-full border border-indigo-500/30 bg-indigo-500/10 px-3 py-1 text-xs font-medium text-indigo-300">
          Phase 1 Foundation
        </span>
        <h1 className="text-4xl font-bold tracking-tight text-white sm:text-5xl">
          Interactive Mascot Library Ecosystem
        </h1>
        <p className="mx-auto max-w-2xl text-base text-slate-400 sm:text-lg">
          A framework-independent core with React and Vue 3 adapters. This landing page and
          playground shell are ready for Phase 2 core engine development.
        </p>
        <div className="flex flex-wrap justify-center gap-4">
          <Link
            href="/docs"
            className="rounded-lg bg-indigo-600 px-5 py-2.5 text-sm font-medium text-white transition-colors hover:bg-indigo-500"
          >
            Read Documentation
          </Link>
          <a
            href="#playground"
            className="rounded-lg border border-slate-700 px-5 py-2.5 text-sm font-medium text-slate-200 transition-colors hover:border-slate-500 hover:text-white"
          >
            View Playground Placeholder
          </a>
        </div>
      </section>

      {/* Placeholder Mascot Playground Section */}
      <section
        id="playground"
        className="rounded-2xl border border-dashed border-slate-700 bg-slate-900/50 p-8 text-center sm:p-12"
      >
        <h2 className="text-xl font-semibold text-white">Mascot Playground (Placeholder)</h2>
        <p className="mx-auto mt-2 max-w-xl text-sm text-slate-400">
          Interactive cursor tracking, facial expressions, and sprite-sheet previews will be
          implemented here in subsequent phases.
        </p>
      </section>

      {/* Workspace Packages Integration Verification */}
      <section className="space-y-4">
        <h2 className="text-lg font-semibold text-white">Connected Workspace Packages</h2>
        <div className="grid gap-4 sm:grid-cols-3">
          <div className="rounded-xl border border-slate-800 bg-slate-900/60 p-5">
            <div className="font-mono text-sm font-semibold text-indigo-300">{coreInfo.name}</div>
            <div className="mt-1 text-xs text-slate-400">
              v{coreInfo.version} &middot; {coreInfo.status}
            </div>
          </div>
          <div className="rounded-xl border border-slate-800 bg-slate-900/60 p-5">
            <div className="font-mono text-sm font-semibold text-indigo-300">
              {reactInfo.packageName}
            </div>
            <div className="mt-1 text-xs text-slate-400">
              v{reactInfo.version} &middot; core v{reactInfo.core.version}
            </div>
          </div>
          <div className="rounded-xl border border-slate-800 bg-slate-900/60 p-5">
            <div className="font-mono text-sm font-semibold text-indigo-300">
              {DEFAULT_ASSETS_MANIFEST.packageName}
            </div>
            <div className="mt-1 text-xs text-slate-400">
              v{DEFAULT_ASSETS_MANIFEST.version} &middot; {DEFAULT_ASSETS_MANIFEST.themes.length}{' '}
              themes
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
