import Link from 'next/link';

export default function DocsPage() {
  return (
    <div className="mx-auto max-w-4xl space-y-8 px-4 py-12 sm:px-6 sm:py-16">
      <div className="space-y-2">
        <h1 className="text-3xl font-bold tracking-tight text-white">Documentation</h1>
        <p className="text-slate-400">
          Placeholder documentation route for the Page Avatar monorepo.
        </p>
      </div>

      <section className="space-y-4 rounded-xl border border-slate-800 bg-slate-900/50 p-6">
        <h2 className="text-xl font-semibold text-white">Workspace Packages</h2>
        <ul className="list-inside list-disc space-y-2 text-sm text-slate-300">
          <li>
            <code className="text-indigo-300">@page-avatar/core</code> — Framework-independent
            mascot engine.
          </li>
          <li>
            <code className="text-indigo-300">@page-avatar/react</code> — React 18/19 integration.
          </li>
          <li>
            <code className="text-indigo-300">@page-avatar/vue</code> — Vue 3 integration.
          </li>
          <li>
            <code className="text-indigo-300">@page-avatar/assets</code> — Default mascot assets.
          </li>
        </ul>
      </section>

      <div>
        <Link href="/" className="text-sm text-indigo-400 hover:text-indigo-300">
          &larr; Back to Home
        </Link>
      </div>
    </div>
  );
}
