import { isRef, onBeforeUnmount, onMounted, reactive, ref, shallowRef, watch, type Ref } from 'vue';
import {
  createMascot,
  type BlinkOptions,
  type MascotDirection,
  type MascotExpression,
  type MascotInstance,
  type MascotState,
  type MascotUpdateConfig,
  type PositionConfig,
  type PositionPreset,
  type SetExpressionOptions,
  type SizeConfig,
  type TrackingConfig,
} from '@page-avatar/core';
import { getFallbackRendererConfig } from './default-renderer.js';
import { INITIAL_ANIMATION_STATE, type UseMascotOptions, type UseMascotReturn } from './types.js';

/** Vue 3 composable for managing an interactive @page-avatar/core mascot instance. */
export function useMascot(options: UseMascotOptions | Ref<UseMascotOptions> = {}): UseMascotReturn {
  const mascotRef = ref<HTMLElement | null>(null);
  const instance = shallowRef<MascotInstance | null>(null);

  const resolveOptions = (): UseMascotOptions => (isRef(options) ? options.value : options);
  const initial = resolveOptions();

  const state = reactive<MascotState>({
    direction: initial.initialDirection ?? 'center',
    expression: initial.expressions?.default ?? 'neutral',
    animation: { ...INITIAL_ANIMATION_STATE },
    isBlinking: false,
    isIdle: false,
  });

  let unsubscribers: Array<() => void> = [];

  const syncState = (mascot: MascotInstance): void => {
    const next = mascot.getState();
    state.direction = next.direction;
    state.expression = next.expression;
    state.animation = next.animation;
    state.isBlinking = next.isBlinking;
    state.isIdle = next.isIdle;
  };

  onMounted(() => {
    const target = mascotRef.value;
    if (!target) return;

    const currentOptions = resolveOptions();
    const mascot = createMascot({
      ...currentOptions,
      target,
      renderer: currentOptions.renderer ?? getFallbackRendererConfig(),
    });

    instance.value = mascot;

    const handleSync = () => syncState(mascot);
    unsubscribers = [
      mascot.on('directionChange', handleSync),
      mascot.on('expressionChange', handleSync),
      mascot.on('blinkStart', handleSync),
      mascot.on('blinkEnd', handleSync),
      mascot.on('idleStart', handleSync),
      mascot.on('idleEnd', handleSync),
      mascot.on('animationStart', handleSync),
      mascot.on('animationEnd', handleSync),
    ];

    if (currentOptions.autoStart ?? true) {
      mascot.start();
    }
    syncState(mascot);
  });

  if (isRef(options)) {
    watch(
      options,
      (next) => {
        instance.value?.updateConfig({
          position: next.position,
          size: next.size,
          tracking: next.tracking,
          renderer: next.renderer,
          idle: next.idle,
          expressions: next.expressions,
          blink: next.blink,
          animation: next.animation,
          responsive: next.responsive,
          interaction: next.interaction,
          accessibility: next.accessibility,
        });
      },
      { deep: false },
    );
  }

  onBeforeUnmount(() => {
    for (const unsub of unsubscribers) {
      unsub();
    }
    unsubscribers = [];
    instance.value?.destroy();
    instance.value = null;
  });

  const start = (): void => {
    instance.value?.start();
  };

  const stop = (): void => {
    instance.value?.stop();
  };

  const setExpression = (
    expression: MascotExpression,
    exprOptions?: SetExpressionOptions,
  ): void => {
    instance.value?.setExpression(expression, exprOptions);
  };

  const clearTemporaryExpression = (): void => {
    instance.value?.clearTemporaryExpression();
  };

  const setDirection = (direction: MascotDirection): void => {
    instance.value?.setDirection(direction);
  };

  const setPosition = (position: PositionPreset | PositionConfig): void => {
    instance.value?.setPosition(position);
  };

  const setSize = (size: SizeConfig): void => {
    instance.value?.setSize(size);
  };

  const setTracking = (tracking: Partial<TrackingConfig>): void => {
    instance.value?.setTracking(tracking);
  };

  const blink = (blinkOptions?: BlinkOptions): void => {
    instance.value?.blink(blinkOptions);
  };

  const cancelAnimation = (): void => {
    instance.value?.cancelAnimation();
  };

  const updateConfig = (config: MascotUpdateConfig): void => {
    instance.value?.updateConfig(config);
  };

  return {
    mascotRef,
    instance,
    state,
    start,
    stop,
    setExpression,
    clearTemporaryExpression,
    setDirection,
    setPosition,
    setSize,
    setTracking,
    blink,
    cancelAnimation,
    updateConfig,
  };
}
