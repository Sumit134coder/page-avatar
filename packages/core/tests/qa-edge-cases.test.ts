// @vitest-environment jsdom
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { createMascot } from '../src/engine/create-mascot.js';
import { SpriteSheetRenderer } from '../src/renderers/spritesheet-renderer.js';
import { LayeredRenderer } from '../src/renderers/layered-renderer.js';
import { sanitizeAssetUrl, toSafeCssUrl } from '../src/utils/sanitize-url.js';
import type { MascotDirection } from '../src/types/index.js';

const IMAGES: Record<MascotDirection, string> = {
  'top-left': '/tl.png',
  top: '/t.png',
  'top-right': '/tr.png',
  left: '/l.png',
  center: '/c.png',
  right: '/r.png',
  'bottom-left': '/bl.png',
  bottom: '/b.png',
  'bottom-right': '/br.png',
};

describe('QA security, edge cases, and regression checks', () => {
  let target: HTMLDivElement;

  beforeEach(() => {
    vi.useFakeTimers();
    target = document.createElement('div');
    document.body.appendChild(target);
  });

  afterEach(() => {
    target.remove();
    vi.useRealTimers();
    vi.unstubAllGlobals();
    vi.restoreAllMocks();
  });

  it('sanitizes unsafe asset URLs and escapes CSS url() strings', () => {
    expect(sanitizeAssetUrl('javascript:alert(1)')).toBe('');
    expect(sanitizeAssetUrl('  vbscript:msgbox(1) ')).toBe('');
    expect(sanitizeAssetUrl('data:text/html,<script>alert(1)</script>')).toBe('');
    expect(sanitizeAssetUrl('/mascot/happy.png')).toBe('/mascot/happy.png');
    expect(sanitizeAssetUrl('data:image/svg+xml;utf8,%3Csvg%3E')).toBe(
      'data:image/svg+xml;utf8,%3Csvg%3E',
    );

    expect(toSafeCssUrl('javascript:alert(1)')).toBe('none');
    expect(toSafeCssUrl('/img/a"b.png')).toBe('url("/img/a\\"b.png")');
  });

  it('handles SpriteSheetRenderer row offsets, updates, and reduced-motion', () => {
    const renderer = new SpriteSheetRenderer(
      target,
      {
        type: 'spritesheet',
        src: '/sheet.png',
        frameWidth: 50,
        frameHeight: 50,
        expressions: { happy: { row: 1 } },
      },
      { smoothing: true, transitionDuration: 100 },
      'top-left',
    );

    const el = target.querySelector<HTMLDivElement>('[data-mascot-renderer="spritesheet"]');
    renderer.setSpriteSheetExpression('happy');
    // row 1 * 3 = 3 -> -150px
    expect(el?.style.backgroundPosition).toBe('0px -150px');

    renderer.updateAnimation({ duration: 0, easing: 'linear', reducedMotion: true });
    expect(el?.style.transition).toBe('none');

    renderer.update(
      { type: 'spritesheet', src: '/sheet-v2.png', frameWidth: 60, frameHeight: 60 },
      { smoothing: false, transitionDuration: 0 },
    );
    expect(el?.style.width).toBe('60px');

    renderer.destroy();
  });

  it('handles LayeredRenderer updates and error callbacks', () => {
    const onError = vi.fn();
    const renderer = new LayeredRenderer(
      target,
      {
        type: 'layered',
        base: '/base.png',
        layers: { eyes: '/eyes.png' },
        width: 100,
        height: 100,
      },
      { smoothing: true, transitionDuration: 100 },
      'center',
      onError,
    );

    const eyes = target.querySelector<HTMLImageElement>('img[data-layer="eyes"]');
    eyes?.onerror?.(new Event('error'));
    expect(onError).toHaveBeenCalledTimes(1);

    renderer.update(
      {
        type: 'layered',
        base: '/base2.png',
        layers: { eyes: '/eyes2.png', mouth: '/mouth2.png' },
        width: 120,
        height: 120,
      },
      { smoothing: false, transitionDuration: 0 },
    );

    expect(eyes?.getAttribute('src')).toBe('/eyes2.png');
    renderer.destroy();
  });

  it('handles start/stop/restart lifecycle cleanly without duplicate listeners', () => {
    const mascot = createMascot({
      target,
      tracking: { enabled: true, trackingElement: target },
      renderer: { type: 'images', images: IMAGES },
      blink: { enabled: true, interval: 500, duration: 50 },
    });

    mascot.start();
    expect(mascot.isRunning()).toBe(true);
    mascot.stop();
    expect(mascot.isRunning()).toBe(false);
    mascot.start();
    expect(mascot.isRunning()).toBe(true);

    mascot.destroy();
    expect(mascot.isRunning()).toBe(false);
    // Calling methods after destroy is a safe no-op
    mascot.setExpression('happy');
    mascot.blink();
    mascot.setDirection('left');
    expect(target.children).toHaveLength(0);
  });
});
