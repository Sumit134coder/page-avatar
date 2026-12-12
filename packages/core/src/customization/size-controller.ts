import type { SizeConfig } from '../types/index.js';

function toCssUnit(value: number | string | undefined): string {
  if (value === undefined) return '';
  return typeof value === 'number' ? `${value}px` : value;
}

/** Manages mascot dimensions, min/max constraints, aspect ratio, and uniform scaling. */
export class SizeController {
  private readonly target: HTMLElement;
  private config: SizeConfig | undefined;

  constructor(target: HTMLElement, config?: SizeConfig) {
    this.target = target;
    this.config = config;
    this.apply();
  }

  update(config?: SizeConfig): void {
    this.config = config;
    this.apply();
  }

  destroy(): void {
    this.clearStyles();
    this.config = undefined;
  }

  private apply(): void {
    if (!this.config) {
      this.clearStyles();
      return;
    }

    const { width, height, minWidth, maxWidth, minHeight, maxHeight, aspectRatio, scale } =
      this.config;

    this.target.style.width = toCssUnit(width);
    this.target.style.height = toCssUnit(height);
    this.target.style.minWidth = toCssUnit(minWidth);
    this.target.style.maxWidth = toCssUnit(maxWidth);
    this.target.style.minHeight = toCssUnit(minHeight);
    this.target.style.maxHeight = toCssUnit(maxHeight);
    this.target.style.aspectRatio = aspectRatio ?? '';

    if (scale !== undefined && scale !== 1) {
      this.target.style.transformOrigin = 'center center';
      this.target.style.transform = `scale(${scale})`;
    } else if (this.target.style.transform.startsWith('scale(')) {
      this.target.style.transform = '';
    }
  }

  private clearStyles(): void {
    this.target.style.width = '';
    this.target.style.height = '';
    this.target.style.minWidth = '';
    this.target.style.maxWidth = '';
    this.target.style.minHeight = '';
    this.target.style.maxHeight = '';
    this.target.style.aspectRatio = '';
    if (this.target.style.transform.startsWith('scale(')) {
      this.target.style.transform = '';
    }
  }
}
