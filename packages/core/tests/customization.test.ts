// @vitest-environment jsdom
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { createMascot } from '../src/engine/create-mascot.js';
import { ExpressionManager } from '../src/expressions/expression-manager.js';
import type { MascotDirection } from '../src/types/index.js';

const IMAGES: Record<MascotDirection, string> = {
  'top-left': '/base/tl.png',
  top: '/base/t.png',
  'top-right': '/base/tr.png',
  left: '/base/l.png',
  center: '/base/c.png',
  right: '/base/r.png',
  'bottom-left': '/base/bl.png',
  bottom: '/base/b.png',
  'bottom-right': '/base/br.png',
};

function dispatchPointerMove(el: EventTarget, clientX: number, clientY: number): void {
  const event = new Event('pointermove', { bubbles: true }) as Event & {
    clientX: number;
    clientY: number;
    pointerType: string;
  };
  event.clientX = clientX;
  event.clientY = clientY;
  event.pointerType = 'mouse';
  el.dispatchEvent(event);
}

describe('Phase 5 Customization, Positioning, Sizing, Responsive, Interaction & A11y', () => {
  let target: HTMLDivElement;

  beforeEach(() => {
    vi.useFakeTimers();
    target = document.createElement('div');
    document.body.appendChild(target);
    vi.spyOn(target, 'getBoundingClientRect').mockReturnValue({
      left: 100,
      top: 100,
      width: 100,
      height: 100,
      right: 200,
      bottom: 200,
      x: 100,
      y: 100,
      toJSON: () => ({}),
    });
    vi.stubGlobal('requestAnimationFrame', (cb: FrameRequestCallback) => {
      cb(0);
      return 1;
    });
    vi.stubGlobal('cancelAnimationFrame', vi.fn());
  });

  afterEach(() => {
    target.remove();
    vi.useRealTimers();
    vi.unstubAllGlobals();
    vi.restoreAllMocks();
  });

  it('applies positioning presets, offsets, zIndex, and runtime setPosition/setSize', () => {
    const mascot = createMascot({
      target,
      position: { preset: 'bottom-right', offsetX: 16, offsetY: 20, zIndex: 50 },
      size: { width: 120, height: 120, aspectRatio: '1 / 1' },
      renderer: { type: 'images', images: IMAGES },
    });

    expect(target.style.position).toBe('fixed');
    expect(target.style.bottom).toBe('20px');
    expect(target.style.right).toBe('16px');
    expect(target.style.zIndex).toBe('50');
    expect(target.style.width).toBe('120px');
    expect(target.style.height).toBe('120px');
    expect(target.style.aspectRatio).toBe('1 / 1');

    mascot.setPosition('top-left');
    expect(target.style.top).toBe('24px');
    expect(target.style.left).toBe('24px');
    expect(target.style.bottom).toBe('');

    mascot.setSize({ width: 160, height: 160, scale: 1.25 });
    expect(target.style.width).toBe('160px');
    expect(target.style.transform).toBe('scale(1.25)');

    mascot.destroy();
    expect(target.style.position).toBe('');
    expect(target.style.width).toBe('');
  });

  it('supports horizontal, vertical, disabled tracking modes and onLeave behaviors', () => {
    const mascot = createMascot({
      target,
      tracking: {
        mode: 'horizontal',
        thresholdX: 20,
        thresholdY: 20,
        trackingElement: target,
        onLeave: 'last',
      },
      renderer: { type: 'images', images: IMAGES },
    });

    mascot.start();
    // Diagonal top-right -> horizontal mode locks vertical to middle -> 'right'
    dispatchPointerMove(target, 210, 90);
    expect(mascot.getDirection()).toBe('right');

    // Pointer leave with onLeave: 'last' preserves 'right'
    target.dispatchEvent(new Event('pointerleave'));
    expect(mascot.getDirection()).toBe('right');

    // Switch to vertical mode + onLeave: 'neutral'
    mascot.setTracking({ mode: 'vertical', onLeave: 'neutral' });
    dispatchPointerMove(target, 210, 90);
    expect(mascot.getDirection()).toBe('top');

    target.dispatchEvent(new Event('pointerleave'));
    expect(mascot.getDirection()).toBe('center');

    // Disabled tracking mode ignores pointer moves
    mascot.setTracking({ mode: 'disabled' });
    dispatchPointerMove(target, 210, 210);
    expect(mascot.getDirection()).toBe('center');

    mascot.destroy();
  });

  it('supports direction-first vs expression-first asset fallback strategies', () => {
    const assets = {
      happy: { center: '/happy/center.png' },
      neutral: { 'top-left': '/neutral/tl.png', center: '/neutral/center.png' },
    };

    const exprFirst = new ExpressionManager({
      config: { default: 'neutral', fallbackStrategy: 'expression-first', assets },
    });
    expect(exprFirst.resolveImageForDirection('happy', 'top-left', IMAGES)).toBe(
      '/happy/center.png',
    );

    const dirFirst = new ExpressionManager({
      config: { default: 'neutral', fallbackStrategy: 'direction-first', assets },
    });
    expect(dirFirst.resolveImageForDirection('happy', 'top-left', IMAGES)).toBe('/neutral/tl.png');
  });

  it('evaluates responsive breakpoints and touch-only pointer capability', () => {
    vi.stubGlobal('matchMedia', (query: string) => ({
      matches: query === '(max-width: 767px)' || query === '(hover: none) and (pointer: coarse)',
      media: query,
      addEventListener: vi.fn(),
      removeEventListener: vi.fn(),
    }));

    const mascot = createMascot({
      target,
      renderer: { type: 'images', images: IMAGES },
      responsive: {
        enabled: true,
        disableTrackingOnTouchOnly: true,
        mobile: { width: 80, height: 80, position: 'bottom-right' },
        desktop: { width: 140, height: 140 },
      },
    });

    expect(target.style.width).toBe('80px');
    expect(target.style.bottom).toBe('24px');

    mascot.start();
    // Tracking is disabled because touch-only was detected
    dispatchPointerMove(target, 210, 150);
    expect(mascot.getDirection()).toBe('center');

    mascot.destroy();
  });

  it('supports interaction reactions, keyboard activation, ARIA labels, and decorative mode', () => {
    const onClick = vi.fn();
    const mascot = createMascot({
      target,
      renderer: { type: 'images', images: IMAGES },
      interaction: {
        clickable: true,
        clickReaction: { expression: 'excited', duration: 500 },
        hoverReaction: 'happy',
        onClick,
      },
      accessibility: {
        ariaLabel: 'Helper Bot',
      },
    });

    expect(target.getAttribute('role')).toBe('button');
    expect(target.getAttribute('aria-label')).toBe('Helper Bot');
    expect(target.tabIndex).toBe(0);
    expect(target.style.cursor).toBe('pointer');

    target.dispatchEvent(new Event('pointerenter'));
    expect(mascot.getExpression()).toBe('happy');

    target.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', bubbles: true }));
    expect(onClick).toHaveBeenCalledTimes(1);
    expect(mascot.getExpression()).toBe('excited');

    vi.advanceTimersByTime(500);
    expect(mascot.getExpression()).toBe('happy');

    // Decorative mode hides from screen readers
    mascot.updateConfig({ accessibility: { decorative: true } });
    expect(target.getAttribute('aria-hidden')).toBe('true');
    expect(target.getAttribute('role')).toBeNull();

    mascot.destroy();
  });

  it('validates invalid configuration values with clear errors', () => {
    expect(() =>
      createMascot({
        target,
        tracking: { thresholdX: -10 },
        renderer: { type: 'images', images: IMAGES },
      }),
    ).toThrow(/thresholdX/);

    expect(() =>
      createMascot({
        target,
        tracking: { smoothing: { intensity: 1.5 } },
        renderer: { type: 'images', images: IMAGES },
      }),
    ).toThrow(/intensity/);
  });
});
