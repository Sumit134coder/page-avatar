import { useRef, useState } from 'react';
import { Mascot, useMascot, type MascotHandle } from '@page-avatar/react';
import { DEFAULT_MASCOT_EXPRESSIONS, DEFAULT_MASCOT_IMAGES } from '@page-avatar/assets';

export function ComponentExample() {
  const mascotRef = useRef<MascotHandle | null>(null);
  const [expression, setExpression] = useState<'neutral' | 'happy' | 'love'>('happy');

  return (
    <div>
      <Mascot
        ref={mascotRef}
        expression={expression}
        width={140}
        height={140}
        config={{
          tracking: { enabled: true },
          renderer: { type: 'images', images: DEFAULT_MASCOT_IMAGES },
          expressions: { default: 'neutral', assets: DEFAULT_MASCOT_EXPRESSIONS },
          blink: { enabled: true, interval: [3000, 6000], duration: 150 },
        }}
      />
      <button onClick={() => setExpression('happy')}>Happy</button>
      <button onClick={() => setExpression('love')}>Love</button>
      <button onClick={() => mascotRef.current?.blink()}>Blink</button>
    </div>
  );
}

export function HookExample() {
  const { ref, state, setExpression, blink, updateConfig } = useMascot({
    tracking: { enabled: true },
    renderer: { type: 'images', images: DEFAULT_MASCOT_IMAGES },
    expressions: { default: 'neutral', assets: DEFAULT_MASCOT_EXPRESSIONS },
    blink: { enabled: true },
  });

  return (
    <div>
      <div ref={ref} style={{ width: 140, height: 140 }} />
      <p>
        Direction: {state.direction} | Expression: {state.expression}
      </p>
      <button onClick={() => setExpression('surprised', { duration: 1500 })}>
        Surprised (1.5s)
      </button>
      <button onClick={() => blink({ count: 2 })}>Double Blink</button>
      <button onClick={() => updateConfig({ tracking: { thresholdX: 60 } })}>
        Customize Threshold
      </button>
    </div>
  );
}

export default ComponentExample;
