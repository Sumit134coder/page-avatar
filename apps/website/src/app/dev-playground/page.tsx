'use client';

import { useEffect, useRef, useState } from 'react';
import {
  createMascot,
  MASCOT_BUILTIN_EXPRESSIONS,
  MASCOT_DIRECTIONS,
  type ExpressionAsset,
  type MascotAnimationState,
  type MascotDirection,
  type MascotExpression,
  type MascotInstance,
} from '@page-avatar/core';

// TODO: Replace temporary inline SVG test assets with official mascot artwork from @page-avatar/assets once available.
const PUPIL_OFFSETS: Record<MascotDirection, [number, number]> = {
  'top-left': [-10, -10],
  top: [0, -12],
  'top-right': [10, -10],
  left: [-12, 0],
  center: [0, 0],
  right: [12, 0],
  'bottom-left': [-10, 10],
  bottom: [0, 12],
  'bottom-right': [10, 10],
};

function renderExpressionFeatures(expression: MascotExpression, px: number, py: number): string {
  const lx = 48 + px * 0.55;
  const ly = 60 + py * 0.55;
  const rx = 92 + px * 0.55;
  const ry = 60 + py * 0.55;

  let eyes = `
    <circle cx="48" cy="60" r="14" fill="#f8fafc" />
    <circle cx="92" cy="60" r="14" fill="#f8fafc" />
    <circle cx="${lx}" cy="${ly}" r="6.5" fill="#0f172a" />
    <circle cx="${rx}" cy="${ry}" r="6.5" fill="#0f172a" />
  `;
  let brows = '';
  let mouth =
    '<path d="M 52 94 Q 70 104 88 94" stroke="#94a3b8" stroke-width="4" stroke-linecap="round" fill="none" />';

  switch (expression) {
    case 'happy':
      mouth =
        '<path d="M 48 90 Q 70 112 92 90" stroke="#34d399" stroke-width="4.5" stroke-linecap="round" fill="none" />';
      break;
    case 'sad':
      brows =
        '<path d="M 36 42 L 58 48" stroke="#94a3b8" stroke-width="3.5" stroke-linecap="round" /><path d="M 104 42 L 82 48" stroke="#94a3b8" stroke-width="3.5" stroke-linecap="round" />';
      mouth =
        '<path d="M 52 102 Q 70 88 88 102" stroke="#60a5fa" stroke-width="4" stroke-linecap="round" fill="none" />';
      break;
    case 'surprised':
      eyes = `
        <circle cx="48" cy="58" r="16" fill="#f8fafc" />
        <circle cx="92" cy="58" r="16" fill="#f8fafc" />
        <circle cx="${lx}" cy="${ly - 2}" r="5.5" fill="#0f172a" />
        <circle cx="${rx}" cy="${ry - 2}" r="5.5" fill="#0f172a" />
      `;
      mouth = '<ellipse cx="70" cy="96" rx="10" ry="12" fill="#f472b6" />';
      break;
    case 'sleepy':
      eyes = `
        <path d="M 35 60 Q 48 68 61 60" stroke="#f8fafc" stroke-width="4" stroke-linecap="round" fill="none" />
        <path d="M 79 60 Q 92 68 105 60" stroke="#f8fafc" stroke-width="4" stroke-linecap="round" fill="none" />
      `;
      mouth = '<circle cx="70" cy="96" r="5" fill="#94a3b8" />';
      break;
    case 'thinking':
      brows =
        '<path d="M 36 44 Q 48 38 60 44" stroke="#fbbf24" stroke-width="3.5" stroke-linecap="round" fill="none" /><path d="M 80 46 L 104 46" stroke="#fbbf24" stroke-width="3.5" stroke-linecap="round" />';
      mouth =
        '<path d="M 56 96 L 84 94" stroke="#fbbf24" stroke-width="4" stroke-linecap="round" />';
      break;
    case 'angry':
      brows =
        '<path d="M 36 42 L 60 50" stroke="#f87171" stroke-width="4" stroke-linecap="round" /><path d="M 104 42 L 80 50" stroke="#f87171" stroke-width="4" stroke-linecap="round" />';
      mouth =
        '<path d="M 52 100 Q 70 86 88 100" stroke="#f87171" stroke-width="4" stroke-linecap="round" fill="none" />';
      break;
    case 'excited':
      eyes = `
        <circle cx="48" cy="58" r="15" fill="#fef08a" />
        <circle cx="92" cy="58" r="15" fill="#fef08a" />
        <circle cx="${lx}" cy="${ly}" r="7" fill="#0f172a" />
        <circle cx="${rx}" cy="${ry}" r="7" fill="#0f172a" />
      `;
      mouth = '<path d="M 46 88 Q 70 116 94 88 Z" fill="#f43f5e" />';
      break;
    case 'confused':
      brows =
        '<path d="M 36 46 Q 48 38 60 46" stroke="#c084fc" stroke-width="3.5" stroke-linecap="round" fill="none" /><path d="M 80 42 L 104 48" stroke="#c084fc" stroke-width="3.5" stroke-linecap="round" />';
      mouth =
        '<path d="M 52 96 Q 61 90 70 96 T 88 96" stroke="#c084fc" stroke-width="4" stroke-linecap="round" fill="none" />';
      break;
    case 'love':
      eyes = `
        <text x="48" y="67" text-anchor="middle" font-size="24" fill="#fb7185">&#10084;</text>
        <text x="92" y="67" text-anchor="middle" font-size="24" fill="#fb7185">&#10084;</text>
      `;
      mouth =
        '<path d="M 52 92 Q 70 108 88 92" stroke="#fb7185" stroke-width="4" stroke-linecap="round" fill="none" />';
      break;
    case 'wink':
      eyes = `
        <circle cx="48" cy="60" r="14" fill="#f8fafc" />
        <circle cx="${lx}" cy="${ly}" r="6.5" fill="#0f172a" />
        <path d="M 79 60 Q 92 50 105 60" stroke="#f8fafc" stroke-width="4" stroke-linecap="round" fill="none" />
      `;
      mouth =
        '<path d="M 52 92 Q 70 108 88 92" stroke="#38bdf8" stroke-width="4" stroke-linecap="round" fill="none" />';
      break;
    default:
      break;
  }

  return `${brows}${eyes}${mouth}`;
}

function createMascotSvgCell(
  direction: MascotDirection,
  expression: MascotExpression = 'neutral',
  ox = 0,
  oy = 0,
  accent = '#6366f1',
): string {
  const [px, py] = PUPIL_OFFSETS[direction];
  return `
    <g transform="translate(${ox}, ${oy})">
      <rect x="8" y="8" width="124" height="124" rx="28" fill="#1e293b" stroke="${accent}" stroke-width="3" />
      ${renderExpressionFeatures(expression, px, py)}
      <text x="70" y="124" text-anchor="middle" font-family="monospace" font-size="10" fill="#cbd5e1">${direction} · ${expression}</text>
    </g>
  `;
}

function buildNineImageDataUris(
  expression: MascotExpression = 'neutral',
): Record<MascotDirection, string> {
  const map = {} as Record<MascotDirection, string>;
  for (const dir of MASCOT_DIRECTIONS) {
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="140" height="140" viewBox="0 0 140 140">${createMascotSvgCell(dir, expression)}</svg>`;
    map[dir] = `data:image/svg+xml;utf8,${encodeURIComponent(svg)}`;
  }
  return map;
}

function buildSpriteSheetDataUri(
  expression: MascotExpression = 'neutral',
  accent = '#10b981',
): string {
  const cells = MASCOT_DIRECTIONS.map((dir, index) => {
    const col = index % 3;
    const row = Math.floor(index / 3);
    return createMascotSvgCell(dir, expression, col * 140, row * 140, accent);
  }).join('');
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="420" height="420" viewBox="0 0 420 420">${cells}</svg>`;
  return `data:image/svg+xml;utf8,${encodeURIComponent(svg)}`;
}

const ALL_EXPRESSIONS: MascotExpression[] = [...MASCOT_BUILTIN_EXPRESSIONS, 'wink'];
const TEMP_IMAGES = buildNineImageDataUris('neutral');
const TEMP_IMAGE_EXPRESSIONS: Record<string, ExpressionAsset> = Object.fromEntries(
  ALL_EXPRESSIONS.map((expr) => [expr, buildNineImageDataUris(expr)]),
);
const TEMP_SPRITESHEET = buildSpriteSheetDataUri('neutral');
const TEMP_SPRITESHEET_EXPRESSIONS: Record<string, string> = Object.fromEntries(
  ALL_EXPRESSIONS.map((expr) => [expr, buildSpriteSheetDataUri(expr)]),
);

export default function DevPlaygroundPage() {
  const imageTargetRef = useRef<HTMLDivElement | null>(null);
  const spriteTargetRef = useRef<HTMLDivElement | null>(null);
  const imageMascotRef = useRef<MascotInstance | null>(null);
  const spriteMascotRef = useRef<MascotInstance | null>(null);

  // Tracking & Transition state
  const [thresholdX, setThresholdX] = useState(40);
  const [thresholdY, setThresholdY] = useState(40);
  const [smoothing, setSmoothing] = useState(true);
  const [transitionDuration, setTransitionDuration] = useState(120);
  const [easing, setEasing] = useState('ease');
  const [reducedMotion, setReducedMotion] = useState(false);

  // Blink state
  const [autoBlink, setAutoBlink] = useState(true);
  const [blinkMin, setBlinkMin] = useState(2500);
  const [blinkMax, setBlinkMax] = useState(5000);
  const [blinkDuration, setBlinkDuration] = useState(150);

  // Idle state
  const [idleEnabled, setIdleEnabled] = useState(true);
  const [idleTimeout, setIdleTimeout] = useState(3000);
  const [idleDirection, setIdleDirection] = useState<MascotDirection>('center');
  const [idleExpression, setIdleExpression] = useState<MascotExpression | ''>('');
  const [blinkOnIdle, setBlinkOnIdle] = useState(false);

  // Live Telemetry
  const [imageDir, setImageDir] = useState<MascotDirection>('center');
  const [spriteDir, setSpriteDir] = useState<MascotDirection>('center');
  const [activeExpression, setActiveExpression] = useState<MascotExpression>('neutral');
  const [animationState, setAnimationState] = useState<MascotAnimationState>({
    active: false,
    type: null,
    name: null,
    priority: 0,
    startedAt: null,
    duration: null,
  });
  const [isBlinking, setIsBlinking] = useState(false);
  const [isIdle, setIsIdle] = useState(false);
  const [pointer, setPointer] = useState({ x: 0, y: 0 });
  const [events, setEvents] = useState<string[]>([]);

  useEffect(() => {
    if (!imageTargetRef.current || !spriteTargetRef.current) return;

    const pushLog = (entry: string) => {
      setEvents((prev) => [entry, ...prev].slice(0, 12));
    };

    const imageMascot = createMascot({
      target: imageTargetRef.current,
      tracking: { thresholdX: 40, thresholdY: 40, smoothing: true, transitionDuration: 120 },
      idle: { enabled: true, timeout: 3000, direction: 'center' },
      expressions: { default: 'neutral', assets: TEMP_IMAGE_EXPRESSIONS },
      blink: { enabled: true, interval: [2500, 5000], duration: 150 },
      animation: { duration: 180, easing: 'ease', reducedMotion: false },
      renderer: { type: 'images', images: TEMP_IMAGES, width: 140, height: 140 },
    });

    const spriteMascot = createMascot({
      target: spriteTargetRef.current,
      tracking: { thresholdX: 40, thresholdY: 40, smoothing: true, transitionDuration: 120 },
      idle: { enabled: true, timeout: 3000, direction: 'center' },
      expressions: { default: 'neutral' },
      blink: { enabled: true, interval: [2500, 5000], duration: 150 },
      animation: { duration: 180, easing: 'ease', reducedMotion: false },
      renderer: {
        type: 'spritesheet',
        src: TEMP_SPRITESHEET,
        frameWidth: 140,
        frameHeight: 140,
        expressions: TEMP_SPRITESHEET_EXPRESSIONS,
      },
    });

    imageMascot.on('directionChange', (dir) => {
      setImageDir(dir);
      pushLog(`[images] directionChange -> ${dir}`);
    });
    imageMascot.on('expressionChange', (expr, prev) => {
      setActiveExpression(expr);
      pushLog(`[images] expressionChange: ${prev} -> ${expr}`);
    });
    imageMascot.on('reaction', (expr, opts) => {
      pushLog(`[images] reaction: ${expr} (${opts.duration}ms)`);
    });
    imageMascot.on('animationStart', (anim) => {
      setAnimationState(anim);
    });
    imageMascot.on('animationEnd', (anim, completed) => {
      setAnimationState({ ...anim, active: false });
      pushLog(`[images] animationEnd: ${anim.name} (${completed ? 'done' : 'cancelled'})`);
    });
    imageMascot.on('blinkStart', () => {
      setIsBlinking(true);
    });
    imageMascot.on('blinkEnd', () => {
      setIsBlinking(false);
    });
    imageMascot.on('pointerMove', (pt) => {
      setPointer({ x: Math.round(pt.x), y: Math.round(pt.y) });
    });
    imageMascot.on('idleStart', (dir) => {
      setIsIdle(true);
      pushLog(`[images] idleStart -> ${dir}`);
    });
    imageMascot.on('idleEnd', () => {
      setIsIdle(false);
      pushLog('[images] idleEnd');
    });

    spriteMascot.on('directionChange', (dir) => {
      setSpriteDir(dir);
    });

    imageMascot.start();
    spriteMascot.start();

    imageMascotRef.current = imageMascot;
    spriteMascotRef.current = spriteMascot;

    return () => {
      imageMascot.destroy();
      spriteMascot.destroy();
      imageMascotRef.current = null;
      spriteMascotRef.current = null;
    };
  }, []);

  useEffect(() => {
    const update = {
      tracking: { thresholdX, thresholdY, smoothing, transitionDuration },
      idle: {
        enabled: idleEnabled,
        timeout: idleTimeout,
        direction: idleDirection,
        expression: idleExpression === '' ? undefined : idleExpression,
        blinkOnIdle,
      },
      blink: {
        enabled: autoBlink,
        interval: [blinkMin, Math.max(blinkMin, blinkMax)] as [number, number],
        duration: blinkDuration,
      },
      animation: {
        duration: transitionDuration,
        easing,
        reducedMotion,
      },
    };
    imageMascotRef.current?.updateConfig(update);
    spriteMascotRef.current?.updateConfig(update);
  }, [
    thresholdX,
    thresholdY,
    smoothing,
    transitionDuration,
    easing,
    reducedMotion,
    autoBlink,
    blinkMin,
    blinkMax,
    blinkDuration,
    idleEnabled,
    idleTimeout,
    idleDirection,
    idleExpression,
    blinkOnIdle,
  ]);

  const handleSetExpression = (expr: MascotExpression, duration?: number) => {
    imageMascotRef.current?.setExpression(expr, duration ? { duration } : undefined);
    spriteMascotRef.current?.setExpression(expr, duration ? { duration } : undefined);
  };

  const handleBlink = (count: 1 | 2) => {
    imageMascotRef.current?.blink({ count, duration: blinkDuration });
    spriteMascotRef.current?.blink({ count, duration: blinkDuration });
  };

  const handleCancelAnimation = () => {
    imageMascotRef.current?.cancelAnimation();
    spriteMascotRef.current?.cancelAnimation();
    imageMascotRef.current?.clearTemporaryExpression();
    spriteMascotRef.current?.clearTemporaryExpression();
  };

  return (
    <div className="mx-auto max-w-6xl space-y-10 px-4 py-10 sm:px-6">
      <div className="space-y-2">
        <span className="inline-block rounded-full border border-indigo-500/30 bg-indigo-500/10 px-3 py-1 text-xs font-medium text-indigo-300">
          Phase 3: Expression Engine &amp; Animation Playground
        </span>
        <h1 className="text-3xl font-bold tracking-tight text-white">Core Engine Dev Playground</h1>
        <p className="text-sm text-slate-400">
          Test independent direction tracking, 10 built-in + custom expressions, automatic &amp;
          manual blinking, temporary reactions, reduced motion, and idle behaviors.
        </p>
      </div>

      {/* Mascot Instances + Live State Inspector */}
      <div className="grid gap-6 lg:grid-cols-3">
        <div className="flex flex-col items-center justify-center rounded-2xl border border-slate-800 bg-slate-900/60 p-8">
          <div className="mb-4 text-sm font-semibold text-indigo-300">Nine-Image Mode</div>
          <div ref={imageTargetRef} className="h-[140px] w-[140px]" />
          <div className="mt-4 font-mono text-xs text-slate-300">Direction: {imageDir}</div>
        </div>

        <div className="flex flex-col items-center justify-center rounded-2xl border border-slate-800 bg-slate-900/60 p-8">
          <div className="mb-4 text-sm font-semibold text-emerald-300">
            Sprite-Sheet Mode (3&times;3)
          </div>
          <div ref={spriteTargetRef} className="h-[140px] w-[140px]" />
          <div className="mt-4 font-mono text-xs text-slate-300">Direction: {spriteDir}</div>
        </div>

        {/* Live State Inspector */}
        <div className="space-y-3 rounded-2xl border border-slate-800 bg-slate-900/60 p-6">
          <h2 className="text-base font-semibold text-white">Live State Inspector</h2>
          <div className="space-y-2 rounded-xl border border-slate-800 bg-slate-950 p-4 font-mono text-xs">
            <div className="flex justify-between">
              <span className="text-slate-400">Direction:</span>
              <span className="text-indigo-300">{imageDir}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-400">Expression:</span>
              <span className="text-emerald-300">{activeExpression}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-400">Animation:</span>
              <span className="text-amber-300">
                {animationState.active ? `${animationState.type}:${animationState.name}` : 'idle'}
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-400">Blinking:</span>
              <span className={isBlinking ? 'text-pink-400' : 'text-slate-300'}>
                {String(isBlinking)}
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-400">Idle:</span>
              <span className={isIdle ? 'text-amber-300' : 'text-slate-300'}>{String(isIdle)}</span>
            </div>
            <div className="flex justify-between border-t border-slate-800 pt-2">
              <span className="text-slate-400">Pointer (dx, dy):</span>
              <span className="text-slate-300">
                {pointer.x}, {pointer.y}
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Expression & Blink Controls */}
      <div className="grid gap-6 md:grid-cols-2">
        <div className="space-y-4 rounded-2xl border border-slate-800 bg-slate-900/60 p-6">
          <h2 className="text-base font-semibold text-white">Expressions &amp; Reactions</h2>

          <div className="flex flex-wrap gap-2">
            {ALL_EXPRESSIONS.map((expr) => (
              <button
                key={expr}
                type="button"
                onClick={() => handleSetExpression(expr)}
                className={`rounded-lg border px-3 py-1.5 text-xs font-medium transition ${
                  activeExpression === expr
                    ? 'border-indigo-400 bg-indigo-500/20 text-white'
                    : 'border-slate-700 bg-slate-950 text-slate-300 hover:border-slate-500'
                }`}
              >
                {expr}
              </button>
            ))}
          </div>

          <div className="space-y-2 border-t border-slate-800 pt-3">
            <div className="text-xs font-medium text-slate-400">Temporary Expression Reactions</div>
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => handleSetExpression('surprised', 1500)}
                className="rounded-lg border border-amber-500/40 bg-amber-500/10 px-3 py-1.5 text-xs text-amber-200 hover:bg-amber-500/20"
              >
                Surprised (1.5s)
              </button>
              <button
                type="button"
                onClick={() => handleSetExpression('love', 2000)}
                className="rounded-lg border border-pink-500/40 bg-pink-500/10 px-3 py-1.5 text-xs text-pink-200 hover:bg-pink-500/20"
              >
                Love (2.0s)
              </button>
              <button
                type="button"
                onClick={handleCancelAnimation}
                className="rounded-lg border border-slate-700 bg-slate-950 px-3 py-1.5 text-xs text-slate-300 hover:border-slate-500"
              >
                Cancel Active
              </button>
            </div>
          </div>

          <div className="space-y-3 border-t border-slate-800 pt-3">
            <div className="text-xs font-medium text-slate-400">Blinking Engine</div>
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => handleBlink(1)}
                className="rounded-lg border border-emerald-500/40 bg-emerald-500/10 px-3 py-1.5 text-xs text-emerald-200 hover:bg-emerald-500/20"
              >
                Single Blink
              </button>
              <button
                type="button"
                onClick={() => handleBlink(2)}
                className="rounded-lg border border-emerald-500/40 bg-emerald-500/10 px-3 py-1.5 text-xs text-emerald-200 hover:bg-emerald-500/20"
              >
                Double Blink
              </button>
              <label className="ml-auto flex items-center gap-2 text-xs text-slate-300">
                <input
                  type="checkbox"
                  checked={autoBlink}
                  onChange={(e) => setAutoBlink(e.target.checked)}
                />
                Auto Blink
              </label>
            </div>

            <div className="grid grid-cols-3 gap-2">
              <label className="block text-xs text-slate-300">
                Min: <span className="font-mono text-white">{blinkMin}ms</span>
                <input
                  type="range"
                  min={800}
                  max={6000}
                  step={200}
                  value={blinkMin}
                  onChange={(e) => setBlinkMin(Number(e.target.value))}
                  className="mt-1 w-full"
                />
              </label>
              <label className="block text-xs text-slate-300">
                Max: <span className="font-mono text-white">{blinkMax}ms</span>
                <input
                  type="range"
                  min={1500}
                  max={10000}
                  step={250}
                  value={blinkMax}
                  onChange={(e) => setBlinkMax(Number(e.target.value))}
                  className="mt-1 w-full"
                />
              </label>
              <label className="block text-xs text-slate-300">
                Duration: <span className="font-mono text-white">{blinkDuration}ms</span>
                <input
                  type="range"
                  min={60}
                  max={400}
                  step={10}
                  value={blinkDuration}
                  onChange={(e) => setBlinkDuration(Number(e.target.value))}
                  className="mt-1 w-full"
                />
              </label>
            </div>
          </div>
        </div>

        {/* Tracking, Animation, Idle & Event Log */}
        <div className="space-y-4 rounded-2xl border border-slate-800 bg-slate-900/60 p-6">
          <h2 className="text-base font-semibold text-white">Tracking, Animation &amp; Idle</h2>

          <div className="grid grid-cols-2 gap-3">
            <label className="block text-xs text-slate-300">
              Threshold X: <span className="font-mono text-white">{thresholdX}px</span>
              <input
                type="range"
                min={10}
                max={200}
                value={thresholdX}
                onChange={(e) => setThresholdX(Number(e.target.value))}
                className="mt-1 w-full"
              />
            </label>

            <label className="block text-xs text-slate-300">
              Threshold Y: <span className="font-mono text-white">{thresholdY}px</span>
              <input
                type="range"
                min={10}
                max={200}
                value={thresholdY}
                onChange={(e) => setThresholdY(Number(e.target.value))}
                className="mt-1 w-full"
              />
            </label>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <label className="block text-xs text-slate-300">
              Transition: <span className="font-mono text-white">{transitionDuration}ms</span>
              <input
                type="range"
                min={0}
                max={500}
                step={20}
                value={transitionDuration}
                onChange={(e) => setTransitionDuration(Number(e.target.value))}
                className="mt-1 w-full"
              />
            </label>

            <label className="block text-xs text-slate-300">
              Easing
              <select
                value={easing}
                onChange={(e) => setEasing(e.target.value)}
                className="mt-1 w-full rounded-lg border border-slate-700 bg-slate-950 px-2 py-1 text-xs text-white"
              >
                <option value="ease">ease</option>
                <option value="ease-in-out">ease-in-out</option>
                <option value="linear">linear</option>
                <option value="cubic-bezier(0.34, 1.56, 0.64, 1)">spring-like</option>
              </select>
            </label>
          </div>

          <div className="flex flex-wrap gap-4 text-xs text-slate-300">
            <label className="flex items-center gap-2">
              <input
                type="checkbox"
                checked={smoothing}
                onChange={(e) => setSmoothing(e.target.checked)}
              />
              Smoothing
            </label>
            <label className="flex items-center gap-2">
              <input
                type="checkbox"
                checked={reducedMotion}
                onChange={(e) => setReducedMotion(e.target.checked)}
              />
              Reduced Motion
            </label>
            <label className="flex items-center gap-2">
              <input
                type="checkbox"
                checked={idleEnabled}
                onChange={(e) => setIdleEnabled(e.target.checked)}
              />
              Idle Enabled
            </label>
            <label className="flex items-center gap-2">
              <input
                type="checkbox"
                checked={blinkOnIdle}
                onChange={(e) => setBlinkOnIdle(e.target.checked)}
              />
              Blink on Idle
            </label>
          </div>

          <div className="grid grid-cols-3 gap-2">
            <label className="block text-xs text-slate-300">
              Idle Timeout: <span className="font-mono text-white">{idleTimeout}ms</span>
              <input
                type="range"
                min={500}
                max={6000}
                step={250}
                value={idleTimeout}
                onChange={(e) => setIdleTimeout(Number(e.target.value))}
                className="mt-1 w-full"
              />
            </label>

            <label className="block text-xs text-slate-300">
              Idle Direction
              <select
                value={idleDirection}
                onChange={(e) => setIdleDirection(e.target.value as MascotDirection)}
                className="mt-1 w-full rounded-lg border border-slate-700 bg-slate-950 px-2 py-1 text-xs text-white"
              >
                {MASCOT_DIRECTIONS.map((dir) => (
                  <option key={dir} value={dir}>
                    {dir}
                  </option>
                ))}
              </select>
            </label>

            <label className="block text-xs text-slate-300">
              Idle Expression
              <select
                value={idleExpression}
                onChange={(e) => setIdleExpression(e.target.value as MascotExpression | '')}
                className="mt-1 w-full rounded-lg border border-slate-700 bg-slate-950 px-2 py-1 text-xs text-white"
              >
                <option value="">(preserve current)</option>
                {ALL_EXPRESSIONS.map((expr) => (
                  <option key={expr} value={expr}>
                    {expr}
                  </option>
                ))}
              </select>
            </label>
          </div>

          <div className="border-t border-slate-800 pt-3">
            <div className="mb-2 text-xs text-slate-400">Recent Events</div>
            <ul className="max-h-36 space-y-1 overflow-y-auto font-mono text-xs text-slate-300">
              {events.length === 0 ? (
                <li className="text-slate-500">Interact with controls or move pointer...</li>
              ) : (
                events.map((ev, i) => <li key={`${ev}-${i}`}>{ev}</li>)
              )}
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
}
