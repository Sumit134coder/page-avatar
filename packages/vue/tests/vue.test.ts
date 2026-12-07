// @vitest-environment jsdom
import { createApp, defineComponent, h, nextTick, ref } from 'vue';
import { renderToString } from 'vue/server-renderer';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { Mascot, useMascot, type MascotHandle } from '../src/index.js';

describe('@page-avatar/vue', () => {
  let container: HTMLDivElement;

  beforeEach(() => {
    vi.useFakeTimers();
    container = document.createElement('div');
    document.body.appendChild(container);
  });

  afterEach(() => {
    container.remove();
    vi.useRealTimers();
    vi.restoreAllMocks();
  });

  it('mounts <Mascot />, updates expression prop, forwards emits, and cleans up', async () => {
    const onExpressionChange = vi.fn();
    const expression = ref<'neutral' | 'happy' | 'surprised'>('happy');
    const mascotHandle = ref<MascotHandle | null>(null);

    const App = defineComponent({
      setup() {
        return () =>
          h(Mascot, {
            ref: mascotHandle,
            expression: expression.value,
            width: 140,
            height: 140,
            config: { tracking: { enabled: true }, blink: { enabled: false } },
            onExpressionChange,
          });
      },
    });

    const app = createApp(App);
    app.mount(container);
    await nextTick();

    expect(container.querySelector('[data-mascot-renderer="images"]')).not.toBeNull();
    const firstInstance = mascotHandle.value?.getInstance();
    expect(firstInstance).not.toBeNull();
    expect(mascotHandle.value?.getState().expression).toBe('happy');

    // Update prop -> reuses same engine instance
    expression.value = 'surprised';
    await nextTick();
    expect(mascotHandle.value?.getInstance()).toBe(firstInstance);
    expect(mascotHandle.value?.getState().expression).toBe('surprised');
    expect(onExpressionChange).toHaveBeenCalledWith('surprised', 'happy');

    // Imperative blink
    mascotHandle.value?.blink({ duration: 90 });
    expect(mascotHandle.value?.getState().isBlinking).toBe(true);
    vi.advanceTimersByTime(90);
    expect(mascotHandle.value?.getState().isBlinking).toBe(false);

    app.unmount();
    expect(container.children).toHaveLength(0);
  });

  it('works with useMascot() composable and reactive state', async () => {
    let exposedState: { direction: string; expression: string; isBlinking: boolean } | null = null;
    let triggerHappy: (() => void) | null = null;
    let triggerDir: (() => void) | null = null;
    let triggerBlink: (() => void) | null = null;

    const Comp = defineComponent({
      setup() {
        const { mascotRef, state, setExpression, setDirection, blink } = useMascot({
          tracking: { enabled: true },
          blink: { enabled: false },
        });
        exposedState = state;
        triggerHappy = () => setExpression('love');
        triggerDir = () => setDirection('bottom-left');
        triggerBlink = () => blink({ duration: 75 });

        return () => h('div', { ref: mascotRef, style: { width: '120px', height: '120px' } });
      },
    });

    const app = createApp(Comp);
    app.mount(container);
    await nextTick();

    expect(exposedState?.direction).toBe('center');
    expect(exposedState?.expression).toBe('neutral');

    triggerHappy?.();
    triggerDir?.();
    triggerBlink?.();
    await nextTick();

    expect(exposedState?.expression).toBe('love');
    expect(exposedState?.direction).toBe('bottom-left');
    expect(exposedState?.isBlinking).toBe(true);

    vi.advanceTimersByTime(75);
    expect(exposedState?.isBlinking).toBe(false);

    app.unmount();
  });

  it('renders cleanly during SSR with vue/server-renderer', async () => {
    const html = await renderToString(h(Mascot, { expression: 'happy', width: 140, height: 140 }));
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

    const vueRef = ref<MascotHandle | null>(null);
    const app = createApp({
      render: () => h(Mascot, { ref: vueRef, config: shared }),
    });
    app.mount(container);
    await nextTick();

    vanilla.setExpression('happy');
    vanilla.setDirection('top-right');
    vanilla.blink();

    vueRef.value?.setExpression('happy');
    vueRef.value?.setDirection('top-right');
    vueRef.value?.blink();

    expect(vueRef.value?.getState().expression).toBe(vanilla.getState().expression);
    expect(vueRef.value?.getState().direction).toBe(vanilla.getState().direction);
    expect(vueRef.value?.getState().isBlinking).toBe(vanilla.getState().isBlinking);

    // Runtime customization methods via component ref
    vueRef.value?.setPosition({ preset: 'top-right', offsetX: 10, offsetY: 14 });
    vueRef.value?.setSize({ width: 175, height: 175 });
    vueRef.value?.setTracking({ mode: 'vertical' });

    const mascotDiv = container.firstElementChild as HTMLElement;
    expect(mascotDiv.style.position).toBe('fixed');
    expect(mascotDiv.style.right).toBe('10px');
    expect(mascotDiv.style.width).toBe('175px');

    vanilla.destroy();
    vanillaTarget.remove();
    app.unmount();
  });
});
