import { computed, defineComponent, h, onBeforeUnmount, watch, type PropType } from 'vue';
import type {
  AccessibilityConfig,
  InteractionConfig,
  MascotAnimationState,
  MascotConfig,
  MascotDirection,
  MascotExpression,
  PositionConfig,
  PositionPreset,
  ResponsiveConfig,
  SetExpressionOptions,
  SizeConfig,
} from '@page-avatar/core';
import { useMascot } from './use-mascot.js';

function toCssSize(value: number | string | undefined, fallback: string): string {
  if (value === undefined) return fallback;
  return typeof value === 'number' ? `${value}px` : value;
}

/** Declarative Vue 3 component wrapping the @page-avatar/core mascot engine. */
export const Mascot = defineComponent({
  name: 'Mascot',
  props: {
    config: {
      type: Object as PropType<Partial<Omit<MascotConfig, 'target'>>>,
      default: undefined,
    },
    expression: {
      type: String as PropType<MascotExpression>,
      default: undefined,
    },
    direction: {
      type: String as PropType<MascotDirection>,
      default: undefined,
    },
    position: {
      type: [String, Object] as PropType<PositionPreset | PositionConfig>,
      default: undefined,
    },
    size: {
      type: Object as PropType<SizeConfig>,
      default: undefined,
    },
    responsive: {
      type: Object as PropType<ResponsiveConfig>,
      default: undefined,
    },
    interaction: {
      type: Object as PropType<InteractionConfig>,
      default: undefined,
    },
    accessibility: {
      type: Object as PropType<AccessibilityConfig>,
      default: undefined,
    },
    width: {
      type: [Number, String] as PropType<number | string>,
      default: 140,
    },
    height: {
      type: [Number, String] as PropType<number | string>,
      default: 140,
    },
    autoStart: {
      type: Boolean,
      default: true,
    },
  },
  emits: {
    ready: () => true,
    directionChange: (_direction: MascotDirection, _previous: MascotDirection) => true,
    expressionChange: (_expression: MascotExpression, _previous: MascotExpression) => true,
    blinkStart: () => true,
    blinkEnd: () => true,
    idleStart: (_direction: MascotDirection) => true,
    idleEnd: () => true,
    reaction: (_expression: MascotExpression, _options: SetExpressionOptions) => true,
    animationStart: (_animation: MascotAnimationState) => true,
    animationEnd: (_animation: MascotAnimationState, _completed: boolean) => true,
    error: (_error: Error) => true,
  },
  setup(props, { emit, expose }) {
    const initialOptions = computed(() => ({
      ...props.config,
      position: props.position ?? props.config?.position,
      size: props.size ?? props.config?.size ?? { width: props.width, height: props.height },
      responsive: props.responsive ?? props.config?.responsive,
      interaction: props.interaction ?? props.config?.interaction,
      accessibility: props.accessibility ?? props.config?.accessibility,
      autoStart: props.autoStart,
    }));

    const {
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
    } = useMascot(initialOptions);

    let eventUnsubs: Array<() => void> = [];

    watch(
      instance,
      (mascot) => {
        for (const unsub of eventUnsubs) unsub();
        eventUnsubs = [];
        if (!mascot) return;

        eventUnsubs = [
          mascot.on('ready', () => emit('ready')),
          mascot.on('directionChange', (dir, prev) => emit('directionChange', dir, prev)),
          mascot.on('expressionChange', (expr, prev) => emit('expressionChange', expr, prev)),
          mascot.on('blinkStart', () => emit('blinkStart')),
          mascot.on('blinkEnd', () => emit('blinkEnd')),
          mascot.on('idleStart', (dir) => emit('idleStart', dir)),
          mascot.on('idleEnd', () => emit('idleEnd')),
          mascot.on('reaction', (expr, opts) => emit('reaction', expr, opts)),
          mascot.on('animationStart', (anim) => emit('animationStart', anim)),
          mascot.on('animationEnd', (anim, completed) => emit('animationEnd', anim, completed)),
          mascot.on('error', (err) => emit('error', err)),
        ];

        if (props.expression !== undefined) {
          mascot.setExpression(props.expression);
        }
        if (props.direction !== undefined) {
          mascot.setDirection(props.direction);
        }
      },
      { immediate: true },
    );

    watch(
      () => props.expression,
      (next) => {
        if (next !== undefined) {
          setExpression(next);
        }
      },
    );

    watch(
      () => props.direction,
      (next) => {
        if (next !== undefined) {
          setDirection(next);
        }
      },
    );

    onBeforeUnmount(() => {
      for (const unsub of eventUnsubs) unsub();
      eventUnsubs = [];
    });

    expose({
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
      getState: () => instance.value?.getState() ?? state,
      getInstance: () => instance.value,
    });

    return () =>
      h('div', {
        ref: mascotRef,
        style: {
          width: toCssSize(props.width, '140px'),
          height: toCssSize(props.height, '140px'),
          display: 'inline-block',
        },
      });
  },
});
