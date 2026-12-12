import { createMascot } from '@page-avatar/core';
import { DEFAULT_MASCOT_EXPRESSIONS, DEFAULT_MASCOT_IMAGES } from '@page-avatar/assets';

const mascot = createMascot({
  target: '#mascot',
  tracking: { enabled: true, thresholdX: 40, thresholdY: 40, smoothing: true },
  renderer: { type: 'images', images: DEFAULT_MASCOT_IMAGES, width: 140, height: 140 },
  expressions: { default: 'neutral', assets: DEFAULT_MASCOT_EXPRESSIONS },
  blink: { enabled: true, interval: [3000, 5000], duration: 150 },
  idle: { enabled: true, timeout: 4000, direction: 'center', expression: 'sleepy' },
});

mascot.start();

document.querySelector('#btn-happy')?.addEventListener('click', () => {
  mascot.setExpression('happy');
});

document.querySelector('#btn-surprised')?.addEventListener('click', () => {
  mascot.setExpression('surprised', { duration: 1500 });
});

document.querySelector('#btn-blink')?.addEventListener('click', () => {
  mascot.blink();
});

document.querySelector('#btn-destroy')?.addEventListener('click', () => {
  mascot.destroy();
});

// Runtime configuration customization example
mascot.updateConfig({
  tracking: { transitionDuration: 140 },
});
