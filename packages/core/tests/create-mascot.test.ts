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

describe('createMascot Phase 3 expressions, blinking, idle, and state independence', () => {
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

  it('maintains independent direction, expression, blinking, and temporary reactions', () => {
    const mascot = createMascot({
      target,
      tracking: { thresholdX: 30, thresholdY: 30, trackingElement: target },
      renderer: { type: 'images', images: IMAGES },
      expressions: {
        default: 'neutral',
        assets: {
          happy: '/happy.png',
          surprised: { left: '/surprised-left.png', center: '/surprised-center.png' },
        },
      },
      blink: { enabled: false, duration: 120 },
      idle: { enabled: false },
    });

    const onExpressionChange = vi.fn();
    const onReaction = vi.fn();
    const onBlinkStart = vi.fn();
    const onBlinkEnd = vi.fn();

    mascot.on('expressionChange', onExpressionChange);
    mascot.on('reaction', onReaction);
    mascot.on('blinkStart', onBlinkStart);
    mascot.on('blinkEnd', onBlinkEnd);

    mascot.start();

    // Look left while neutral
    dispatchPointerMove(target, 100, 150);
    expect(mascot.getDirection()).toBe('left');
    expect(mascot.getExpression()).toBe('neutral');

    // Switch to happy without changing direction
    mascot.setExpression('happy');
    expect(mascot.getDirection()).toBe('left');
    expect(mascot.getExpression()).toBe('happy');
    expect(onExpressionChange).toHaveBeenCalledWith('happy', 'neutral');

    // Trigger temporary reaction while looking left and blinking simultaneously
    mascot.setExpression('surprised', { duration: 1000 });
    expect(onReaction).toHaveBeenCalledWith('surprised', { duration: 1000 });
    expect(mascot.getExpression()).toBe('surprised');
    expect(mascot.getDirection()).toBe('left');

    mascot.blink();
    expect(mascot.isBlinking()).toBe(true);
    expect(onBlinkStart).toHaveBeenCalledTimes(1);
    expect(mascot.getExpression()).toBe('surprised');
    expect(mascot.getDirection()).toBe('left');

    vi.advanceTimersByTime(120);
    expect(mascot.isBlinking()).toBe(false);
    expect(onBlinkEnd).toHaveBeenCalledTimes(1);

    // Move right while still surprised
    dispatchPointerMove(target, 210, 150);
    expect(mascot.getDirection()).toBe('right');
    expect(mascot.getExpression()).toBe('surprised');

    // Remaining 880ms -> restores to 'happy' while still facing 'right'
    vi.advanceTimersByTime(880);
    expect(mascot.getExpression()).toBe('happy');
    expect(mascot.getDirection()).toBe('right');

    const state = mascot.getState();
    expect(state.direction).toBe('right');
    expect(state.expression).toBe('happy');
    expect(state.isBlinking).toBe(false);
    expect(state.isIdle).toBe(false);

    mascot.destroy();
  });

  it('preserves expression on idle unless configured, and restores pre-idle expression on activity', () => {
    const mascot = createMascot({
      target,
      tracking: { thresholdX: 30, thresholdY: 30, trackingElement: target },
      renderer: { type: 'images', images: IMAGES },
      idle: {
        enabled: true,
        timeout: 400,
        direction: 'center',
      },
    });

    mascot.start();
    mascot.setExpression('excited');

    // Idle without idle.expression preserves 'excited'
    vi.advanceTimersByTime(400);
    expect(mascot.isIdle()).toBe(true);
    expect(mascot.getExpression()).toBe('excited');

    // Return to active before testing configured idle.expression
    dispatchPointerMove(target, 150, 150);
    expect(mascot.isIdle()).toBe(false);

    // Configure idle.expression -> sleepy on idle, restore on activity
    const onIdleAnimStart = vi.fn();
    mascot.on('idleAnimationStart', onIdleAnimStart);
    mascot.updateConfig({
      idle: { enabled: true, timeout: 300, expression: 'sleepy', blinkOnIdle: true },
    });

    vi.advanceTimersByTime(300);
    expect(mascot.isIdle()).toBe(true);
    expect(mascot.getExpression()).toBe('sleepy');
    expect(onIdleAnimStart).toHaveBeenCalledWith({ direction: 'center', expression: 'sleepy' });

    // Activity ends idle and restores 'excited'
    dispatchPointerMove(target, 150, 150);
    expect(mascot.isIdle()).toBe(false);
    expect(mascot.getExpression()).toBe('excited');

    mascot.destroy();
  });

  it('cleans up timers and listeners on destroy', () => {
    const mascot = createMascot({
      target,
      renderer: { type: 'images', images: IMAGES },
      blink: { enabled: true, interval: 200, duration: 50 },
      idle: { enabled: true, timeout: 300, expression: 'sleepy' },
    });

    const onBlink = vi.fn();
    const onIdle = vi.fn();
    mascot.on('blinkStart', onBlink);
    mascot.on('idleStart', onIdle);

    mascot.start();
    mascot.setExpression('surprised', { duration: 500 });
    mascot.destroy();

    vi.advanceTimersByTime(2000);
    expect(onBlink).not.toHaveBeenCalled();
    expect(onIdle).not.toHaveBeenCalled();
  });

  it('supports CSS selector target and manual setDirection()', () => {
    target.id = 'mascot-selector-target';
    const mascot = createMascot({
      target: '#mascot-selector-target',
      renderer: { type: 'images', images: IMAGES },
    });

    mascot.start();
    mascot.setDirection('top-left');
    expect(mascot.getDirection()).toBe('top-left');
    mascot.destroy();

    expect(() =>
      createMascot({
        target: '#non-existent-element',
        renderer: { type: 'images', images: IMAGES },
      }),
    ).toThrow(/could not find element matching selector/i);
  });
});
