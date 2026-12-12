import type {
  MascotDirection,
  MascotExpression,
  RendererConfig,
  SpriteSheetExpressionConfig,
} from '../types/index.js';

export interface RendererSmoothingOptions {
  smoothing: boolean;
  transitionDuration: number;
}

export interface RendererAnimationOptions {
  duration: number;
  easing: string;
  reducedMotion: boolean;
}

export interface MascotRenderer {
  render(direction: MascotDirection): void;
  update(config: RendererConfig, smoothing: RendererSmoothingOptions): void;
  updateSmoothing(smoothing: RendererSmoothingOptions): void;
  setExpressionImages?(images: Record<MascotDirection, string>, expression: MascotExpression): void;
  setSpriteSheetExpression?(
    expression: MascotExpression,
    asset?: SpriteSheetExpressionConfig | string,
  ): void;
  setLayeredExpression?(expression: MascotExpression): void;
  setBlinking?(blinking: boolean, blinkAssetUrl?: string): void;
  updateAnimation?(options: RendererAnimationOptions): void;
  destroy(): void;
}
