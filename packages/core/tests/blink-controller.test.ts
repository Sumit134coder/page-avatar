// @vitest-environment jsdom
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { BlinkController } from '../src/blink/blink-controller.js';

describe('BlinkController', () => {
  beforeEach(() => {
    vi.useFakeTimers();
  });

  afterEach(() => {
    vi.useRealTimers();
    vi.restoreAllMocks();
  });

  it('triggers manual single and double blinks with configurable duration', () => {
    const onStart = vi.fn();
    const onEnd = vi.fn();
    const controller = new BlinkController({
      config: { enabled: false, duration: 150, doubleGap: 100 },
      onBlinkStart: onStart,
      onBlinkEnd: onEnd,
    });

    // Single blink
    expect(controller.trigger()).toBe(true);
    expect(controller.isBlinking()).toBe(true);
    expect(onStart).toHaveBeenCalledTimes(1);

    // Overlap is ignored while blinking
    expect(controller.trigger()).toBe(false);

    vi.advanceTimersByTime(150);
    expect(controller.isBlinking()).toBe(false);
    expect(onEnd).toHaveBeenCalledTimes(1);

    // Double blink with custom duration
    expect(controller.trigger({ count: 2, duration: 80, doubleGap: 60 })).toBe(true);
    expect(onStart).toHaveBeenCalledTimes(2);
    vi.advanceTimersByTime(80);
    expect(onEnd).toHaveBeenCalledTimes(2);
    expect(controller.isBlinking()).toBe(false);

    vi.advanceTimersByTime(60);
    expect(onStart).toHaveBeenCalledTimes(3);
    expect(controller.isBlinking()).toBe(true);
    vi.advanceTimersByTime(80);
    expect(onEnd).toHaveBeenCalledTimes(3);
    expect(controller.isBlinking()).toBe(false);

    controller.destroy();
  });

  it('runs automatic blinking within configured interval and cleans up on stop/destroy', () => {
    vi.spyOn(Math, 'random').mockReturnValue(0.5);
    const onStart = vi.fn();
    const onEnd = vi.fn();

    const controller = new BlinkController({
      config: { enabled: true, interval: [1000, 2000], duration: 100 },
      onBlinkStart: onStart,
      onBlinkEnd: onEnd,
    });

    controller.start();

    // 1000 + 0.5 * (2000 - 1000) = 1500ms
    vi.advanceTimersByTime(1500);
    expect(onStart).toHaveBeenCalledTimes(1);
    vi.advanceTimersByTime(100);
    expect(onEnd).toHaveBeenCalledTimes(1);

    controller.stop();
    vi.advanceTimersByTime(5000);
    expect(onStart).toHaveBeenCalledTimes(1);

    controller.destroy();
  });

  it('cancels an active blink cleanly', () => {
    const onStart = vi.fn();
    const onEnd = vi.fn();
    const controller = new BlinkController({
      config: { enabled: false, duration: 200 },
      onBlinkStart: onStart,
      onBlinkEnd: onEnd,
    });

    controller.trigger();
    expect(controller.isBlinking()).toBe(true);
    controller.cancel();
    expect(controller.isBlinking()).toBe(false);
    expect(onEnd).toHaveBeenCalledTimes(1);

    vi.advanceTimersByTime(300);
    expect(onEnd).toHaveBeenCalledTimes(1);
  });

  it('resolves custom blink assets per expression and direction', () => {
    const controller = new BlinkController({
      config: {
        asset: '/blink/default.png',
        assets: {
          happy: {
            center: '/blink/happy-center.png',
            left: '/blink/happy-left.png',
          },
        },
      },
      onBlinkStart: vi.fn(),
      onBlinkEnd: vi.fn(),
    });

    expect(controller.resolveBlinkAsset('happy', 'left')).toBe('/blink/happy-left.png');
    expect(controller.resolveBlinkAsset('happy', 'right')).toBe('/blink/happy-center.png');
    expect(controller.resolveBlinkAsset('sad', 'top')).toBe('/blink/default.png');
  });
});
