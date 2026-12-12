// @vitest-environment jsdom
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { AnimationController } from '../src/animation/animation-controller.js';

describe('AnimationController', () => {
  beforeEach(() => {
    vi.useFakeTimers();
  });

  afterEach(() => {
    vi.useRealTimers();
    vi.restoreAllMocks();
  });

  it('starts, completes, and cancels animations with priority handling', () => {
    const onStart = vi.fn();
    const onEnd = vi.fn();

    const controller = new AnimationController({
      config: { duration: 200, easing: 'ease-out', reducedMotion: false },
      onStart,
      onEnd,
    });

    // Start expression animation (priority 3)
    expect(controller.startAnimation({ type: 'expression', name: 'happy' })).toBe(true);
    expect(controller.getState().active).toBe(true);
    expect(onStart).toHaveBeenCalledTimes(1);

    // Lower priority idle (priority 1) cannot interrupt active expression
    expect(controller.startAnimation({ type: 'idle', name: 'idle' })).toBe(false);
    expect(onStart).toHaveBeenCalledTimes(1);

    // Higher priority reaction (priority 4) preempts active expression
    expect(controller.startAnimation({ type: 'reaction', name: 'surprised', duration: 300 })).toBe(
      true,
    );
    expect(onEnd).toHaveBeenCalledWith(expect.objectContaining({ name: 'happy' }), false);
    expect(onStart).toHaveBeenCalledTimes(2);

    // Cancel active reaction
    expect(controller.cancel()).toBe(true);
    expect(controller.getState().active).toBe(false);
    expect(onEnd).toHaveBeenLastCalledWith(expect.objectContaining({ name: 'surprised' }), false);

    // Complete naturally
    controller.startAnimation({ type: 'blink', name: 'blink', duration: 100 });
    vi.advanceTimersByTime(100);
    expect(controller.getState().active).toBe(false);
    expect(onEnd).toHaveBeenLastCalledWith(expect.objectContaining({ name: 'blink' }), true);
  });

  it('respects prefers-reduced-motion', () => {
    vi.stubGlobal('matchMedia', (query: string) => ({
      matches: query === '(prefers-reduced-motion: reduce)',
      media: query,
      addEventListener: vi.fn(),
      removeEventListener: vi.fn(),
    }));

    const onEnd = vi.fn();
    const controller = new AnimationController({
      config: { duration: 250, reducedMotion: 'system' },
      onEnd,
    });

    expect(controller.isReducedMotion()).toBe(true);
    expect(controller.getDuration()).toBe(0);

    controller.startAnimation({ type: 'expression', name: 'happy' });
    // Completes immediately with duration 0
    expect(controller.getState().active).toBe(false);
    expect(onEnd).toHaveBeenCalledWith(expect.objectContaining({ duration: 0 }), true);

    vi.unstubAllGlobals();
  });
});
