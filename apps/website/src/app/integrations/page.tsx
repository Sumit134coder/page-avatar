'use client';

import { useEffect, useRef, useState } from 'react';
import { createMascot, type MascotExpression, type MascotInstance } from '@page-avatar/core';
import { Mascot, useMascot, type MascotHandle } from '@page-avatar/react';
import { DEFAULT_MASCOT_EXPRESSIONS, DEFAULT_MASCOT_IMAGES } from '@page-avatar/assets';

function CodeBlock({ title, code }: { title: string; code: string }) {
  const [copied, setCopied] = useState(false);

  const handleCopy = () => {
    void navigator.clipboard?.writeText(code);
    setCopied(true);
    setTimeout(() => setCopied(false), 1500);
  };

  return (
    <div className="overflow-hidden rounded-xl border border-slate-800 bg-slate-950">
      <div className="flex items-center justify-between border-b border-slate-800 bg-slate-900/70 px-4 py-2">
        <span className="font-mono text-xs text-slate-400">{title}</span>
        <button
          type="button"
          onClick={handleCopy}
          className="rounded border border-slate-700 px-2 py-0.5 text-xs text-slate-300 hover:border-slate-500 hover:text-white"
        >
          {copied ? 'Copied' : 'Copy'}
        </button>
      </div>
      <pre className="overflow-x-auto p-4 font-mono text-xs leading-relaxed text-slate-200">
        <code>{code}</code>
      </pre>
    </div>
  );
}

const VANILLA_SNIPPET = `import { createMascot } from '@page-avatar/core';
import { DEFAULT_MASCOT_IMAGES, DEFAULT_MASCOT_EXPRESSIONS } from '@page-avatar/assets';

const mascot = createMascot({
  target: '#mascot',
  tracking: { enabled: true },
  renderer: { type: 'images', images: DEFAULT_MASCOT_IMAGES },
  expressions: { default: 'neutral', assets: DEFAULT_MASCOT_EXPRESSIONS },
  blink: { enabled: true, interval: [3000, 6000], duration: 150 },
});

mascot.start();
mascot.setExpression('happy');
mascot.blink();`;

const REACT_COMPONENT_SNIPPET = `import { useRef } from 'react';
import { Mascot, type MascotHandle } from '@page-avatar/react';

export function App() {
  const ref = useRef<MascotHandle>(null);
  return (
    <>
      <Mascot ref={ref} expression="happy" width={140} config={{ tracking: { enabled: true } }} />
      <button onClick={() => ref.current?.blink()}>Blink</button>
    </>
  );
}`;

const REACT_HOOK_SNIPPET = `import { useMascot } from '@page-avatar/react';

export function MascotController() {
  const { ref, state, setExpression, blink } = useMascot({
    tracking: { enabled: true },
    blink: { enabled: true },
  });

  return (
    <div>
      <div ref={ref} style={{ width: 140, height: 140 }} />
      <button onClick={() => setExpression('surprised', { duration: 1500 })}>Surprised</button>
      <button onClick={() => blink()}>Blink</button>
      <span>{state.direction} / {state.expression}</span>
    </div>
  );
}`;

const VUE_COMPONENT_SNIPPET = `<script setup lang="ts">
import { ref } from 'vue';
import { Mascot, type MascotHandle } from '@page-avatar/vue';

const mascotRef = ref<MascotHandle | null>(null);
</script>

<template>
  <Mascot ref="mascotRef" :config="{ tracking: { enabled: true } }" expression="happy" :width="140" />
  <button @click="mascotRef?.blink()">Blink</button>
</template>`;

const VUE_COMPOSABLE_SNIPPET = `<script setup lang="ts">
import { useMascot } from '@page-avatar/vue';

const { mascotRef, state, setExpression, blink } = useMascot({
  tracking: { enabled: true },
  blink: { enabled: true },
});
</script>

<template>
  <div ref="mascotRef" style="width: 140px; height: 140px" />
  <button @click="setExpression('happy')">Happy</button>
  <button @click="blink()">Blink</button>
  <span>{{ state.direction }} / {{ state.expression }}</span>
</template>`;

export default function IntegrationsPage() {
  // 1. Live Vanilla JS Demo
  const vanillaInstanceRef = useRef<MascotInstance | null>(null);
  const [vanillaState, setVanillaState] = useState({ direction: 'center', expression: 'neutral' });

  useEffect(() => {
    const mascot = createMascot({
      target: '#vanilla-mascot-demo',
      tracking: { enabled: true, thresholdX: 40, thresholdY: 40 },
      renderer: { type: 'images', images: DEFAULT_MASCOT_IMAGES, width: 140, height: 140 },
      expressions: { default: 'neutral', assets: DEFAULT_MASCOT_EXPRESSIONS },
      blink: { enabled: true, interval: [3000, 5000], duration: 150 },
    });

    const sync = () => {
      const s = mascot.getState();
      setVanillaState({ direction: s.direction, expression: s.expression });
    };
    mascot.on('directionChange', sync);
    mascot.on('expressionChange', sync);
    mascot.start();
    vanillaInstanceRef.current = mascot;

    return () => {
      mascot.destroy();
      vanillaInstanceRef.current = null;
    };
  }, []);

  // 2. Live React <Mascot /> Component + Imperative Ref Demo
  const reactMascotRef = useRef<MascotHandle | null>(null);
  const [reactExpression, setReactExpression] = useState<MascotExpression>('happy');

  // 3. Live React useMascot() Hook Demo
  const {
    ref: hookRef,
    state: hookState,
    setExpression: setHookExpression,
    blink: hookBlink,
  } = useMascot({
    tracking: { enabled: true, thresholdX: 40, thresholdY: 40 },
    renderer: { type: 'images', images: DEFAULT_MASCOT_IMAGES, width: 140, height: 140 },
    expressions: { default: 'neutral', assets: DEFAULT_MASCOT_EXPRESSIONS },
    blink: { enabled: true, interval: [3000, 5500], duration: 150 },
  });

  return (
    <div className="mx-auto max-w-6xl space-y-12 px-4 py-12 sm:px-6">
      <div className="space-y-3">
        <span className="inline-block rounded-full border border-indigo-500/30 bg-indigo-500/10 px-3 py-1 text-xs font-medium text-indigo-300">
          Phase 4 · Framework Integrations
        </span>
        <h1 className="text-3xl font-bold tracking-tight text-white">
          Vanilla JS, React &amp; Vue 3 Integrations
        </h1>
        <p className="max-w-2xl text-sm text-slate-400">
          All integrations wrap the same <code className="text-indigo-300">@page-avatar/core</code>{' '}
          engine with zero duplicated tracking or animation logic and full SSR compatibility.
        </p>
      </div>

      {/* Installation */}
      <section className="space-y-4">
        <h2 className="text-xl font-semibold text-white">Installation</h2>
        <div className="grid gap-4 md:grid-cols-3">
          <CodeBlock
            title="Vanilla JS / TS"
            code="pnpm add @page-avatar/core @page-avatar/assets"
          />
          <CodeBlock title="React 18 / 19" code="pnpm add @page-avatar/react @page-avatar/core" />
          <CodeBlock title="Vue 3.4+" code="pnpm add @page-avatar/vue @page-avatar/core" />
        </div>
      </section>

      {/* Live Demos */}
      <section className="space-y-6">
        <h2 className="text-xl font-semibold text-white">Live Interactive Demos</h2>
        <div className="grid gap-6 lg:grid-cols-3">
          {/* Vanilla JS */}
          <div className="flex flex-col items-center space-y-4 rounded-2xl border border-slate-800 bg-slate-900/60 p-6">
            <div className="text-sm font-semibold text-amber-300">Vanilla JS (CSS Selector)</div>
            <div id="vanilla-mascot-demo" className="h-[140px] w-[140px]" />
            <div className="font-mono text-xs text-slate-300">
              {vanillaState.direction} · {vanillaState.expression}
            </div>
            <div className="flex flex-wrap justify-center gap-2">
              <button
                type="button"
                onClick={() => vanillaInstanceRef.current?.setExpression('happy')}
                className="rounded-lg border border-slate-700 bg-slate-950 px-2.5 py-1 text-xs text-slate-200 hover:border-slate-500"
              >
                Happy
              </button>
              <button
                type="button"
                onClick={() =>
                  vanillaInstanceRef.current?.setExpression('surprised', { duration: 1500 })
                }
                className="rounded-lg border border-slate-700 bg-slate-950 px-2.5 py-1 text-xs text-slate-200 hover:border-slate-500"
              >
                Surprised (1.5s)
              </button>
              <button
                type="button"
                onClick={() => vanillaInstanceRef.current?.blink()}
                className="rounded-lg border border-slate-700 bg-slate-950 px-2.5 py-1 text-xs text-slate-200 hover:border-slate-500"
              >
                Blink
              </button>
            </div>
          </div>

          {/* React Component */}
          <div className="flex flex-col items-center space-y-4 rounded-2xl border border-slate-800 bg-slate-900/60 p-6">
            <div className="text-sm font-semibold text-indigo-300">
              React &lt;Mascot /&gt; + Ref
            </div>
            <Mascot
              ref={reactMascotRef}
              expression={reactExpression}
              width={140}
              height={140}
              config={{
                tracking: { enabled: true, thresholdX: 40, thresholdY: 40 },
                renderer: { type: 'images', images: DEFAULT_MASCOT_IMAGES },
                expressions: { default: 'neutral', assets: DEFAULT_MASCOT_EXPRESSIONS },
                blink: { enabled: true, interval: [3000, 5500], duration: 150 },
              }}
            />
            <div className="font-mono text-xs text-slate-300">prop: {reactExpression}</div>
            <div className="flex flex-wrap justify-center gap-2">
              <button
                type="button"
                onClick={() => setReactExpression('happy')}
                className="rounded-lg border border-slate-700 bg-slate-950 px-2.5 py-1 text-xs text-slate-200 hover:border-slate-500"
              >
                Happy
              </button>
              <button
                type="button"
                onClick={() => setReactExpression('love')}
                className="rounded-lg border border-slate-700 bg-slate-950 px-2.5 py-1 text-xs text-slate-200 hover:border-slate-500"
              >
                Love
              </button>
              <button
                type="button"
                onClick={() => reactMascotRef.current?.blink({ count: 2 })}
                className="rounded-lg border border-slate-700 bg-slate-950 px-2.5 py-1 text-xs text-slate-200 hover:border-slate-500"
              >
                Double Blink
              </button>
            </div>
          </div>

          {/* React Hook */}
          <div className="flex flex-col items-center space-y-4 rounded-2xl border border-slate-800 bg-slate-900/60 p-6">
            <div className="text-sm font-semibold text-emerald-300">React useMascot() Hook</div>
            <div ref={hookRef} className="h-[140px] w-[140px]" />
            <div className="font-mono text-xs text-slate-300">
              {hookState.direction} · {hookState.expression}
              {hookState.isBlinking ? ' (blinking)' : ''}
            </div>
            <div className="flex flex-wrap justify-center gap-2">
              <button
                type="button"
                onClick={() => setHookExpression('excited')}
                className="rounded-lg border border-slate-700 bg-slate-950 px-2.5 py-1 text-xs text-slate-200 hover:border-slate-500"
              >
                Excited
              </button>
              <button
                type="button"
                onClick={() => setHookExpression('thinking')}
                className="rounded-lg border border-slate-700 bg-slate-950 px-2.5 py-1 text-xs text-slate-200 hover:border-slate-500"
              >
                Thinking
              </button>
              <button
                type="button"
                onClick={() => hookBlink()}
                className="rounded-lg border border-slate-700 bg-slate-950 px-2.5 py-1 text-xs text-slate-200 hover:border-slate-500"
              >
                Blink
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* Code Examples */}
      <section className="space-y-6">
        <h2 className="text-xl font-semibold text-white">Code Snippets</h2>
        <div className="grid gap-6 lg:grid-cols-2">
          <CodeBlock title="Vanilla JS — createMascot" code={VANILLA_SNIPPET} />
          <CodeBlock title="React — <Mascot /> Component & Ref" code={REACT_COMPONENT_SNIPPET} />
          <CodeBlock title="React — useMascot() Hook" code={REACT_HOOK_SNIPPET} />
          <CodeBlock title="Vue 3 — <Mascot /> Component" code={VUE_COMPONENT_SNIPPET} />
          <CodeBlock title="Vue 3 — useMascot() Composable" code={VUE_COMPOSABLE_SNIPPET} />
        </div>
      </section>

      {/* API Consistency Matrix */}
      <section className="space-y-4">
        <h2 className="text-xl font-semibold text-white">Cross-Framework API Consistency</h2>
        <div className="overflow-x-auto rounded-xl border border-slate-800">
          <table className="w-full text-left text-xs text-slate-300">
            <thead className="bg-slate-900 text-slate-200">
              <tr>
                <th className="px-4 py-3">Capability</th>
                <th className="px-4 py-3">Vanilla (@page-avatar/core)</th>
                <th className="px-4 py-3">React (@page-avatar/react)</th>
                <th className="px-4 py-3">Vue 3 (@page-avatar/vue)</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800 bg-slate-950">
              <tr>
                <td className="px-4 py-2.5 font-medium text-white">Initialization</td>
                <td className="px-4 py-2.5 font-mono">createMascot(config)</td>
                <td className="px-4 py-2.5 font-mono">&lt;Mascot /&gt; / useMascot()</td>
                <td className="px-4 py-2.5 font-mono">&lt;Mascot /&gt; / useMascot()</td>
              </tr>
              <tr>
                <td className="px-4 py-2.5 font-medium text-white">Expressions</td>
                <td className="px-4 py-2.5 font-mono">mascot.setExpression()</td>
                <td className="px-4 py-2.5 font-mono">expression prop / setExpression()</td>
                <td className="px-4 py-2.5 font-mono">expression prop / setExpression()</td>
              </tr>
              <tr>
                <td className="px-4 py-2.5 font-medium text-white">Blinking</td>
                <td className="px-4 py-2.5 font-mono">mascot.blink()</td>
                <td className="px-4 py-2.5 font-mono">ref.current.blink() / blink()</td>
                <td className="px-4 py-2.5 font-mono">mascotRef.blink() / blink()</td>
              </tr>
              <tr>
                <td className="px-4 py-2.5 font-medium text-white">Reactive State</td>
                <td className="px-4 py-2.5 font-mono">mascot.getState()</td>
                <td className="px-4 py-2.5 font-mono">state (useMascot)</td>
                <td className="px-4 py-2.5 font-mono">state (reactive)</td>
              </tr>
              <tr>
                <td className="px-4 py-2.5 font-medium text-white">SSR Safe</td>
                <td className="px-4 py-2.5">Browser-only init</td>
                <td className="px-4 py-2.5">Yes (useEffect)</td>
                <td className="px-4 py-2.5">Yes (onMounted)</td>
              </tr>
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
