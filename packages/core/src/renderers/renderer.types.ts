import type { MascotDirection, RendererConfig } from '../types/index.js';

export interface RendererSmoothingOptions {
  smoothing: boolean;
  transitionDuration: number;
}

export interface MascotRenderer {
  render(direction: MascotDirection): void;
  update(config: RendererConfig, smoothing: RendererSmoothingOptions): void;
  updateSmoothing(smoothing: RendererSmoothingOptions): void;
  destroy(): void;
}
