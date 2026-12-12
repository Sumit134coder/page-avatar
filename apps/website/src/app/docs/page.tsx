import Link from 'next/link';

export default function DocsPage() {
  return (
    <div className="mx-auto max-w-4xl space-y-10 px-4 py-12 sm:px-6 sm:py-16">
      <div className="space-y-2">
        <span className="inline-block rounded-full border border-indigo-500/30 bg-indigo-500/10 px-3 py-1 text-xs font-medium text-indigo-300">
          Documentation
        </span>
        <h1 className="text-3xl font-bold tracking-tight text-white">Page Avatar Documentation</h1>
        <p className="text-slate-400">
          Complete guide to installing, configuring, and integrating the Page Avatar mascot engine
          across Vanilla JS, React, and Vue 3.
        </p>
      </div>

      {/* Requirements & Installation */}
      <section className="space-y-4 rounded-xl border border-slate-800 bg-slate-900/50 p-6">
        <h2 className="text-xl font-semibold text-white">1. Installation &amp; Requirements</h2>
        <ul className="list-inside list-disc space-y-1 text-sm text-slate-300">
          <li>Node.js &gt;= 20.0.0</li>
          <li>
            React &gt;= 18.0.0 (for <code className="text-indigo-300">@page-avatar/react</code>)
          </li>
          <li>
            Vue &gt;= 3.4.0 (for <code className="text-indigo-300">@page-avatar/vue</code>)
          </li>
        </ul>
        <pre className="overflow-x-auto rounded-lg border border-slate-800 bg-slate-950 p-4 font-mono text-xs text-slate-200">
          {`# Vanilla JS / TypeScript
pnpm add @page-avatar/core

# React
pnpm add @page-avatar/react @page-avatar/core

# Vue 3
pnpm add @page-avatar/vue @page-avatar/core`}
        </pre>
      </section>

      {/* Packages */}
      <section className="space-y-4 rounded-xl border border-slate-800 bg-slate-900/50 p-6">
        <h2 className="text-xl font-semibold text-white">2. Workspace Packages</h2>
        <ul className="list-inside list-disc space-y-2 text-sm text-slate-300">
          <li>
            <code className="text-indigo-300">@page-avatar/core</code> — Framework-independent
            mascot engine (<code className="text-slate-200">createMascot</code>).
          </li>
          <li>
            <code className="text-indigo-300">@page-avatar/react</code> — React 18/19{' '}
            <code className="text-slate-200">&lt;Mascot /&gt;</code> component,{' '}
            <code className="text-slate-200">useMascot()</code> hook, and{' '}
            <code className="text-slate-200">MascotHandle</code> ref API.
          </li>
          <li>
            <code className="text-indigo-300">@page-avatar/vue</code> — Vue 3{' '}
            <code className="text-slate-200">&lt;Mascot /&gt;</code> component and{' '}
            <code className="text-slate-200">useMascot()</code> composable.
          </li>
          <li>
            <code className="text-indigo-300">@page-avatar/assets</code> — Default SVG mascot image
            maps and expression sets.
          </li>
        </ul>
      </section>

      {/* Configuration */}
      <section className="space-y-4 rounded-xl border border-slate-800 bg-slate-900/50 p-6">
        <h2 className="text-xl font-semibold text-white">3. Configuration Reference</h2>
        <div className="space-y-2 text-sm text-slate-300">
          <p>
            <strong className="text-white">target</strong>:{' '}
            <code className="text-indigo-300">HTMLElement | string</code> (CSS selector supported in
            Vanilla JS).
          </p>
          <p>
            <strong className="text-white">renderer</strong>:{' '}
            <code className="text-indigo-300">images</code> (9-direction images),{' '}
            <code className="text-indigo-300">spritesheet</code> (3&times;3 grid), or{' '}
            <code className="text-indigo-300">layered</code> (base, eyes, eyebrows, mouth,
            accessories).
          </p>
          <p>
            <strong className="text-white">tracking</strong>:{' '}
            <code className="text-indigo-300">enabled</code>,{' '}
            <code className="text-indigo-300">thresholdX</code>,{' '}
            <code className="text-indigo-300">thresholdY</code>,{' '}
            <code className="text-indigo-300">hysteresis</code>,{' '}
            <code className="text-indigo-300">smoothing</code>,{' '}
            <code className="text-indigo-300">transitionDuration</code>.
          </p>
          <p>
            <strong className="text-white">expressions</strong>:{' '}
            <code className="text-indigo-300">default</code>,{' '}
            <code className="text-indigo-300">fallback</code>,{' '}
            <code className="text-indigo-300">assets</code> (built-in: neutral, happy, sad,
            surprised, sleepy, thinking, angry, excited, confused, love + custom).
          </p>
          <p>
            <strong className="text-white">blink</strong>:{' '}
            <code className="text-indigo-300">enabled</code>,{' '}
            <code className="text-indigo-300">interval</code> (
            <code className="text-slate-200">[min, max]</code>),{' '}
            <code className="text-indigo-300">duration</code>,{' '}
            <code className="text-indigo-300">asset</code> /{' '}
            <code className="text-indigo-300">assets</code>.
          </p>
          <p>
            <strong className="text-white">idle</strong>:{' '}
            <code className="text-indigo-300">enabled</code>,{' '}
            <code className="text-indigo-300">timeout</code>,{' '}
            <code className="text-indigo-300">direction</code>,{' '}
            <code className="text-indigo-300">expression</code>,{' '}
            <code className="text-indigo-300">blinkOnIdle</code>.
          </p>
        </div>
      </section>

      {/* Lifecycle & Events */}
      <section className="space-y-4 rounded-xl border border-slate-800 bg-slate-900/50 p-6">
        <h2 className="text-xl font-semibold text-white">4. Lifecycle Methods &amp; Events</h2>
        <p className="text-sm text-slate-300">
          Instance methods: <code className="text-indigo-300">start()</code>,{' '}
          <code className="text-indigo-300">stop()</code>,{' '}
          <code className="text-indigo-300">destroy()</code>,{' '}
          <code className="text-indigo-300">updateConfig()</code>,{' '}
          <code className="text-indigo-300">setDirection()</code>,{' '}
          <code className="text-indigo-300">setExpression(expr, opts?)</code>,{' '}
          <code className="text-indigo-300">clearTemporaryExpression()</code>,{' '}
          <code className="text-indigo-300">blink(opts?)</code>,{' '}
          <code className="text-indigo-300">cancelAnimation()</code>,{' '}
          <code className="text-indigo-300">getState()</code>.
        </p>
        <p className="text-sm text-slate-300">
          Typed events: <code className="text-indigo-300">ready</code>,{' '}
          <code className="text-indigo-300">directionChange</code>,{' '}
          <code className="text-indigo-300">pointerMove</code>,{' '}
          <code className="text-indigo-300">expressionChange</code>,{' '}
          <code className="text-indigo-300">blinkStart</code>,{' '}
          <code className="text-indigo-300">blinkEnd</code>,{' '}
          <code className="text-indigo-300">idleStart</code>,{' '}
          <code className="text-indigo-300">idleEnd</code>,{' '}
          <code className="text-indigo-300">idleAnimationStart</code>,{' '}
          <code className="text-indigo-300">reaction</code>,{' '}
          <code className="text-indigo-300">animationStart</code>,{' '}
          <code className="text-indigo-300">animationEnd</code>,{' '}
          <code className="text-indigo-300">error</code>.
        </p>
      </section>

      {/* SSR & Troubleshooting */}
      <section className="space-y-4 rounded-xl border border-slate-800 bg-slate-900/50 p-6">
        <h2 className="text-xl font-semibold text-white">
          5. SSR Compatibility &amp; Troubleshooting
        </h2>
        <ul className="list-inside list-disc space-y-2 text-sm text-slate-300">
          <li>
            <strong>Next.js / Nuxt SSR:</strong> Both{' '}
            <code className="text-indigo-300">@page-avatar/react</code> and{' '}
            <code className="text-indigo-300">@page-avatar/vue</code> defer DOM initialization to{' '}
            <code className="text-slate-200">useEffect</code> /{' '}
            <code className="text-slate-200">onMounted</code> and render a deterministic container
            on the server to prevent hydration mismatches.
          </li>
          <li>
            <strong>Selector Not Found:</strong> Ensure the DOM element exists before calling{' '}
            <code className="text-slate-200">
              createMascot(&#123; target: &apos;#mascot&apos; &#125;)
            </code>
            .
          </li>
          <li>
            <strong>Strict Mode:</strong> React 18/19 Strict Mode double-invokes effects in
            development; the adapter automatically calls{' '}
            <code className="text-slate-200">destroy()</code> on cleanup and re-initializes cleanly.
          </li>
        </ul>
      </section>

      {/* Browser Support & Performance */}
      <section className="space-y-4 rounded-xl border border-slate-800 bg-slate-900/50 p-6">
        <h2 className="text-xl font-semibold text-white">6. Browser Support &amp; Performance</h2>
        <ul className="list-inside list-disc space-y-2 text-sm text-slate-300">
          <li>
            <strong>Supported Browsers:</strong> Modern Evergreen browsers (Chrome, Firefox, Safari,
            Edge) with Pointer Events and CSS Transitions support.
          </li>
          <li>
            <strong>Pointer Batching:</strong> Pointer events are batched with{' '}
            <code className="text-slate-200">requestAnimationFrame</code> with zero-allocation
            coordinate buffers.
          </li>
          <li>
            <strong>Tab Visibility:</strong> Automatic blinking pauses when{' '}
            <code className="text-slate-200">document.visibilityState === &apos;hidden&apos;</code>.
          </li>
          <li>
            <strong>Touch Devices:</strong> Set{' '}
            <code className="text-indigo-300">responsive.disableTrackingOnTouchOnly: true</code> to
            disable cursor tracking on coarse-only touchscreens while preserving tracking on devices
            with a fine pointer.
          </li>
        </ul>
      </section>

      <div className="flex items-center gap-6">
        <Link href="/integrations" className="text-sm text-indigo-400 hover:text-indigo-300">
          View Interactive Integrations &rarr;
        </Link>
        <Link href="/dev-playground" className="text-sm text-slate-400 hover:text-white">
          Open Dev Playground &rarr;
        </Link>
      </div>
    </div>
  );
}
