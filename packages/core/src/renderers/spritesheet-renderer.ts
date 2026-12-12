import {
  MASCOT_DIRECTIONS,
  type MascotDirection,
  type MascotExpression,
  type RendererConfig,
  type SpriteSheetExpressionConfig,
  type SpriteSheetRendererConfig,
} from '../types/index.js';
import { preloadImages } from '../utils/preload-images.js';
import { toSafeCssUrl } from '../utils/sanitize-url.js';
import type {
  MascotRenderer,
  RendererAnimationOptions,
  RendererSmoothingOptions,
} from './renderer.types.js';

const GRID_COLUMNS = 3;
const GRID_ROWS = 3;

/** Renders a 3x3 sprite-sheet mascot using background-position offsets. */
export class SpriteSheetRenderer implements MascotRenderer {
  private readonly target: HTMLElement;
  private config: SpriteSheetRendererConfig;
  private smoothing: RendererSmoothingOptions;
  private readonly onError?: (error: Error) => void;

  private element: HTMLDivElement | null = null;
  private currentDirection: MascotDirection;
  private currentExpression: MascotExpression = 'neutral';
  private activeExpressionAsset: SpriteSheetExpressionConfig | undefined;
  private animationOptions: RendererAnimationOptions = {
    duration: 180,
    easing: 'ease',
    reducedMotion: false,
  };
  private isBlinkingState = false;

  constructor(
    target: HTMLElement,
    config: SpriteSheetRendererConfig,
    smoothing: RendererSmoothingOptions,
    initialDirection: MascotDirection,
    onError?: (error: Error) => void,
  ) {
    this.target = target;
    this.config = config;
    this.smoothing = smoothing;
    this.currentDirection = initialDirection;
    this.onError = onError;

    this.mount();
    void preloadImages([this.config.src], this.onError);
  }

  render(direction: MascotDirection): void {
    this.currentDirection = direction;
    if (!this.element) return;

    const order =
      this.activeExpressionAsset?.frameOrder ?? this.config.frameOrder ?? MASCOT_DIRECTIONS;
    const frameWidth = this.activeExpressionAsset?.frameWidth ?? this.config.frameWidth;
    const frameHeight = this.activeExpressionAsset?.frameHeight ?? this.config.frameHeight;
    const index = Math.max(0, order.indexOf(direction));
    const col = index % GRID_COLUMNS;
    const rowOffset = this.activeExpressionAsset?.row ?? 0;
    const row = Math.floor(index / GRID_COLUMNS) + rowOffset * GRID_ROWS;
    const offsetX = -(col * frameWidth);
    const offsetY = -(row * frameHeight);

    this.element.dataset.direction = direction;
    this.element.style.backgroundPosition = `${offsetX}px ${offsetY}px`;
  }

  setSpriteSheetExpression(
    expression: MascotExpression,
    asset?: SpriteSheetExpressionConfig | string,
  ): void {
    this.currentExpression = expression;
    const configExpr = this.config.expressions?.[expression];
    const resolved = asset ?? configExpr;

    if (typeof resolved === 'string') {
      this.activeExpressionAsset = { src: resolved };
    } else {
      this.activeExpressionAsset = resolved;
    }

    if (this.element) {
      this.element.dataset.expression = expression;
      if (!this.isBlinkingState) {
        const nextSrc = this.activeExpressionAsset?.src ?? this.config.src;
        this.element.style.backgroundImage = toSafeCssUrl(nextSrc);
      }
      this.render(this.currentDirection);
    }
  }

  setBlinking(blinking: boolean, blinkAssetUrl?: string): void {
    this.isBlinkingState = blinking;
    if (!this.element) return;

    this.element.dataset.blinking = blinking ? 'true' : 'false';

    if (blinking) {
      if (blinkAssetUrl) {
        this.element.style.backgroundImage = toSafeCssUrl(blinkAssetUrl);
      } else if (!this.animationOptions.reducedMotion) {
        this.element.style.transform = 'scaleY(0.12)';
      } else {
        this.element.style.opacity = '0.75';
      }
    } else {
      this.element.style.transform = '';
      this.element.style.opacity = '';
      const activeSrc = this.activeExpressionAsset?.src ?? this.config.src;
      this.element.style.backgroundImage = toSafeCssUrl(activeSrc);
    }
  }

  updateAnimation(options: RendererAnimationOptions): void {
    this.animationOptions = { ...options };
    if (this.element) {
      this.element.style.transition = this.getTransitionCss();
    }
  }

  update(config: RendererConfig, smoothing: RendererSmoothingOptions): void {
    if (config.type !== 'spritesheet') return;
    const srcChanged = config.src !== this.config.src;
    this.config = config;
    this.smoothing = smoothing;

    if (this.element) {
      this.applyStyles(this.element);
      this.render(this.currentDirection);
    }

    if (srcChanged) {
      void preloadImages([config.src], this.onError);
    }
  }

  updateSmoothing(smoothing: RendererSmoothingOptions): void {
    this.smoothing = smoothing;
    if (this.element) {
      this.element.style.transition = this.getTransitionCss();
    }
  }

  destroy(): void {
    if (this.element) {
      this.element.remove();
      this.element = null;
    }
  }

  private mount(): void {
    const el = document.createElement('div');
    el.dataset.mascotRenderer = 'spritesheet';
    el.dataset.expression = this.currentExpression;
    el.dataset.blinking = 'false';
    el.setAttribute('role', 'img');
    el.setAttribute('aria-label', 'Interactive mascot');
    el.style.transformOrigin = 'center center';
    this.applyStyles(el);
    this.element = el;
    this.render(this.currentDirection);
    this.target.appendChild(el);
  }

  private applyStyles(el: HTMLDivElement): void {
    const { frameWidth, frameHeight, src } = this.config;
    const activeSrc = this.activeExpressionAsset?.src ?? src;
    el.style.width = `${frameWidth}px`;
    el.style.height = `${frameHeight}px`;
    el.style.backgroundColor = 'transparent';
    el.style.backgroundImage = toSafeCssUrl(activeSrc);
    el.style.backgroundRepeat = 'no-repeat';
    el.style.backgroundSize = `${frameWidth * GRID_COLUMNS}px ${frameHeight * GRID_ROWS}px`;
    el.style.transition = this.getTransitionCss();
  }

  private getTransitionCss(): string {
    if (this.animationOptions.reducedMotion) {
      return 'none';
    }
    const parts: string[] = [];
    if (this.smoothing.smoothing) {
      parts.push(
        `background-position ${this.smoothing.transitionDuration}ms ${this.animationOptions.easing}`,
      );
    }
    parts.push(
      `transform ${Math.min(this.animationOptions.duration, 120)}ms ${this.animationOptions.easing}`,
    );
    return parts.join(', ');
  }
}
