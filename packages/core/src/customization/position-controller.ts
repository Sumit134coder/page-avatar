import type { PositionConfig, PositionPreset } from '../types/index.js';

function toCssUnit(value: number | string | undefined, fallback: string): string {
  if (value === undefined) return fallback;
  return typeof value === 'number' ? `${value}px` : value;
}

function normalizePosition(config?: PositionPreset | PositionConfig): PositionConfig | undefined {
  if (!config) return undefined;
  return typeof config === 'string' ? { preset: config } : config;
}

/** Manages mascot positioning presets, modes, offsets, and z-index on the target container. */
export class PositionController {
  private readonly target: HTMLElement;
  private config: PositionConfig | undefined;

  constructor(target: HTMLElement, config?: PositionPreset | PositionConfig) {
    this.target = target;
    this.config = normalizePosition(config);
    this.apply();
  }

  update(config?: PositionPreset | PositionConfig): void {
    this.clearStyles();
    this.config = normalizePosition(config);
    this.apply();
  }

  destroy(): void {
    this.clearStyles();
    this.config = undefined;
  }

  private apply(): void {
    if (!this.config) return;
    const {
      preset = 'custom',
      mode,
      offsetX,
      offsetY,
      zIndex,
      top,
      right,
      bottom,
      left,
      customCss,
    } = this.config;

    const resolvedMode = mode ?? (preset === 'custom' ? 'relative' : 'fixed');
    this.target.style.position = resolvedMode;

    if (zIndex !== undefined) {
      this.target.style.zIndex = String(zIndex);
    }

    switch (preset) {
      case 'bottom-right':
        this.target.style.bottom = toCssUnit(offsetY, '24px');
        this.target.style.right = toCssUnit(offsetX, '24px');
        break;
      case 'bottom-left':
        this.target.style.bottom = toCssUnit(offsetY, '24px');
        this.target.style.left = toCssUnit(offsetX, '24px');
        break;
      case 'top-right':
        this.target.style.top = toCssUnit(offsetY, '24px');
        this.target.style.right = toCssUnit(offsetX, '24px');
        break;
      case 'top-left':
        this.target.style.top = toCssUnit(offsetY, '24px');
        this.target.style.left = toCssUnit(offsetX, '24px');
        break;
      case 'center':
        this.target.style.top = '50%';
        this.target.style.left = '50%';
        this.target.style.transform =
          offsetX !== undefined || offsetY !== undefined
            ? `translate(calc(-50% + ${toCssUnit(offsetX, '0px')}), calc(-50% + ${toCssUnit(offsetY, '0px')}))`
            : 'translate(-50%, -50%)';
        break;
      case 'custom':
        if (top !== undefined) this.target.style.top = toCssUnit(top, '0px');
        if (right !== undefined) this.target.style.right = toCssUnit(right, '0px');
        if (bottom !== undefined) this.target.style.bottom = toCssUnit(bottom, '0px');
        if (left !== undefined) this.target.style.left = toCssUnit(left, '0px');
        break;
    }

    if (customCss) {
      Object.assign(this.target.style, customCss);
    }
  }

  private clearStyles(): void {
    this.target.style.position = '';
    this.target.style.top = '';
    this.target.style.right = '';
    this.target.style.bottom = '';
    this.target.style.left = '';
    this.target.style.zIndex = '';
    this.target.style.transform = '';
  }
}
