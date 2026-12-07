import { MASCOT_DIRECTIONS, type MascotDirection, type RendererConfig } from '@page-avatar/core';

const OFFSETS: Record<MascotDirection, [number, number]> = {
  'top-left': [-8, -8],
  top: [0, -10],
  'top-right': [8, -8],
  left: [-10, 0],
  center: [0, 0],
  right: [10, 0],
  'bottom-left': [-8, 8],
  bottom: [0, 10],
  'bottom-right': [8, 8],
};

let cachedFallbackRenderer: RendererConfig | null = null;

/** Provides a zero-dependency SVG fallback renderer when no renderer is configured. */
export function getFallbackRendererConfig(): RendererConfig {
  if (cachedFallbackRenderer) return cachedFallbackRenderer;
  const images = {} as Record<MascotDirection, string>;
  for (const dir of MASCOT_DIRECTIONS) {
    const [dx, dy] = OFFSETS[dir];
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="140" height="140" viewBox="0 0 140 140"><rect x="8" y="8" width="124" height="124" rx="28" fill="#1e293b" stroke="#10b981" stroke-width="3"/><circle cx="48" cy="60" r="14" fill="#f8fafc"/><circle cx="92" cy="60" r="14" fill="#f8fafc"/><circle cx="${48 + dx * 0.5}" cy="${60 + dy * 0.5}" r="6" fill="#0f172a"/><circle cx="${92 + dx * 0.5}" cy="${60 + dy * 0.5}" r="6" fill="#0f172a"/><path d="M 52 94 Q 70 104 88 94" stroke="#94a3b8" stroke-width="4" stroke-linecap="round" fill="none"/></svg>`;
    images[dir] = `data:image/svg+xml;utf8,${encodeURIComponent(svg)}`;
  }
  cachedFallbackRenderer = { type: 'images', images };
  return cachedFallbackRenderer;
}
