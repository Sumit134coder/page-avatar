import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { IdleDetector } from '../src/idle/idle-detector.js';

describe('IdleDetector', () => {
  beforeEach(() => {
    vi.useFakeTimers();
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it('emits idleStart after timeout and idleEnd on activity', () => {
    const onIdleStart = vi.fn();
    const onIdleEnd = vi.fn();
    const detector = new IdleDetector({
      timeout: 1000,
      onIdleStart,
      onIdleEnd,
    });

    detector.start();
    vi.advanceTimersByTime(999);
    expect(onIdleStart).not.toHaveBeenCalled();

    vi.advanceTimersByTime(1);
    expect(onIdleStart).toHaveBeenCalledTimes(1);
    expect(detector.isIdle()).toBe(true);

    detector.notifyActivity();
    expect(onIdleEnd).toHaveBeenCalledTimes(1);
    expect(detector.isIdle()).toBe(false);

    detector.destroy();
  });

  it('resets timeout on pointer activity', () => {
    const onIdleStart = vi.fn();
    const onIdleEnd = vi.fn();
    const detector = new IdleDetector({
      timeout: 1000,
      onIdleStart,
      onIdleEnd,
    });

    detector.start();
    vi.advanceTimersByTime(700);
    detector.notifyActivity();
    vi.advanceTimersByTime(700);
    expect(onIdleStart).not.toHaveBeenCalled();

    vi.advanceTimersByTime(300);
    expect(onIdleStart).toHaveBeenCalledTimes(1);

    detector.destroy();
  });
});
