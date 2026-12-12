import type {
  BlinkConfig,
  BlinkOptions,
  MascotDirection,
  MascotExpression,
} from '../types/index.js';

export interface BlinkControllerOptions {
  config?: BlinkConfig;
  onBlinkStart: () => void;
  onBlinkEnd: () => void;
}

const DEFAULT_BLINK_INTERVAL: [number, number] = [3000, 6000];
const DEFAULT_BLINK_DURATION = 150;
const DEFAULT_DOUBLE_GAP = 120;

function pickInterval(interval: number | [number, number]): number {
  if (typeof interval === 'number') {
    return Math.max(50, interval);
  }
  const [min, max] = interval;
  const lo = Math.max(50, Math.min(min, max));
  const hi = Math.max(lo, max);
  return lo + Math.random() * (hi - lo);
}

/** Manages automatic randomized blinking and manual single/double blink triggers. */
export class BlinkController {
  private config: BlinkConfig;
  private enabled: boolean;
  private readonly onBlinkStart: () => void;
  private readonly onBlinkEnd: () => void;

  private running = false;
  private blinking = false;
  private destroyed = false;
  private scheduleTimerId: ReturnType<typeof setTimeout> | null = null;
  private blinkTimerId: ReturnType<typeof setTimeout> | null = null;
  private gapTimerId: ReturnType<typeof setTimeout> | null = null;

  private readonly handleVisibilityChange = (): void => {
    if (!this.running || !this.enabled || this.destroyed) return;
    if (typeof document !== 'undefined' && document.visibilityState === 'hidden') {
      this.clearScheduleTimer();
    } else {
      this.scheduleNextBlink();
    }
  };

  constructor(options: BlinkControllerOptions) {
    this.config = options.config ?? {};
    this.enabled = options.config ? (options.config.enabled ?? true) : false;
    this.onBlinkStart = options.onBlinkStart;
    this.onBlinkEnd = options.onBlinkEnd;
  }

  start(): void {
    if (this.destroyed || this.running) return;
    this.running = true;
    this.attachVisibilityListener();
    if (this.enabled) {
      this.scheduleNextBlink();
    }
  }

  stop(): void {
    this.running = false;
    this.detachVisibilityListener();
    this.clearScheduleTimer();
    this.cancel();
  }

  destroy(): void {
    this.destroyed = true;
    this.running = false;
    this.detachVisibilityListener();
    this.clearAllTimers();
    this.blinking = false;
  }

  isBlinking(): boolean {
    return this.blinking;
  }

  isEnabled(): boolean {
    return this.enabled;
  }

  trigger(options: BlinkOptions = {}): boolean {
    if (this.destroyed || this.blinking) return false;

    const count = options.count === 2 ? 2 : 1;
    const duration = Math.max(
      20,
      options.duration ?? this.config.duration ?? DEFAULT_BLINK_DURATION,
    );
    const doubleGap = Math.max(
      20,
      options.doubleGap ?? this.config.doubleGap ?? DEFAULT_DOUBLE_GAP,
    );

    this.runSingleBlink(duration, () => {
      if (count === 2 && !this.destroyed) {
        this.gapTimerId = setTimeout(() => {
          this.gapTimerId = null;
          if (this.destroyed) return;
          this.runSingleBlink(duration, () => {
            if (this.running && this.enabled) {
              this.scheduleNextBlink();
            }
          });
        }, doubleGap);
      } else if (this.running && this.enabled) {
        this.scheduleNextBlink();
      }
    });

    return true;
  }

  cancel(): void {
    const wasBlinking = this.blinking;
    this.clearBlinkTimers();
    this.blinking = false;
    if (wasBlinking && !this.destroyed) {
      this.onBlinkEnd();
    }
  }

  updateConfig(config?: BlinkConfig): void {
    if (this.destroyed) return;
    this.config = { ...this.config, ...config };
    if (config?.enabled !== undefined) {
      this.enabled = config.enabled;
    }

    this.clearScheduleTimer();
    if (this.running && this.enabled) {
      this.scheduleNextBlink();
    }
  }

  resolveBlinkAsset(expression: MascotExpression, direction: MascotDirection): string | undefined {
    const exprAsset = this.config.assets?.[expression];
    const source = exprAsset ?? this.config.asset;
    if (!source) return undefined;
    if (typeof source === 'string') return source;
    return source[direction] ?? source.center;
  }

  private runSingleBlink(duration: number, onComplete: () => void): void {
    if (this.destroyed) return;
    this.blinking = true;
    this.onBlinkStart();

    this.blinkTimerId = setTimeout(() => {
      this.blinkTimerId = null;
      if (!this.blinking) return;
      this.blinking = false;
      if (!this.destroyed) {
        this.onBlinkEnd();
        onComplete();
      }
    }, duration);
  }

  private scheduleNextBlink(): void {
    this.clearScheduleTimer();
    if (!this.running || !this.enabled || this.destroyed) return;
    if (typeof document !== 'undefined' && document.visibilityState === 'hidden') return;

    const interval = this.config.interval ?? DEFAULT_BLINK_INTERVAL;
    const delay = pickInterval(interval);
    this.scheduleTimerId = setTimeout(() => {
      this.scheduleTimerId = null;
      if (!this.running || !this.enabled || this.destroyed) return;
      this.trigger();
    }, delay);
  }

  private attachVisibilityListener(): void {
    if (typeof document !== 'undefined') {
      document.addEventListener('visibilitychange', this.handleVisibilityChange);
    }
  }

  private detachVisibilityListener(): void {
    if (typeof document !== 'undefined') {
      document.removeEventListener('visibilitychange', this.handleVisibilityChange);
    }
  }

  private clearScheduleTimer(): void {
    if (this.scheduleTimerId !== null) {
      clearTimeout(this.scheduleTimerId);
      this.scheduleTimerId = null;
    }
  }

  private clearBlinkTimers(): void {
    if (this.blinkTimerId !== null) {
      clearTimeout(this.blinkTimerId);
      this.blinkTimerId = null;
    }
    if (this.gapTimerId !== null) {
      clearTimeout(this.gapTimerId);
      this.gapTimerId = null;
    }
  }

  private clearAllTimers(): void {
    this.clearScheduleTimer();
    this.clearBlinkTimers();
  }
}
