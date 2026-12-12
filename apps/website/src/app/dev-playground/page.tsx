'use client';

import { useMemo, useRef, useState } from 'react';
import {
  MASCOT_BUILTIN_EXPRESSIONS,
  type MascotExpression,
  type PositionPreset,
  type TrackingLeaveBehavior,
  type TrackingMode,
} from '@page-avatar/core';
import { Mascot, type MascotHandle } from '@page-avatar/react';
import { DEFAULT_MASCOT_EXPRESSIONS, DEFAULT_MASCOT_IMAGES } from '@page-avatar/assets';

type ExportTab = 'json' | 'vanilla' | 'react' | 'vue';

export default function DevPlaygroundPage() {
  const mascotRef = useRef<MascotHandle | null>(null);

  // Appearance
  const [width, setWidth] = useState(140);
  const [height, setHeight] = useState(140);
  const [positionPreset, setPositionPreset] = useState<PositionPreset>('custom');
  const [offsetX, setOffsetX] = useState(24);
  const [offsetY, setOffsetY] = useState(24);
  const [zIndex, setZIndex] = useState(20);

  // Cursor Tracking
  const [trackingEnabled, setTrackingEnabled] = useState(true);
  const [trackingMode, setTrackingMode] = useState<TrackingMode>('full');
  const [thresholdX, setThresholdX] = useState(35);
  const [thresholdY, setThresholdY] = useState(35);
  const [smoothingEnabled, setSmoothingEnabled] = useState(true);
  const [smoothingIntensity, setSmoothingIntensity] = useState(1);
  const [onLeave, setOnLeave] = useState<TrackingLeaveBehavior>('idle');

  // Animation
  const [animationEnabled, setAnimationEnabled] = useState(true);
  const [directionDuration, setDirectionDuration] = useState(120);
  const [expressionDuration, setExpressionDuration] = useState(180);
  const [easing, setEasing] = useState('ease');

  // Expressions & Blink
  const [expression, setExpression] = useState<MascotExpression>('neutral');
  const [autoBlink, setAutoBlink] = useState(true);
  const [idleExpression, setIdleExpression] = useState<MascotExpression | ''>('sleepy');

  // Responsive
  const [previewViewport, setPreviewViewport] = useState<'desktop' | 'mobile'>('desktop');
  const [mobileWidth, setMobileWidth] = useState(96);
  const [mobileTracking, setMobileTracking] = useState(false);

  // Interaction
  const [clickable, setClickable] = useState(true);
  const [clickReaction, setClickReaction] = useState<MascotExpression>('excited');
  const [hoverReaction, setHoverReaction] = useState<MascotExpression | ''>('happy');
  const [clickCount, setClickCount] = useState(0);

  // Accessibility
  const [reducedMotion, setReducedMotion] = useState(false);
  const [decorative, setDecorative] = useState(false);
  const [ariaLabel, setAriaLabel] = useState('Interactive Page Avatar Mascot');

  // Telemetry & Export
  const [direction, setDirection] = useState('center');
  const [isBlinking, setIsBlinking] = useState(false);
  const [isIdle, setIsIdle] = useState(false);
  const [exportTab, setExportTab] = useState<ExportTab>('json');
  const [copied, setCopied] = useState(false);

  const effectiveSize = useMemo(
    () =>
      previewViewport === 'mobile'
        ? { width: mobileWidth, height: mobileWidth }
        : { width, height },
    [previewViewport, mobileWidth, width, height],
  );

  const effectiveTrackingEnabled =
    previewViewport === 'mobile' ? mobileTracking && trackingEnabled : trackingEnabled;

  const mascotConfig = useMemo(
    () => ({
      position:
        positionPreset === 'custom'
          ? { preset: 'custom' as const, mode: 'relative' as const, zIndex }
          : { preset: positionPreset, mode: 'fixed' as const, offsetX, offsetY, zIndex },
      size: effectiveSize,
      tracking: {
        enabled: effectiveTrackingEnabled,
        mode: trackingMode,
        thresholdX,
        thresholdY,
        smoothing: { enabled: smoothingEnabled, intensity: smoothingIntensity },
        onLeave,
      },
      animation: {
        enabled: animationEnabled,
        directionDuration,
        expressionDuration,
        easing,
        reducedMotion,
      },
      expressions: {
        default: 'neutral' as const,
        assets: DEFAULT_MASCOT_EXPRESSIONS,
      },
      blink: {
        enabled: autoBlink,
        interval: [2800, 5200] as [number, number],
        duration: 150,
      },
      idle: {
        enabled: true,
        timeout: 4000,
        direction: 'center' as const,
        expression: idleExpression === '' ? undefined : idleExpression,
      },
      responsive: {
        enabled: true,
        mobile: { width: mobileWidth, height: mobileWidth, tracking: mobileTracking },
        desktop: { width, height, tracking: trackingEnabled },
      },
      interaction: {
        enabled: true,
        clickable,
        clickReaction: { expression: clickReaction, duration: 1200 },
        hoverReaction: hoverReaction === '' ? undefined : hoverReaction,
        onClick: () => setClickCount((c) => c + 1),
      },
      accessibility: {
        decorative,
        ariaLabel,
        reducedMotion,
      },
      renderer: {
        type: 'images' as const,
        images: DEFAULT_MASCOT_IMAGES,
      },
    }),
    [
      positionPreset,
      offsetX,
      offsetY,
      zIndex,
      effectiveSize,
      effectiveTrackingEnabled,
      trackingMode,
      thresholdX,
      thresholdY,
      smoothingEnabled,
      smoothingIntensity,
      onLeave,
      animationEnabled,
      directionDuration,
      expressionDuration,
      easing,
      reducedMotion,
      autoBlink,
      idleExpression,
      mobileWidth,
      mobileTracking,
      width,
      height,
      trackingEnabled,
      clickable,
      clickReaction,
      hoverReaction,
      decorative,
      ariaLabel,
    ],
  );

  const exportableJsonConfig = useMemo(() => {
    const { renderer: _r, expressions: _e, ...rest } = mascotConfig;
    return JSON.stringify(
      {
        ...rest,
        expressions: { default: 'neutral' },
        renderer: { type: 'images', images: '<9-direction-images>' },
      },
      null,
      2,
    );
  }, [mascotConfig]);

  const exportCode = useMemo(() => {
    if (exportTab === 'json') return exportableJsonConfig;
    if (exportTab === 'vanilla') {
      return `import { createMascot } from '@page-avatar/core';\nimport { DEFAULT_MASCOT_IMAGES, DEFAULT_MASCOT_EXPRESSIONS } from '@page-avatar/assets';\n\nconst mascot = createMascot({\n  target: '#mascot',\n  position: ${JSON.stringify(mascotConfig.position)},\n  size: ${JSON.stringify(mascotConfig.size)},\n  tracking: ${JSON.stringify(mascotConfig.tracking)},\n  animation: ${JSON.stringify(mascotConfig.animation)},\n  expressions: { default: 'neutral', assets: DEFAULT_MASCOT_EXPRESSIONS },\n  renderer: { type: 'images', images: DEFAULT_MASCOT_IMAGES },\n});\nmascot.start();`;
    }
    if (exportTab === 'react') {
      return `import { Mascot } from '@page-avatar/react';\n\nexport function App() {\n  return (\n    <Mascot\n      expression="${expression}"\n      width={${effectiveSize.width}}\n      height={${effectiveSize.height}}\n      position={${JSON.stringify(mascotConfig.position)}}\n      interaction={{ clickable: ${clickable} }}\n      accessibility={{ decorative: ${decorative}, ariaLabel: '${ariaLabel}' }}\n    />\n  );\n}`;
    }
    return `<script setup lang="ts">\nimport { Mascot } from '@page-avatar/vue';\n</script>\n\n<template>\n  <Mascot\n    expression="${expression}"\n    :width="${effectiveSize.width}"\n    :height="${effectiveSize.height}"\n    :position='${JSON.stringify(mascotConfig.position)}'\n    :interaction="{ clickable: ${clickable} }"\n    :accessibility="{ decorative: ${decorative}, ariaLabel: '${ariaLabel}' }"\n  />\n</template>`;
  }, [
    exportTab,
    exportableJsonConfig,
    mascotConfig,
    expression,
    effectiveSize,
    clickable,
    decorative,
    ariaLabel,
  ]);

  const handleCopy = () => {
    void navigator.clipboard?.writeText(exportCode);
    setCopied(true);
    setTimeout(() => setCopied(false), 1500);
  };

  return (
    <div className="mx-auto max-w-6xl space-y-10 px-4 py-10 sm:px-6">
      <div className="space-y-2">
        <span className="inline-block rounded-full border border-indigo-500/30 bg-indigo-500/10 px-3 py-1 text-xs font-medium text-indigo-300">
          Phase 5 · Customization &amp; Theming Playground
        </span>
        <h1 className="text-3xl font-bold tracking-tight text-white">
          Mascot Customization Playground
        </h1>
        <p className="text-sm text-slate-400">
          Configure appearance, positioning, tracking modes, animation timings, responsive
          breakpoints, interactions, and accessibility — then export ready-to-use code.
        </p>
      </div>

      {/* Live Preview + State Inspector */}
      <div className="grid gap-6 lg:grid-cols-3">
        <div
          className={`flex min-h-[240px] flex-col items-center justify-center rounded-2xl border border-slate-800 bg-slate-900/60 p-6 lg:col-span-2 ${
            previewViewport === 'mobile' ? 'mx-auto w-full max-w-[360px]' : ''
          }`}
        >
          <div className="mb-3 text-xs font-medium text-slate-400">
            Live Workspace Preview ({previewViewport} · {effectiveSize.width}&times;
            {effectiveSize.height}px)
          </div>
          <Mascot
            ref={mascotRef}
            config={mascotConfig}
            expression={expression}
            width={effectiveSize.width}
            height={effectiveSize.height}
            onDirectionChange={(dir) => setDirection(dir)}
            onExpressionChange={(expr) => setExpression(expr)}
            onBlinkStart={() => setIsBlinking(true)}
            onBlinkEnd={() => setIsBlinking(false)}
            onIdleStart={() => setIsIdle(true)}
            onIdleEnd={() => setIsIdle(false)}
          />
        </div>

        <div className="space-y-3 rounded-2xl border border-slate-800 bg-slate-900/60 p-6">
          <h2 className="text-base font-semibold text-white">Live State</h2>
          <div className="space-y-2 rounded-xl border border-slate-800 bg-slate-950 p-4 font-mono text-xs">
            <div className="flex justify-between">
              <span className="text-slate-400">Direction:</span>
              <span className="text-indigo-300">{direction}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-400">Expression:</span>
              <span className="text-emerald-300">{expression}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-400">Blinking:</span>
              <span className="text-pink-300">{String(isBlinking)}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-400">Idle:</span>
              <span className="text-amber-300">{String(isIdle)}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-400">Clicks:</span>
              <span className="text-slate-200">{clickCount}</span>
            </div>
          </div>
        </div>
      </div>

      {/* Control Grid */}
      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
        {/* Appearance */}
        <div className="space-y-3 rounded-2xl border border-slate-800 bg-slate-900/60 p-5">
          <h2 className="text-sm font-semibold text-white">Appearance</h2>
          <label className="block text-xs text-slate-300">
            Width: <span className="font-mono text-white">{width}px</span>
            <input
              type="range"
              min={64}
              max={240}
              value={width}
              onChange={(e) => setWidth(Number(e.target.value))}
              className="mt-1 w-full"
            />
          </label>
          <label className="block text-xs text-slate-300">
            Height: <span className="font-mono text-white">{height}px</span>
            <input
              type="range"
              min={64}
              max={240}
              value={height}
              onChange={(e) => setHeight(Number(e.target.value))}
              className="mt-1 w-full"
            />
          </label>
          <label className="block text-xs text-slate-300">
            Position Preset
            <select
              value={positionPreset}
              onChange={(e) => setPositionPreset(e.target.value as PositionPreset)}
              className="mt-1 w-full rounded-lg border border-slate-700 bg-slate-950 px-2 py-1 text-xs text-white"
            >
              <option value="custom">inline (relative)</option>
              <option value="bottom-right">bottom-right (fixed)</option>
              <option value="bottom-left">bottom-left (fixed)</option>
              <option value="top-right">top-right (fixed)</option>
              <option value="top-left">top-left (fixed)</option>
              <option value="center">center (fixed)</option>
            </select>
          </label>
          <div className="grid grid-cols-3 gap-2">
            <label className="block text-xs text-slate-300">
              Offset X
              <input
                type="number"
                value={offsetX}
                onChange={(e) => setOffsetX(Number(e.target.value))}
                className="mt-1 w-full rounded border border-slate-700 bg-slate-950 px-2 py-1 text-xs text-white"
              />
            </label>
            <label className="block text-xs text-slate-300">
              Offset Y
              <input
                type="number"
                value={offsetY}
                onChange={(e) => setOffsetY(Number(e.target.value))}
                className="mt-1 w-full rounded border border-slate-700 bg-slate-950 px-2 py-1 text-xs text-white"
              />
            </label>
            <label className="block text-xs text-slate-300">
              Z-Index
              <input
                type="number"
                value={zIndex}
                onChange={(e) => setZIndex(Number(e.target.value))}
                className="mt-1 w-full rounded border border-slate-700 bg-slate-950 px-2 py-1 text-xs text-white"
              />
            </label>
          </div>
        </div>

        {/* Cursor Tracking */}
        <div className="space-y-3 rounded-2xl border border-slate-800 bg-slate-900/60 p-5">
          <h2 className="text-sm font-semibold text-white">Cursor Tracking</h2>
          <label className="flex items-center gap-2 text-xs text-slate-300">
            <input
              type="checkbox"
              checked={trackingEnabled}
              onChange={(e) => setTrackingEnabled(e.target.checked)}
            />
            Enable Tracking
          </label>
          <div className="grid grid-cols-2 gap-2">
            <label className="block text-xs text-slate-300">
              Mode
              <select
                value={trackingMode}
                onChange={(e) => setTrackingMode(e.target.value as TrackingMode)}
                className="mt-1 w-full rounded-lg border border-slate-700 bg-slate-950 px-2 py-1 text-xs text-white"
              >
                <option value="full">full</option>
                <option value="horizontal">horizontal</option>
                <option value="vertical">vertical</option>
                <option value="disabled">disabled</option>
              </select>
            </label>
            <label className="block text-xs text-slate-300">
              On Leave
              <select
                value={onLeave}
                onChange={(e) => setOnLeave(e.target.value as TrackingLeaveBehavior)}
                className="mt-1 w-full rounded-lg border border-slate-700 bg-slate-950 px-2 py-1 text-xs text-white"
              >
                <option value="idle">idle</option>
                <option value="neutral">neutral</option>
                <option value="last">last</option>
              </select>
            </label>
          </div>
          <div className="grid grid-cols-2 gap-2">
            <label className="block text-xs text-slate-300">
              Threshold X: {thresholdX}px
              <input
                type="range"
                min={10}
                max={150}
                value={thresholdX}
                onChange={(e) => setThresholdX(Number(e.target.value))}
                className="mt-1 w-full"
              />
            </label>
            <label className="block text-xs text-slate-300">
              Threshold Y: {thresholdY}px
              <input
                type="range"
                min={10}
                max={150}
                value={thresholdY}
                onChange={(e) => setThresholdY(Number(e.target.value))}
                className="mt-1 w-full"
              />
            </label>
          </div>
          <div className="flex items-center justify-between gap-2">
            <label className="flex items-center gap-2 text-xs text-slate-300">
              <input
                type="checkbox"
                checked={smoothingEnabled}
                onChange={(e) => setSmoothingEnabled(e.target.checked)}
              />
              Smoothing
            </label>
            <label className="text-xs text-slate-300">
              Intensity: {smoothingIntensity}
              <input
                type="range"
                min={0}
                max={1}
                step={0.1}
                value={smoothingIntensity}
                onChange={(e) => setSmoothingIntensity(Number(e.target.value))}
                className="ml-2 w-24 align-middle"
              />
            </label>
          </div>
        </div>

        {/* Animation & Expressions */}
        <div className="space-y-3 rounded-2xl border border-slate-800 bg-slate-900/60 p-5">
          <h2 className="text-sm font-semibold text-white">Animation &amp; Expressions</h2>
          <div className="flex items-center justify-between">
            <label className="flex items-center gap-2 text-xs text-slate-300">
              <input
                type="checkbox"
                checked={animationEnabled}
                onChange={(e) => setAnimationEnabled(e.target.checked)}
              />
              Enable Animations
            </label>
            <label className="flex items-center gap-2 text-xs text-slate-300">
              <input
                type="checkbox"
                checked={autoBlink}
                onChange={(e) => setAutoBlink(e.target.checked)}
              />
              Auto Blink
            </label>
          </div>
          <div className="grid grid-cols-2 gap-2">
            <label className="block text-xs text-slate-300">
              Direction: {directionDuration}ms
              <input
                type="range"
                min={0}
                max={400}
                step={20}
                value={directionDuration}
                onChange={(e) => setDirectionDuration(Number(e.target.value))}
                className="mt-1 w-full"
              />
            </label>
            <label className="block text-xs text-slate-300">
              Expression: {expressionDuration}ms
              <input
                type="range"
                min={0}
                max={500}
                step={20}
                value={expressionDuration}
                onChange={(e) => setExpressionDuration(Number(e.target.value))}
                className="mt-1 w-full"
              />
            </label>
          </div>
          <div className="grid grid-cols-2 gap-2">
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
              </select>
            </label>
            <label className="block text-xs text-slate-300">
              Idle Expression
              <select
                value={idleExpression}
                onChange={(e) => setIdleExpression(e.target.value as MascotExpression | '')}
                className="mt-1 w-full rounded-lg border border-slate-700 bg-slate-950 px-2 py-1 text-xs text-white"
              >
                <option value="">(preserve)</option>
                {MASCOT_BUILTIN_EXPRESSIONS.map((expr) => (
                  <option key={expr} value={expr}>
                    {expr}
                  </option>
                ))}
              </select>
            </label>
          </div>
          <div className="flex flex-wrap gap-1.5 pt-1">
            {MASCOT_BUILTIN_EXPRESSIONS.map((expr) => (
              <button
                key={expr}
                type="button"
                onClick={() => setExpression(expr)}
                className={`rounded border px-2 py-1 text-[11px] ${
                  expression === expr
                    ? 'border-indigo-400 bg-indigo-500/20 text-white'
                    : 'border-slate-700 bg-slate-950 text-slate-300'
                }`}
              >
                {expr}
              </button>
            ))}
            <button
              type="button"
              onClick={() => mascotRef.current?.blink()}
              className="rounded border border-emerald-500/40 bg-emerald-500/10 px-2 py-1 text-[11px] text-emerald-200"
            >
              Blink Now
            </button>
          </div>
        </div>

        {/* Responsive */}
        <div className="space-y-3 rounded-2xl border border-slate-800 bg-slate-900/60 p-5">
          <h2 className="text-sm font-semibold text-white">Responsive</h2>
          <div className="flex gap-2">
            <button
              type="button"
              onClick={() => setPreviewViewport('desktop')}
              className={`rounded-lg border px-3 py-1 text-xs ${
                previewViewport === 'desktop'
                  ? 'border-indigo-400 bg-indigo-500/20 text-white'
                  : 'border-slate-700 bg-slate-950 text-slate-300'
              }`}
            >
              Desktop Preview
            </button>
            <button
              type="button"
              onClick={() => setPreviewViewport('mobile')}
              className={`rounded-lg border px-3 py-1 text-xs ${
                previewViewport === 'mobile'
                  ? 'border-indigo-400 bg-indigo-500/20 text-white'
                  : 'border-slate-700 bg-slate-950 text-slate-300'
              }`}
            >
              Mobile Preview
            </button>
          </div>
          <label className="block text-xs text-slate-300">
            Mobile Size: <span className="font-mono text-white">{mobileWidth}px</span>
            <input
              type="range"
              min={64}
              max={160}
              value={mobileWidth}
              onChange={(e) => setMobileWidth(Number(e.target.value))}
              className="mt-1 w-full"
            />
          </label>
          <label className="flex items-center gap-2 text-xs text-slate-300">
            <input
              type="checkbox"
              checked={mobileTracking}
              onChange={(e) => setMobileTracking(e.target.checked)}
            />
            Enable Tracking on Mobile
          </label>
        </div>

        {/* Interaction */}
        <div className="space-y-3 rounded-2xl border border-slate-800 bg-slate-900/60 p-5">
          <h2 className="text-sm font-semibold text-white">Interaction</h2>
          <label className="flex items-center gap-2 text-xs text-slate-300">
            <input
              type="checkbox"
              checked={clickable}
              onChange={(e) => setClickable(e.target.checked)}
            />
            Clickable Mascot (Mouse + Enter/Space)
          </label>
          <label className="block text-xs text-slate-300">
            Click Reaction (1.2s)
            <select
              value={clickReaction}
              onChange={(e) => setClickReaction(e.target.value as MascotExpression)}
              className="mt-1 w-full rounded-lg border border-slate-700 bg-slate-950 px-2 py-1 text-xs text-white"
            >
              {MASCOT_BUILTIN_EXPRESSIONS.map((expr) => (
                <option key={expr} value={expr}>
                  {expr}
                </option>
              ))}
            </select>
          </label>
          <label className="block text-xs text-slate-300">
            Hover Reaction
            <select
              value={hoverReaction}
              onChange={(e) => setHoverReaction(e.target.value as MascotExpression | '')}
              className="mt-1 w-full rounded-lg border border-slate-700 bg-slate-950 px-2 py-1 text-xs text-white"
            >
              <option value="">(none)</option>
              {MASCOT_BUILTIN_EXPRESSIONS.map((expr) => (
                <option key={expr} value={expr}>
                  {expr}
                </option>
              ))}
            </select>
          </label>
        </div>

        {/* Accessibility */}
        <div className="space-y-3 rounded-2xl border border-slate-800 bg-slate-900/60 p-5">
          <h2 className="text-sm font-semibold text-white">Accessibility</h2>
          <label className="flex items-center gap-2 text-xs text-slate-300">
            <input
              type="checkbox"
              checked={reducedMotion}
              onChange={(e) => setReducedMotion(e.target.checked)}
            />
            Reduced Motion Preview
          </label>
          <label className="flex items-center gap-2 text-xs text-slate-300">
            <input
              type="checkbox"
              checked={decorative}
              onChange={(e) => setDecorative(e.target.checked)}
            />
            Decorative Mode (aria-hidden=&quot;true&quot;)
          </label>
          <label className="block text-xs text-slate-300">
            ARIA Label
            <input
              type="text"
              value={ariaLabel}
              onChange={(e) => setAriaLabel(e.target.value)}
              className="mt-1 w-full rounded-lg border border-slate-700 bg-slate-950 px-2 py-1 text-xs text-white"
            />
          </label>
        </div>
      </div>

      {/* Configuration Export */}
      <div className="overflow-hidden rounded-2xl border border-slate-800 bg-slate-950">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-800 bg-slate-900/70 px-4 py-3">
          <div className="flex gap-2">
            {(['json', 'vanilla', 'react', 'vue'] as const).map((tab) => (
              <button
                key={tab}
                type="button"
                onClick={() => setExportTab(tab)}
                className={`rounded-lg px-3 py-1 text-xs font-medium uppercase ${
                  exportTab === tab ? 'bg-indigo-600 text-white' : 'text-slate-400 hover:text-white'
                }`}
              >
                {tab}
              </button>
            ))}
          </div>
          <button
            type="button"
            onClick={handleCopy}
            className="rounded-lg border border-slate-700 px-3 py-1 text-xs text-slate-200 hover:border-slate-500"
          >
            {copied ? 'Copied!' : 'Copy Configuration'}
          </button>
        </div>
        <pre className="max-h-80 overflow-auto p-4 font-mono text-xs leading-relaxed text-slate-200">
          <code>{exportCode}</code>
        </pre>
      </div>
    </div>
  );
}
