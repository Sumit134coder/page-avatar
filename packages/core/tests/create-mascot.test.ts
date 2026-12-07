// @vitest-environment jsdom
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { createMascot } from '../src/engine/create-mascot.js';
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

describe('createMascot lifecycle and events', () => {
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

  it('emits ready, tracks direction changes without duplicates, and handles idle', async () => {
    const mascot = createMascot({
      target,
      tracking: {
        thresholdX: 30,
        thresholdY: 30,
        trackingElement: target,
        smoothing: true,
      },
      idle: {
        enabled: true,
        timeout: 500,
        direction: 'bottom',
      },
      renderer: {
        type: 'images',
        images: IMAGES,
      },
    });

    const onReady = vi.fn();
    const onDirection = vi.fn();
    const onIdleStart = vi.fn();
    const onIdleEnd = vi.fn();

    mascot.on('ready', onReady);
    const unsubscribeDir = mascot.on('directionChange', onDirection);
    mascot.on('idleStart', onIdleStart);
    mascot.on('idleEnd', onIdleEnd);

    await Promise.resolve();
    expect(onReady).toHaveBeenCalledTimes(1);

    mascot.start();
    expect(mascot.isRunning()).toBe(true);

    // Move right twice -> only one directionChange event
    dispatchPointerMove(target, 210, 150);
    dispatchPointerMove(target, 220, 150);
    expect(mascot.getDirection()).toBe('right');
    expect(onDirection).toHaveBeenCalledTimes(1);
    expect(onDirection).toHaveBeenLastCalledWith('right', 'center');

    // Trigger idle timeout -> transitions to configured idle direction ('bottom')
    vi.advanceTimersByTime(500);
    expect(mascot.isIdle()).toBe(true);
    expect(onIdleStart).toHaveBeenCalledWith('bottom');
    expect(mascot.getDirection()).toBe('bottom');

    // Move again -> emits idleEnd
    dispatchPointerMove(target, 150, 100);
    expect(mascot.isIdle()).toBe(false);
    expect(onIdleEnd).toHaveBeenCalledTimes(1);
    expect(mascot.getDirection()).toBe('top');

    // Unsubscribe and verify no further directionChange callbacks
    unsubscribeDir();
    const callsBefore = onDirection.mock.calls.length;
    dispatchPointerMove(target, 100, 150);
    expect(onDirection).toHaveBeenCalledTimes(callsBefore);

    mascot.stop();
    expect(mascot.isRunning()).toBe(false);

    mascot.destroy();
    expect(target.children).toHaveLength(0);
  });

  it('supports runtime updateConfig including switching renderer mode', () => {
    const mascot = createMascot({
      target,
      tracking: { thresholdX: 30, thresholdY: 30, trackingElement: target },
      renderer: { type: 'images', images: IMAGES },
    });

    mascot.start();
    expect(target.querySelector('[data-mascot-renderer="images"]')).not.toBeNull();

    mascot.updateConfig({
      tracking: { thresholdX: 100, thresholdY: 100, smoothing: false },
      renderer: {
        type: 'spritesheet',
        src: '/sheet.png',
        frameWidth: 80,
        frameHeight: 80,
      },
    });

    expect(target.querySelector('[data-mascot-renderer="images"]')).toBeNull();
    expect(target.querySelector('[data-mascot-renderer="spritesheet"]')).not.toBeNull();

    // dx = 60 is now within thresholdX = 100 -> stays center
    dispatchPointerMove(target, 210, 150);
    expect(mascot.getDirection()).toBe('center');

    mascot.destroy();
  });
});
