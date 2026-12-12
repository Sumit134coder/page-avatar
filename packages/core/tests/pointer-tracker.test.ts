// @vitest-environment jsdom
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { PointerTracker } from '../src/tracking/pointer-tracker.js';

function createPointerEvent(
  type: string,
  options: { clientX?: number; clientY?: number; pointerType?: string } = {},
): Event {
  const event = new Event(type, { bubbles: true }) as Event & {
    clientX: number;
    clientY: number;
    pointerType: string;
  };
  event.clientX = options.clientX ?? 0;
  event.clientY = options.clientY ?? 0;
  event.pointerType = options.pointerType ?? 'mouse';
  return event;
}

describe('PointerTracker', () => {
  let target: HTMLDivElement;

  beforeEach(() => {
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
    vi.unstubAllGlobals();
    vi.restoreAllMocks();
  });

  it('tracks mouse and pen pointer movement relative to target center', () => {
    const onMove = vi.fn();
    const tracker = new PointerTracker({ target, trackingElement: target, onMove });
    tracker.start();

    // Target center is (150, 150)
    target.dispatchEvent(
      createPointerEvent('pointermove', { clientX: 200, clientY: 110, pointerType: 'mouse' }),
    );
    expect(onMove).toHaveBeenLastCalledWith({ x: 50, y: -40 });

    target.dispatchEvent(
      createPointerEvent('pointermove', { clientX: 120, clientY: 190, pointerType: 'pen' }),
    );
    expect(onMove).toHaveBeenLastCalledWith({ x: -30, y: 40 });

    tracker.destroy();
  });

  it('ignores non-mouse/pen pointer types such as touch', () => {
    const onMove = vi.fn();
    const tracker = new PointerTracker({ target, trackingElement: target, onMove });
    tracker.start();

    target.dispatchEvent(
      createPointerEvent('pointermove', { clientX: 200, clientY: 200, pointerType: 'touch' }),
    );
    expect(onMove).not.toHaveBeenCalled();

    tracker.destroy();
  });

  it('supports start, stop, and disabled state', () => {
    const onMove = vi.fn();
    const tracker = new PointerTracker({
      target,
      trackingElement: target,
      enabled: false,
      onMove,
    });
    tracker.start();

    target.dispatchEvent(createPointerEvent('pointermove', { clientX: 200, clientY: 200 }));
    expect(onMove).not.toHaveBeenCalled();

    tracker.setEnabled(true);
    tracker.start();
    target.dispatchEvent(createPointerEvent('pointermove', { clientX: 200, clientY: 200 }));
    expect(onMove).toHaveBeenCalledTimes(1);

    tracker.stop();
    target.dispatchEvent(createPointerEvent('pointermove', { clientX: 220, clientY: 220 }));
    expect(onMove).toHaveBeenCalledTimes(1);

    tracker.destroy();
  });

  it('supports custom referenceElement and pointerleave handling', () => {
    const refEl = document.createElement('div');
    vi.spyOn(refEl, 'getBoundingClientRect').mockReturnValue({
      left: 0,
      top: 0,
      width: 40,
      height: 40,
      right: 40,
      bottom: 40,
      x: 0,
      y: 0,
      toJSON: () => ({}),
    });

    const onMove = vi.fn();
    const onLeave = vi.fn();
    const tracker = new PointerTracker({
      target,
      referenceElement: refEl,
      trackingElement: target,
      onMove,
      onLeave,
    });

    tracker.start();
    target.dispatchEvent(createPointerEvent('pointermove', { clientX: 50, clientY: 50 }));
    expect(onMove).toHaveBeenCalledWith({ x: 30, y: 30 });

    target.dispatchEvent(createPointerEvent('pointerleave'));
    expect(onLeave).toHaveBeenCalledTimes(1);

    tracker.destroy();
  });
});
