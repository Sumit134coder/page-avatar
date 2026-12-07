// @vitest-environment jsdom
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { ImageRenderer } from '../src/renderers/image-renderer.js';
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
});
