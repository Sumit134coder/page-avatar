import type {
  LayeredRendererConfig,
  MascotDirection,
  MascotExpression,
  MascotLayerKey,
  RendererConfig,
} from '../types/index.js';
import type {
  MascotRenderer,
  RendererAnimationOptions,
  RendererSmoothingOptions,
} from './renderer.types.js';

const LAYER_ORDER: readonly MascotLayerKey[] = ['base', 'eyes', 'eyebrows', 'mouth', 'accessories'];

const DIRECTION_OFFSETS: Record<MascotDirection, [number, number]> = {
  'top-left': [-4, -4],
  top: [0, -5],
  'top-right': [4, -4],
  left: [-5, 0],
  center: [0, 0],
  right: [5, 0],
  'bottom-left': [-4, 4],
  bottom: [0, 5],
  'bottom-right': [4, 4],
};

function toCssSize(value: number | string | undefined, fallback: string): string {
  if (value === undefined) return fallback;
  return typeof value === 'number' ? `${value}px` : value;
}

/** Optional lightweight DOM layered renderer supporting independent facial layers. */
export class LayeredRenderer implements MascotRenderer {
  private readonly target: HTMLElement;
  private config: LayeredRendererConfig;
  private smoothing: RendererSmoothingOptions;
  private readonly onError?: (error: Error) => void;

  private container: HTMLDivElement | null = null;
  private readonly layerElements = new Map<MascotLayerKey, HTMLImageElement>();
  private currentDirection: MascotDirection;
  private currentExpression: MascotExpression = 'neutral';
  private animationOptions: RendererAnimationOptions = {
    duration: 180,
    easing: 'ease',
    reducedMotion: false,
  };
  private isBlinkingState = false;

  constructor(
    target: HTMLElement,
    config: LayeredRendererConfig,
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
  }

  render(direction: MascotDirection): void {
    this.currentDirection = direction;
    if (this.container) {
      this.container.dataset.direction = direction;
    }

    const [dx, dy] = DIRECTION_OFFSETS[direction];
    const facialLayers: MascotLayerKey[] = ['eyes', 'eyebrows', 'mouth'];
    for (const key of facialLayers) {
      const img = this.layerElements.get(key);
      if (!img) continue;
      if (key === 'eyes' && this.isBlinkingState && !this.config.blinkEyes) {
        img.style.transform = `translate(${dx}px, ${dy}px) scaleY(0.12)`;
      } else {
        img.style.transform = `translate(${dx}px, ${dy}px)`;
      }
    }
  }

  setLayeredExpression(expression: MascotExpression): void {
    this.currentExpression = expression;
    if (this.container) {
      this.container.dataset.expression = expression;
    }
    this.applyExpressionLayers();
  }

  setBlinking(blinking: boolean, blinkAssetUrl?: string): void {
    this.isBlinkingState = blinking;
    if (this.container) {
      this.container.dataset.blinking = blinking ? 'true' : 'false';
    }

    const eyesImg = this.layerElements.get('eyes');
    if (!eyesImg) return;

    const blinkSrc = blinkAssetUrl ?? this.config.blinkEyes;
    if (blinking) {
      if (blinkSrc) {
        eyesImg.src = blinkSrc;
        eyesImg.style.display = 'block';
      } else if (!this.animationOptions.reducedMotion) {
        const [dx, dy] = DIRECTION_OFFSETS[this.currentDirection];
        eyesImg.style.transform = `translate(${dx}px, ${dy}px) scaleY(0.12)`;
      } else {
        eyesImg.style.opacity = '0.7';
      }
    } else {
      eyesImg.style.opacity = '';
      this.applyExpressionLayers();
      this.render(this.currentDirection);
    }
  }

  updateAnimation(options: RendererAnimationOptions): void {
    this.animationOptions = { ...options };
    this.updateLayerTransitions();
  }

  update(config: RendererConfig, smoothing: RendererSmoothingOptions): void {
    if (config.type !== 'layered') return;
    this.config = config;
    this.smoothing = smoothing;

    if (this.container) {
      this.container.style.width = toCssSize(config.width, '100%');
      this.container.style.height = toCssSize(config.height, '100%');
    }

    this.applyExpressionLayers();
    this.updateLayerTransitions();
  }

  updateSmoothing(smoothing: RendererSmoothingOptions): void {
    this.smoothing = smoothing;
    this.updateLayerTransitions();
  }

  destroy(): void {
    this.layerElements.clear();
    if (this.container) {
      this.container.remove();
      this.container = null;
    }
  }

  private mount(): void {
    const container = document.createElement('div');
    container.dataset.mascotRenderer = 'layered';
    container.dataset.direction = this.currentDirection;
    container.dataset.expression = this.currentExpression;
    container.dataset.blinking = 'false';
    container.style.position = 'relative';
    container.style.width = toCssSize(this.config.width, '100%');
    container.style.height = toCssSize(this.config.height, '100%');
    container.style.overflow = 'hidden';

    for (const key of LAYER_ORDER) {
      const img = document.createElement('img');
      img.dataset.layer = key;
      img.alt = this.config.alt ?? `Mascot ${key} layer`;
      img.draggable = false;
      img.style.position = 'absolute';
      img.style.inset = '0';
      img.style.width = '100%';
      img.style.height = '100%';
      img.style.objectFit = 'contain';
      img.style.pointerEvents = 'none';
      img.style.userSelect = 'none';
      img.style.transformOrigin = 'center center';
      img.onerror = () => {
        this.onError?.(new Error(`Failed to load layered mascot "${key}" image: ${img.src}`));
      };

      this.layerElements.set(key, img);
      container.appendChild(img);
    }

    this.container = container;
    this.applyExpressionLayers();
    this.updateLayerTransitions();
    this.render(this.currentDirection);
    this.target.appendChild(container);
  }

  private applyExpressionLayers(): void {
    const overrides = this.config.expressions?.[this.currentExpression];
    for (const key of LAYER_ORDER) {
      const img = this.layerElements.get(key);
      if (!img) continue;

      const defaultSrc = key === 'base' ? this.config.base : this.config.layers?.[key];
      const nextSrc = overrides?.[key] ?? defaultSrc;
      if (nextSrc) {
        if (img.getAttribute('src') !== nextSrc) {
          img.src = nextSrc;
        }
        img.style.display = 'block';
      } else {
        img.removeAttribute('src');
        img.style.display = 'none';
      }
    }
  }

  private updateLayerTransitions(): void {
    const transition =
      this.animationOptions.reducedMotion || !this.smoothing.smoothing
        ? 'none'
        : `transform ${this.smoothing.transitionDuration}ms ${this.animationOptions.easing}`;
    for (const img of this.layerElements.values()) {
      img.style.transition = transition;
    }
  }
}
