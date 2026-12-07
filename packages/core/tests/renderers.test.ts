// @vitest-environment jsdom
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { ImageRenderer } from '../src/renderers/image-renderer.js';
import { LayeredRenderer } from '../src/renderers/layered-renderer.js';
import { SpriteSheetRenderer } from '../src/renderers/spritesheet-renderer.js';
import { MASCOT_DIRECTIONS, type MascotDirection } from '../src/types/index.js';

const MOCK_IMAGES: Record<MascotDirection, string> = {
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

describe('Renderers', () => {
  let target: HTMLDivElement;

  beforeEach(() => {
    target = document.createElement('div');
    document.body.appendChild(target);
  });

  afterEach(() => {
    target.remove();
    vi.unstubAllGlobals();
    vi.restoreAllMocks();
  });

  it('mounts 9 layered images and toggles active opacity', () => {
    const renderer = new ImageRenderer(
      target,
      { type: 'images', images: MOCK_IMAGES, width: 120, height: 120 },
      { smoothing: true, transitionDuration: 150 },
      'center',
    );

    const imgs = target.querySelectorAll('img');
    expect(imgs).toHaveLength(9);

    const centerImg = target.querySelector<HTMLImageElement>('img[data-direction="center"]');
    const topImg = target.querySelector<HTMLImageElement>('img[data-direction="top"]');
    expect(centerImg?.style.opacity).toBe('1');
    expect(topImg?.style.opacity).toBe('0');
    expect(topImg?.style.transition).toBe('opacity 150ms ease');

    renderer.render('top');
    expect(centerImg?.style.opacity).toBe('0');
    expect(topImg?.style.opacity).toBe('1');

    renderer.updateSmoothing({ smoothing: false, transitionDuration: 150 });
    expect(topImg?.style.transition).toBe('none');

    renderer.destroy();
    expect(target.children).toHaveLength(0);
  });

  it('emits error callback when an image fails to load', () => {
    const onError = vi.fn();
    const renderer = new ImageRenderer(
      target,
      { type: 'images', images: MOCK_IMAGES },
      { smoothing: false, transitionDuration: 0 },
      'center',
      onError,
    );

    const img = target.querySelector<HTMLImageElement>('img[data-direction="left"]');
    img?.onerror?.(new Event('error'));

    expect(onError).toHaveBeenCalledTimes(1);
    expect(onError.mock.calls[0]?.[0]).toBeInstanceOf(Error);

    renderer.destroy();
  });

  it('computes 3x3 sprite-sheet background-position offsets', () => {
    const renderer = new SpriteSheetRenderer(
      target,
      {
        type: 'spritesheet',
        src: '/sheet.png',
        frameWidth: 64,
        frameHeight: 64,
      },
      { smoothing: true, transitionDuration: 100 },
      'top-left',
    );

    const el = target.querySelector<HTMLDivElement>('[data-mascot-renderer="spritesheet"]');
    expect(el).not.toBeNull();
    expect(el?.style.width).toBe('64px');
    expect(el?.style.height).toBe('64px');
    expect(el?.style.backgroundSize).toBe('192px 192px');
    expect(el?.style.backgroundPosition).toBe('0px 0px');

    renderer.render('center'); // index 4 -> col 1, row 1
    expect(el?.style.backgroundPosition).toBe('-64px -64px');

    renderer.render('bottom-right'); // index 8 -> col 2, row 2
    expect(el?.style.backgroundPosition).toBe('-128px -128px');

    renderer.destroy();
    expect(target.children).toHaveLength(0);
  });

  it('supports custom sprite-sheet frameOrder', () => {
    const reversedOrder = [...MASCOT_DIRECTIONS].reverse();
    const renderer = new SpriteSheetRenderer(
      target,
      {
        type: 'spritesheet',
        src: '/sheet.png',
        frameWidth: 50,
        frameHeight: 50,
        frameOrder: reversedOrder,
      },
      { smoothing: false, transitionDuration: 0 },
      'bottom-right',
    );

    const el = target.querySelector<HTMLDivElement>('[data-mascot-renderer="spritesheet"]');
    // In reversed order, 'bottom-right' is index 0 -> (0, 0)
    expect(el?.style.backgroundPosition).toBe('0px 0px');

    renderer.destroy();
  });

  it('supports expression images and blinking on ImageRenderer and SpriteSheetRenderer', () => {
    const imgRenderer = new ImageRenderer(
      target,
      { type: 'images', images: MOCK_IMAGES },
      { smoothing: true, transitionDuration: 100 },
      'center',
    );

    imgRenderer.setExpressionImages({ ...MOCK_IMAGES, center: '/happy-center.png' }, 'happy');
    const centerImg = target.querySelector<HTMLImageElement>('img[data-direction="center"]');
    expect(centerImg?.getAttribute('src')).toBe('/happy-center.png');

    imgRenderer.setBlinking(true, '/blink-center.png');
    expect(centerImg?.getAttribute('src')).toBe('/blink-center.png');
    imgRenderer.setBlinking(false);
    expect(centerImg?.getAttribute('src')).toBe('/happy-center.png');
    imgRenderer.destroy();

    const spriteRenderer = new SpriteSheetRenderer(
      target,
      {
        type: 'spritesheet',
        src: '/neutral-sheet.png',
        frameWidth: 64,
        frameHeight: 64,
        expressions: { happy: '/happy-sheet.png' },
      },
      { smoothing: true, transitionDuration: 100 },
      'center',
    );

    const spriteEl = target.querySelector<HTMLDivElement>('[data-mascot-renderer="spritesheet"]');
    spriteRenderer.setSpriteSheetExpression('happy');
    expect(spriteEl?.style.backgroundImage).toContain('/happy-sheet.png');
    spriteRenderer.setBlinking(true);
    expect(spriteEl?.style.transform).toBe('scaleY(0.12)');
    spriteRenderer.setBlinking(false);
    expect(spriteEl?.style.transform).toBe('');
    spriteRenderer.destroy();
  });

  it('renders and updates independent layers in LayeredRenderer', () => {
    const renderer = new LayeredRenderer(
      target,
      {
        type: 'layered',
        base: '/layers/base.png',
        layers: {
          eyes: '/layers/eyes-neutral.png',
          mouth: '/layers/mouth-neutral.png',
        },
        expressions: {
          happy: {
            eyes: '/layers/eyes-happy.png',
            mouth: '/layers/mouth-happy.png',
          },
        },
        blinkEyes: '/layers/eyes-blink.png',
      },
      { smoothing: true, transitionDuration: 100 },
      'center',
    );

    const eyes = target.querySelector<HTMLImageElement>('img[data-layer="eyes"]');
    const mouth = target.querySelector<HTMLImageElement>('img[data-layer="mouth"]');
    expect(eyes?.getAttribute('src')).toBe('/layers/eyes-neutral.png');

    renderer.setLayeredExpression('happy');
    expect(eyes?.getAttribute('src')).toBe('/layers/eyes-happy.png');
    expect(mouth?.getAttribute('src')).toBe('/layers/mouth-happy.png');

    renderer.setBlinking(true);
    expect(eyes?.getAttribute('src')).toBe('/layers/eyes-blink.png');
    renderer.setBlinking(false);
    expect(eyes?.getAttribute('src')).toBe('/layers/eyes-happy.png');

    renderer.destroy();
    expect(target.children).toHaveLength(0);
  });
});
