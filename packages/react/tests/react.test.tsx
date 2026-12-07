// @vitest-environment jsdom
import { act, createRef, StrictMode } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { renderToString } from 'react-dom/server';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { Mascot, useMascot, type MascotHandle } from '../src/index.js';

(globalThis as Record<string, unknown>).IS_REACT_ACT_ENVIRONMENT = true;

describe('@page-avatar/react', () => {
  let container: HTMLDivElement;
  let root: Root | null = null;

  beforeEach(() => {
    vi.useFakeTimers();
    container = document.createElement('div');
    document.body.appendChild(container);
  });

  afterEach(() => {
    if (root) {
      act(() => {
        root?.unmount();
      });
      root = null;
    }
    container.remove();
    vi.useRealTimers();
    vi.restoreAllMocks();
  });

  it('mounts <Mascot />, forwards imperative ref, updates props without reinitializing, and cleans up', () => {
    const ref = createRef<MascotHandle>();
    const onExpressionChange = vi.fn();

    root = createRoot(container);
    act(() => {
      root!.render(
        <Mascot
          ref={ref}
          expression="happy"
          width={140}
          height={140}
          onExpressionChange={onExpressionChange}
          config={{ tracking: { enabled: true }, blink: { enabled: false } }}
        />,
      );
    });

    expect(container.querySelector('[data-mascot-renderer="images"]')).not.toBeNull();
    const firstInstance = ref.current?.getInstance();
    expect(firstInstance).not.toBeNull();
    expect(ref.current?.getState().expression).toBe('happy');

    // Update expression prop -> does not recreate core engine
    act(() => {
      root!.render(
        <Mascot
          ref={ref}
          expression="surprised"
          width={140}
          height={140}
          onExpressionChange={onExpressionChange}
          config={{ tracking: { enabled: true }, blink: { enabled: false } }}
        />,
      );
    });

    expect(ref.current?.getInstance()).toBe(firstInstance);
    expect(ref.current?.getState().expression).toBe('surprised');

    // Imperative blink
    act(() => {
      ref.current?.blink({ duration: 100 });
    });
    expect(ref.current?.getState().isBlinking).toBe(true);
    act(() => {
      vi.advanceTimersByTime(100);
    });
    expect(ref.current?.getState().isBlinking).toBe(false);

    // Unmount cleans up DOM
    act(() => {
      root!.unmount();
    });
    root = null;
    expect(container.children).toHaveLength(0);
  });

  it('works with useMascot() hook and reactive state updates', () => {
    let latestState = { direction: '', expression: '', isBlinking: false };
    let triggerBlink: (() => void) | null = null;
    let triggerHappy: (() => void) | null = null;
    let triggerDir: (() => void) | null = null;

    function HookDemo() {
      const { ref, state, setExpression, setDirection, blink } = useMascot({
        tracking: { enabled: true },
        blink: { enabled: false },
      });

      latestState = {
        direction: state.direction,
        expression: state.expression,
        isBlinking: state.isBlinking,
      };
      triggerBlink = () => blink({ duration: 80 });
      triggerHappy = () => setExpression('love');
      triggerDir = () => setDirection('top-right');

      return <div ref={ref} style={{ width: 120, height: 120 }} />;
    }

    root = createRoot(container);
    act(() => {
      root!.render(<HookDemo />);
    });

    expect(latestState.direction).toBe('center');
    expect(latestState.expression).toBe('neutral');

    act(() => {
      triggerHappy?.();
      triggerDir?.();
      triggerBlink?.();
    });

    expect(latestState.expression).toBe('love');
    expect(latestState.direction).toBe('top-right');
    expect(latestState.isBlinking).toBe(true);

    act(() => {
      vi.advanceTimersByTime(80);
    });
    expect(latestState.isBlinking).toBe(false);
  });

  it('handles React StrictMode double-mount cleanly', () => {
    const ref = createRef<MascotHandle>();
    root = createRoot(container);

    act(() => {
      root!.render(
        <StrictMode>
          <Mascot ref={ref} expression="excited" />
        </StrictMode>,
      );
    });

    expect(container.querySelectorAll('[data-mascot-renderer="images"]')).toHaveLength(1);
    expect(ref.current?.getState().expression).toBe('excited');
  });

  it('renders cleanly during SSR without accessing window/document', () => {
    const html = renderToString(<Mascot expression="happy" width={140} height={140} />);
    expect(html).toContain('<div');
    expect(html).toContain('140px');
  });

  it('matches Vanilla @page-avatar/core state for identical configuration', async () => {
    const { createMascot } = await import('@page-avatar/core');
    const vanillaTarget = document.createElement('div');
    document.body.appendChild(vanillaTarget);

    const shared = {
      tracking: { enabled: true },
      expressions: { default: 'neutral' as const },
      blink: { enabled: false, duration: 100 },
    };

    const vanilla = createMascot({
      target: vanillaTarget,
      ...shared,
      renderer: {
        type: 'images',
        images: {
          'top-left': '/a.png',
          top: '/a.png',
          'top-right': '/a.png',
          left: '/a.png',
          center: '/a.png',
          right: '/a.png',
          'bottom-left': '/a.png',
          bottom: '/a.png',
          'bottom-right': '/a.png',
        },
      },
    });
    vanilla.start();

    const ref = createRef<MascotHandle>();
    root = createRoot(container);
    act(() => {
      root!.render(<Mascot ref={ref} config={shared} />);
    });

    vanilla.setExpression('happy');
    vanilla.setDirection('top-right');
    vanilla.blink();

    act(() => {
      ref.current?.setExpression('happy');
      ref.current?.setDirection('top-right');
      ref.current?.blink();
    });

    expect(ref.current?.getState().expression).toBe(vanilla.getState().expression);
    expect(ref.current?.getState().direction).toBe(vanilla.getState().direction);
    expect(ref.current?.getState().isBlinking).toBe(vanilla.getState().isBlinking);

    // Runtime customization methods via imperative ref
    act(() => {
      ref.current?.setPosition({ preset: 'bottom-left', offsetX: 12, offsetY: 16 });
      ref.current?.setSize({ width: 180, height: 180 });
      ref.current?.setTracking({ mode: 'horizontal' });
    });

    const mascotDiv = container.firstElementChild as HTMLElement;
    expect(mascotDiv.style.position).toBe('fixed');
    expect(mascotDiv.style.left).toBe('12px');
    expect(mascotDiv.style.width).toBe('180px');

    vanilla.destroy();
    vanillaTarget.remove();
  });
});
