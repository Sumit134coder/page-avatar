import { defineComponent, h, ref } from 'vue';
import { Mascot, useMascot, type MascotHandle } from '@page-avatar/vue';
import { DEFAULT_MASCOT_EXPRESSIONS, DEFAULT_MASCOT_IMAGES } from '@page-avatar/assets';

export const ComponentExample = defineComponent({
  name: 'VueComponentExample',
  setup() {
    const mascotRef = ref<MascotHandle | null>(null);
    const expression = ref<'neutral' | 'happy' | 'excited'>('happy');

    return () =>
      h('div', [
        h(Mascot, {
          ref: mascotRef,
          expression: expression.value,
          width: 140,
          height: 140,
          config: {
            tracking: { enabled: true },
            renderer: { type: 'images', images: DEFAULT_MASCOT_IMAGES },
            expressions: { default: 'neutral', assets: DEFAULT_MASCOT_EXPRESSIONS },
            blink: { enabled: true, interval: [3000, 6000], duration: 150 },
          },
        }),
        h('button', { onClick: () => (expression.value = 'happy') }, 'Happy'),
        h('button', { onClick: () => (expression.value = 'excited') }, 'Excited'),
        h('button', { onClick: () => mascotRef.value?.blink() }, 'Blink'),
      ]);
  },
});

export const ComposableExample = defineComponent({
  name: 'VueComposableExample',
  setup() {
    const { mascotRef, state, setExpression, blink, updateConfig } = useMascot({
      tracking: { enabled: true },
      renderer: { type: 'images', images: DEFAULT_MASCOT_IMAGES },
      expressions: { default: 'neutral', assets: DEFAULT_MASCOT_EXPRESSIONS },
      blink: { enabled: true },
    });

    return () =>
      h('div', [
        h('div', { ref: mascotRef, style: { width: '140px', height: '140px' } }),
        h('p', `Direction: ${state.direction} | Expression: ${state.expression}`),
        h(
          'button',
          { onClick: () => setExpression('surprised', { duration: 1500 }) },
          'Surprised (1.5s)',
        ),
        h('button', { onClick: () => blink({ count: 2 }) }, 'Double Blink'),
        h(
          'button',
          { onClick: () => updateConfig({ tracking: { thresholdX: 60 } }) },
          'Customize Threshold',
        ),
      ]);
  },
});

export default ComponentExample;
