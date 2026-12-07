import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { ExpressionManager } from '../src/expressions/expression-manager.js';
import { MASCOT_BUILTIN_EXPRESSIONS, type MascotDirection } from '../src/types/index.js';

const BASE_IMAGES: Record<MascotDirection, string> = {
  'top-left': '/base/tl.png',
  top: '/base/t.png',
  'top-right': '/base/tr.png',
  left: '/base/l.png',
  center: '/base/c.png',
  right: '/base/r.png',
  'bottom-left': '/base/bl.png',
  bottom: '/base/b.png',
  'bottom-right': '/base/br.png',
};

describe('ExpressionManager', () => {
  beforeEach(() => {
    vi.useFakeTimers();
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it('supports all 10 built-in expressions and custom expressions', () => {
    const onChange = vi.fn();
    const manager = new ExpressionManager({ onChange });

    expect(manager.getExpression()).toBe('neutral');
    expect(MASCOT_BUILTIN_EXPRESSIONS).toHaveLength(10);

    for (const expr of MASCOT_BUILTIN_EXPRESSIONS) {
      manager.setExpression(expr);
      expect(manager.getExpression()).toBe(expr);
    }

    manager.setExpression('custom-wink');
    expect(manager.getExpression()).toBe('custom-wink');
    expect(onChange).toHaveBeenCalledWith('custom-wink', 'love');
  });

  it('resolves single URL, partial directional maps, fallback expression, and base images', () => {
    const manager = new ExpressionManager({
      config: {
        default: 'neutral',
        fallback: 'happy',
        assets: {
          happy: '/happy.png',
          surprised: {
            center: '/surprised/center.png',
            left: '/surprised/left.png',
          },
        },
      },
    });

    // Single URL applies to any direction
    expect(manager.resolveImageForDirection('happy', 'top-right', BASE_IMAGES)).toBe('/happy.png');

    // Partial directional map matches exact direction or falls back to center
    expect(manager.resolveImageForDirection('surprised', 'left', BASE_IMAGES)).toBe(
      '/surprised/left.png',
    );
    expect(manager.resolveImageForDirection('surprised', 'right', BASE_IMAGES)).toBe(
      '/surprised/center.png',
    );

    // Missing expression falls back to configured fallback ('happy')
    expect(manager.resolveImageForDirection('angry', 'top', BASE_IMAGES)).toBe('/happy.png');

    // When no assets are configured, falls back to base images
    const plain = new ExpressionManager();
    expect(plain.resolveImageForDirection('sad', 'bottom', BASE_IMAGES)).toBe('/base/b.png');
  });

  it('handles temporary expressions, chained reactions, and manual cancellation', () => {
    const onChange = vi.fn();
    const manager = new ExpressionManager({
      config: { default: 'happy' },
      onChange,
    });

    expect(manager.getExpression()).toBe('happy');

    // Temporary expression restores after duration
    manager.setExpression('surprised', 1000);
    expect(manager.getExpression()).toBe('surprised');
    expect(manager.hasTemporaryExpression()).toBe(true);

    // Chained temporary expression still restores to 'happy'
    vi.advanceTimersByTime(400);
    manager.setExpression('love', 800);
    expect(manager.getExpression()).toBe('love');

    vi.advanceTimersByTime(800);
    expect(manager.getExpression()).toBe('happy');
    expect(manager.hasTemporaryExpression()).toBe(false);

    // Manual clearTemporaryExpression restores immediately
    manager.setExpression('angry', 2000);
    expect(manager.getExpression()).toBe('angry');
    manager.clearTemporaryExpression();
    expect(manager.getExpression()).toBe('happy');

    manager.destroy();
  });
});
