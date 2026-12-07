import {
  MASCOT_DIRECTIONS,
  type ExpressionAsset,
  type ExpressionsConfig,
  type MascotDirection,
  type MascotExpression,
  type SpriteSheetExpressionConfig,
} from '../types/index.js';

export interface ExpressionManagerOptions {
  config?: ExpressionsConfig;
  onChange?: (expression: MascotExpression, previous: MascotExpression) => void;
}

const DEFAULT_EXPRESSION: MascotExpression = 'neutral';

function isDirectionalMap(
  asset: ExpressionAsset,
): asset is Partial<Record<MascotDirection, string>> {
  if (typeof asset !== 'object' || asset === null) return false;
  return MASCOT_DIRECTIONS.some((dir) => dir in asset);
}

function isSpriteSheetAsset(asset: ExpressionAsset): asset is SpriteSheetExpressionConfig {
  if (typeof asset !== 'object' || asset === null) return false;
  return 'src' in asset || 'row' in asset || 'frameWidth' in asset || 'frameHeight' in asset;
}

function pickFromDirectionalMap(
  map: Partial<Record<MascotDirection, string>>,
  direction: MascotDirection,
): string | undefined {
  if (map[direction]) return map[direction];
  if (map.center) return map.center;
  for (const dir of MASCOT_DIRECTIONS) {
    if (map[dir]) return map[dir];
  }
  return undefined;
}

/** Manages mascot expression state, temporary expressions, and asset fallback resolution. */
export class ExpressionManager {
  private config: ExpressionsConfig;
  private readonly onChange?: (expression: MascotExpression, previous: MascotExpression) => void;

  private defaultExpression: MascotExpression;
  private fallbackExpression: MascotExpression;
  private currentExpression: MascotExpression;
  private baseExpression: MascotExpression;
  private tempTimerId: ReturnType<typeof setTimeout> | null = null;
  private hasTemporary = false;

  constructor(options: ExpressionManagerOptions = {}) {
    this.config = options.config ?? {};
    this.onChange = options.onChange;
    this.defaultExpression = this.config.default ?? DEFAULT_EXPRESSION;
    this.fallbackExpression = this.config.fallback ?? this.defaultExpression;
    this.currentExpression = this.defaultExpression;
    this.baseExpression = this.defaultExpression;
  }

  getExpression(): MascotExpression {
    return this.currentExpression;
  }

  getDefaultExpression(): MascotExpression {
    return this.defaultExpression;
  }

  getBaseExpression(): MascotExpression {
    return this.baseExpression;
  }

  hasTemporaryExpression(): boolean {
    return this.hasTemporary;
  }

  setExpression(expression: MascotExpression, duration?: number): boolean {
    this.clearTempTimer();

    if (duration !== undefined && duration > 0) {
      if (!this.hasTemporary) {
        this.baseExpression = this.currentExpression;
      }
      this.hasTemporary = true;
      const changed = this.applyExpression(expression);

      this.tempTimerId = setTimeout(() => {
        this.tempTimerId = null;
        if (!this.hasTemporary) return;
        this.hasTemporary = false;
        this.applyExpression(this.baseExpression);
      }, duration);

      return changed;
    }

    this.hasTemporary = false;
    this.baseExpression = expression;
    return this.applyExpression(expression);
  }

  clearTemporaryExpression(): boolean {
    if (!this.hasTemporary) return false;
    this.clearTempTimer();
    this.hasTemporary = false;
    return this.applyExpression(this.baseExpression);
  }

  updateConfig(config?: ExpressionsConfig): void {
    this.config = config ?? {};
    this.defaultExpression = this.config.default ?? DEFAULT_EXPRESSION;
    this.fallbackExpression = this.config.fallback ?? this.defaultExpression;
  }

  resolveImageForDirection(
    expression: MascotExpression,
    direction: MascotDirection,
    baseImages: Record<MascotDirection, string>,
  ): string {
    const candidates = [expression, this.fallbackExpression, this.defaultExpression];
    const assets = this.config.assets;
    const strategy = this.config.fallbackStrategy ?? 'expression-first';

    if (assets) {
      if (strategy === 'direction-first') {
        for (const key of candidates) {
          const asset = assets[key];
          if (!asset) continue;
          if (typeof asset === 'string') return asset;
          if (isDirectionalMap(asset) && asset[direction]) {
            return asset[direction];
          }
        }
        for (const key of candidates) {
          const asset = assets[key];
          if (!asset) continue;
          if (isDirectionalMap(asset)) {
            const resolved = pickFromDirectionalMap(asset, direction);
            if (resolved) return resolved;
          }
        }
      } else {
        for (const key of candidates) {
          const asset = assets[key];
          if (!asset) continue;
          if (typeof asset === 'string') {
            return asset;
          }
          if (isDirectionalMap(asset)) {
            const resolved = pickFromDirectionalMap(asset, direction);
            if (resolved) return resolved;
          }
        }
      }
    }

    return baseImages[direction];
  }

  resolveAllImages(
    expression: MascotExpression,
    baseImages: Record<MascotDirection, string>,
  ): Record<MascotDirection, string> {
    const result = {} as Record<MascotDirection, string>;
    for (const dir of MASCOT_DIRECTIONS) {
      result[dir] = this.resolveImageForDirection(expression, dir, baseImages);
    }
    return result;
  }

  resolveSpriteSheetAsset(
    expression: MascotExpression,
  ): SpriteSheetExpressionConfig | string | undefined {
    const assets = this.config.assets;
    if (!assets) return undefined;

    const candidates = [expression, this.fallbackExpression, this.defaultExpression];
    for (const key of candidates) {
      const asset = assets[key];
      if (!asset) continue;
      if (typeof asset === 'string') return asset;
      if (isSpriteSheetAsset(asset)) return asset;
    }
    return undefined;
  }

  collectPreloadUrls(): string[] {
    const urls: string[] = [];
    const assets = this.config.assets;
    if (!assets) return urls;

    for (const asset of Object.values(assets)) {
      if (typeof asset === 'string') {
        urls.push(asset);
      } else if (isDirectionalMap(asset)) {
        for (const url of Object.values(asset)) {
          if (url) urls.push(url);
        }
      } else if (isSpriteSheetAsset(asset) && asset.src) {
        urls.push(asset.src);
      }
    }
    return urls;
  }

  destroy(): void {
    this.clearTempTimer();
    this.hasTemporary = false;
  }

  private applyExpression(next: MascotExpression): boolean {
    if (next === this.currentExpression) return false;
    const previous = this.currentExpression;
    this.currentExpression = next;
    this.onChange?.(next, previous);
    return true;
  }

  private clearTempTimer(): void {
    if (this.tempTimerId !== null) {
      clearTimeout(this.tempTimerId);
      this.tempTimerId = null;
    }
  }
}
