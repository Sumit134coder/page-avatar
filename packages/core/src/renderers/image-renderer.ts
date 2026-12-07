import {
  MASCOT_DIRECTIONS,
  type ImageRendererConfig,
  type MascotDirection,
  type MascotExpression,
  type RendererConfig,
} from '../types/index.js';
import { preloadImages } from '../utils/preload-images.js';
import { sanitizeAssetUrl } from '../utils/sanitize-url.js';
import type {
  MascotRenderer,
  RendererAnimationOptions,
  RendererSmoothingOptions,
} from './renderer.types.js';

function toCssSize(value: number | string | undefined, fallback: string): string {
  if (value === undefined) return fallback;
  return typeof value === 'number' ? `${value}px` : value;
}

/** Renders 9 layered directional images with zero-flicker opacity switching. */
export class ImageRenderer implements MascotRenderer {
  private readonly target: HTMLElement;
  private config: ImageRendererConfig;
  private smoothing: RendererSmoothingOptions;
  private readonly onError?: (error: Error) => void;

  private container: HTMLDivElement | null = null;
  private readonly layers = new Map<MascotDirection, HTMLImageElement>();
  private currentDirection: MascotDirection = 'center';
  private activeImages: Record<MascotDirection, string>;
  private currentExpression: MascotExpression = 'neutral';
  private animationOptions: RendererAnimationOptions = {
    duration: 180,
    easing: 'ease',
    reducedMotion: false,
  };
  private isBlinkingState = false;

  constructor(
    target: HTMLElement,
    config: ImageRendererConfig,
    smoothing: RendererSmoothingOptions,
    initialDirection: MascotDirection,
    onError?: (error: Error) => void,
  ) {
    this.target = target;
    this.config = config;
    this.smoothing = smoothing;
    this.currentDirection = initialDirection;
    this.activeImages = { ...config.images };
    this.onError = onError;

    this.mount();
    void preloadImages(Object.values(this.config.images), this.onError);
  }

  render(direction: MascotDirection): void {
    this.currentDirection = direction;
    for (const [dir, img] of this.layers) {
      img.style.opacity = dir === direction ? '1' : '0';
      img.setAttribute('aria-hidden', dir === direction ? 'false' : 'true');
    }
  }

  setExpressionImages(images: Record<MascotDirection, string>, expression: MascotExpression): void {
    this.currentExpression = expression;
    this.activeImages = { ...images };
    if (this.container) {
      this.container.dataset.expression = expression;
    }
    if (!this.isBlinkingState) {
      this.applyImagesToLayers(this.activeImages);
    }
  }

  setBlinking(blinking: boolean, blinkAssetUrl?: string): void {
    this.isBlinkingState = blinking;
    if (!this.container) return;

    this.container.dataset.blinking = blinking ? 'true' : 'false';

    if (blinking) {
      if (blinkAssetUrl) {
        const activeImg = this.layers.get(this.currentDirection);
        if (activeImg && activeImg.getAttribute('src') !== blinkAssetUrl) {
          activeImg.src = blinkAssetUrl;
        }
      } else if (!this.animationOptions.reducedMotion) {
        this.container.style.transform = 'scaleY(0.12)';
      } else {
        this.container.style.opacity = '0.75';
      }
    } else {
      this.container.style.transform = '';
      this.container.style.opacity = '';
      this.applyImagesToLayers(this.activeImages);
    }
  }

  updateAnimation(options: RendererAnimationOptions): void {
    this.animationOptions = { ...options };
    if (this.container) {
      this.container.style.transition = options.reducedMotion
        ? 'none'
        : `transform ${Math.min(options.duration, 120)}ms ${options.easing}`;
    }
    const transition = this.getTransitionCss();
    for (const img of this.layers.values()) {
      img.style.transition = transition;
    }
  }

  update(config: RendererConfig, smoothing: RendererSmoothingOptions): void {
    if (config.type !== 'images') return;
    this.config = config;
    this.activeImages = { ...config.images };
    this.smoothing = smoothing;

    if (this.container) {
      this.container.style.width = toCssSize(config.width, '100%');
      this.container.style.height = toCssSize(config.height, '100%');
    }

    const transition = this.getTransitionCss();
    for (const dir of MASCOT_DIRECTIONS) {
      const img = this.layers.get(dir);
      if (!img) continue;
      const nextSrc = config.images[dir];
      if (img.getAttribute('src') !== nextSrc) {
        img.src = nextSrc;
      }
      img.alt = config.alt ?? `Mascot facing ${dir}`;
      img.style.transition = transition;
    }

    void preloadImages(Object.values(config.images), this.onError);
  }

  updateSmoothing(smoothing: RendererSmoothingOptions): void {
    this.smoothing = smoothing;
    const transition = this.getTransitionCss();
    for (const img of this.layers.values()) {
      img.style.transition = transition;
    }
  }

  destroy(): void {
    this.layers.clear();
    if (this.container) {
      this.container.remove();
      this.container = null;
    }
  }

  private applyImagesToLayers(images: Record<MascotDirection, string>): void {
    for (const dir of MASCOT_DIRECTIONS) {
      const img = this.layers.get(dir);
      if (!img) continue;
      const nextSrc = sanitizeAssetUrl(images[dir]);
      if (img.getAttribute('src') !== nextSrc) {
        img.src = nextSrc;
      }
    }
  }

  private mount(): void {
    const container = document.createElement('div');
    container.dataset.mascotRenderer = 'images';
    container.dataset.expression = this.currentExpression;
    container.dataset.blinking = 'false';
    container.style.position = 'relative';
    container.style.width = toCssSize(this.config.width, '100%');
    container.style.height = toCssSize(this.config.height, '100%');
    container.style.overflow = 'hidden';
    container.style.transformOrigin = 'center center';

    const transition = this.getTransitionCss();

    for (const dir of MASCOT_DIRECTIONS) {
      const img = document.createElement('img');
      const src = sanitizeAssetUrl(this.config.images[dir]);
      img.src = src;
      img.alt = this.config.alt ?? `Mascot facing ${dir}`;
      img.draggable = false;
      img.dataset.direction = dir;
      img.style.position = 'absolute';
      img.style.inset = '0';
      img.style.width = '100%';
      img.style.height = '100%';
      img.style.objectFit = 'contain';
      img.style.pointerEvents = 'none';
      img.style.userSelect = 'none';
      img.style.opacity = dir === this.currentDirection ? '1' : '0';
      img.style.transition = transition;
      img.setAttribute('aria-hidden', dir === this.currentDirection ? 'false' : 'true');

      img.onerror = () => {
        this.onError?.(new Error(`Failed to load mascot image for "${dir}": ${src}`));
      };

      this.layers.set(dir, img);
      container.appendChild(img);
    }

    this.container = container;
    this.target.appendChild(container);
  }

  private getTransitionCss(): string {
    if (this.animationOptions.reducedMotion || !this.smoothing.smoothing) {
      return 'none';
    }
    return `opacity ${this.smoothing.transitionDuration}ms ${this.animationOptions.easing}`;
  }
}
