'use client';

import { useEffect, useRef, useState } from 'react';
import {
  createMascot,
  MASCOT_DIRECTIONS,
  type MascotDirection,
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

function createMascotSvgCell(
  direction: MascotDirection,
  ox = 0,
  oy = 0,
  accent = '#6366f1',
): string {
  const [px, py] = PUPIL_OFFSETS[direction];
  return `
    <g transform="translate(${ox}, ${oy})">
      <rect x="8" y="8" width="124" height="124" rx="28" fill="#1e293b" stroke="${accent}" stroke-width="3" />
      <circle cx="48" cy="60" r="14" fill="#f8fafc" />
      <circle cx="92" cy="60" r="14" fill="#f8fafc" />
      <circle cx="${48 + px * 0.55}" cy="${60 + py * 0.55}" r="6.5" fill="#0f172a" />
      <circle cx="${92 + px * 0.55}" cy="${60 + py * 0.55}" r="6.5" fill="#0f172a" />
      <path d="M 52 94 Q 70 106 88 94" stroke="#94a3b8" stroke-width="4" stroke-linecap="round" fill="none" />
      <text x="70" y="124" text-anchor="middle" font-family="monospace" font-size="11" fill="#cbd5e1">${direction}</text>
    </g>
  `;
}

function buildNineImageDataUris(): Record<MascotDirection, string> {
  const map = {} as Record<MascotDirection, string>;
  for (const dir of MASCOT_DIRECTIONS) {
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="140" height="140" viewBox="0 0 140 140">${createMascotSvgCell(dir)}</svg>`;
    map[dir] = `data:image/svg+xml;utf8,${encodeURIComponent(svg)}`;
  }
  return map;
}

function buildSpriteSheetDataUri(): string {
  const cells = MASCOT_DIRECTIONS.map((dir, index) => {
    const col = index % 3;
    const row = Math.floor(index / 3);
    return createMascotSvgCell(dir, col * 140, row * 140, '#10b981');
  }).join('');
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="420" height="420" viewBox="0 0 420 420">${cells}</svg>`;
  return `data:image/svg+xml;utf8,${encodeURIComponent(svg)}`;
}

const TEMP_IMAGES = buildNineImageDataUris();
const TEMP_SPRITESHEET = buildSpriteSheetDataUri();

export default function DevPlaygroundPage() {
  const imageTargetRef = useRef<HTMLDivElement | null>(null);
  const spriteTargetRef = useRef<HTMLDivElement | null>(null);
  const imageMascotRef = useRef<MascotInstance | null>(null);
  const spriteMascotRef = useRef<MascotInstance | null>(null);

  const [thresholdX, setThresholdX] = useState(40);
  const [thresholdY, setThresholdY] = useState(40);
  const [smoothing, setSmoothing] = useState(true);
  const [transitionDuration, setTransitionDuration] = useState(120);
  const [idleTimeout, setIdleTimeout] = useState(2000);
  const [idleDirection, setIdleDirection] = useState<MascotDirection>('center');

  const [imageDir, setImageDir] = useState<MascotDirection>('center');
  const [spriteDir, setSpriteDir] = useState<MascotDirection>('center');
  const [isIdle, setIsIdle] = useState(false);
  const [pointer, setPointer] = useState({ x: 0, y: 0 });
  const [events, setEvents] = useState<string[]>([]);

  useEffect(() => {
    if (!imageTargetRef.current || !spriteTargetRef.current) return;

    const pushLog = (entry: string) => {
      setEvents((prev) => [entry, ...prev].slice(0, 8));
    };

    const imageMascot = createMascot({
      target: imageTargetRef.current,
      tracking: { thresholdX: 40, thresholdY: 40, smoothing: true, transitionDuration: 120 },
      idle: { enabled: true, timeout: 2000, direction: 'center' },
      renderer: { type: 'images', images: TEMP_IMAGES, width: 140, height: 140 },
    });

    const spriteMascot = createMascot({
      target: spriteTargetRef.current,
      tracking: { thresholdX: 40, thresholdY: 40, smoothing: true, transitionDuration: 120 },
      idle: { enabled: true, timeout: 2000, direction: 'center' },
      renderer: {
        type: 'spritesheet',
        src: TEMP_SPRITESHEET,
        frameWidth: 140,
        frameHeight: 140,
      },
    });

    imageMascot.on('directionChange', (dir) => {
      setImageDir(dir);
      pushLog(`[images] directionChange -> ${dir}`);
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
      idle: { timeout: idleTimeout, direction: idleDirection },
    };
    imageMascotRef.current?.updateConfig(update);
    spriteMascotRef.current?.updateConfig(update);
  }, [thresholdX, thresholdY, smoothing, transitionDuration, idleTimeout, idleDirection]);

  return (
    <div className="mx-auto max-w-6xl space-y-10 px-4 py-10 sm:px-6">
      <div className="space-y-2">
        <span className="inline-block rounded-full border border-amber-500/30 bg-amber-500/10 px-3 py-1 text-xs font-medium text-amber-300">
          Internal Phase 2 Test Environment
        </span>
        <h1 className="text-3xl font-bold tracking-tight text-white">Core Engine Dev Playground</h1>
        <p className="text-sm text-slate-400">
          Move your cursor across the page to test nine-image and 3&times;3 sprite-sheet tracking,
          thresholds, smoothing, and idle detection.
        </p>
      </div>

      {/* Mascot Instances */}
      <div className="grid gap-6 md:grid-cols-2">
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
      </div>

      {/* Controls & Telemetry */}
      <div className="grid gap-6 md:grid-cols-2">
        <div className="space-y-4 rounded-2xl border border-slate-800 bg-slate-900/60 p-6">
          <h2 className="text-base font-semibold text-white">Engine Controls</h2>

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

          <label className="flex items-center gap-2 text-xs text-slate-300">
            <input
              type="checkbox"
              checked={smoothing}
              onChange={(e) => setSmoothing(e.target.checked)}
            />
            Enable Transition Smoothing
          </label>

          <label className="block text-xs text-slate-300">
            Transition Duration:{' '}
            <span className="font-mono text-white">{transitionDuration}ms</span>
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
            Idle Timeout: <span className="font-mono text-white">{idleTimeout}ms</span>
            <input
              type="range"
              min={500}
              max={5000}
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
              className="mt-1 w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-1.5 text-xs text-white"
            >
              {MASCOT_DIRECTIONS.map((dir) => (
                <option key={dir} value={dir}>
                  {dir}
                </option>
              ))}
            </select>
          </label>
        </div>

        <div className="space-y-4 rounded-2xl border border-slate-800 bg-slate-900/60 p-6">
          <h2 className="text-base font-semibold text-white">Live Telemetry</h2>
          <div className="grid grid-cols-2 gap-3 text-xs">
            <div className="rounded-lg border border-slate-800 bg-slate-950 p-3">
              <div className="text-slate-400">Pointer (dx, dy)</div>
              <div className="mt-1 font-mono text-white">
                {pointer.x}, {pointer.y}
              </div>
            </div>
            <div className="rounded-lg border border-slate-800 bg-slate-950 p-3">
              <div className="text-slate-400">Idle State</div>
              <div className="mt-1 font-mono text-white">{isIdle ? 'IDLE' : 'ACTIVE'}</div>
            </div>
          </div>

          <div>
            <div className="mb-2 text-xs text-slate-400">Recent Events</div>
            <ul className="space-y-1 font-mono text-xs text-slate-300">
              {events.length === 0 ? (
                <li className="text-slate-500">Move pointer to record events...</li>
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
