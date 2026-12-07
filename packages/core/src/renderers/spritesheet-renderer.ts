import {
  MASCOT_DIRECTIONS,
  type MascotDirection,
  type RendererConfig,
  type SpriteSheetRendererConfig,
} from '../types/index.js';
import { preloadImages } from '../utils/preload-images.js';
import type { MascotRenderer, RendererSmoothingOptions } from './renderer.types.js';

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

    const order = this.config.frameOrder ?? MASCOT_DIRECTIONS;
    const index = Math.max(0, order.indexOf(direction));
    const col = index % GRID_COLUMNS;
    const row = Math.floor(index / GRID_COLUMNS);
    const offsetX = -(col * this.config.frameWidth);
    const offsetY = -(row * this.config.frameHeight);

    this.element.dataset.direction = direction;
    this.element.style.backgroundPosition = `${offsetX}px ${offsetY}px`;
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
    el.setAttribute('role', 'img');
    el.setAttribute('aria-label', 'Interactive mascot');
    this.applyStyles(el);
    this.element = el;
    this.render(this.currentDirection);
    this.target.appendChild(el);
  }

  private applyStyles(el: HTMLDivElement): void {
    const { frameWidth, frameHeight, src } = this.config;
    el.style.width = `${frameWidth}px`;
    el.style.height = `${frameHeight}px`;
    el.style.backgroundColor = 'transparent';
    el.style.backgroundImage = `url("${src}")`;
    el.style.backgroundRepeat = 'no-repeat';
    el.style.backgroundSize = `${frameWidth * GRID_COLUMNS}px ${frameHeight * GRID_ROWS}px`;
    el.style.transition = this.getTransitionCss();
  }

  private getTransitionCss(): string {
    return this.smoothing.smoothing
      ? `background-position ${this.smoothing.transitionDuration}ms ease`
      : 'none';
  }
}
