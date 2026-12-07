import type { AnimationConfig, MascotAnimationState, MascotAnimationType } from '../types/index.js';

export const ANIMATION_PRIORITIES: Record<MascotAnimationType, number> = {
  idle: 1,
  blink: 2,
  expression: 3,
  reaction: 4,
};

export interface StartAnimationInput {
  type: MascotAnimationType;
  name: string;
  duration?: number;
  priority?: number;
}

export interface AnimationControllerOptions {
  config?: AnimationConfig;
  onStart?: (state: MascotAnimationState) => void;
  onEnd?: (state: MascotAnimationState, completed: boolean) => void;
}

const DEFAULT_DURATION = 180;
const DEFAULT_EASING = 'ease';

const IDLE_STATE: MascotAnimationState = {
  active: false,
  type: null,
  name: null,
  priority: 0,
  startedAt: null,
  duration: null,
};

/** Coordinates mascot animation lifecycle, priorities, cancellation, and reduced-motion. */
export class AnimationController {
  private config: AnimationConfig;
  private readonly onStart?: (state: MascotAnimationState) => void;
  private readonly onEnd?: (state: MascotAnimationState, completed: boolean) => void;

  private state: MascotAnimationState = { ...IDLE_STATE };
  private timerId: ReturnType<typeof setTimeout> | null = null;
  private destroyed = false;

  constructor(options: AnimationControllerOptions = {}) {
    this.config = options.config ?? {};
    this.onStart = options.onStart;
    this.onEnd = options.onEnd;
  }

  getState(): MascotAnimationState {
    return { ...this.state };
  }

  getDuration(): number {
    if (this.config.enabled === false || this.isReducedMotion()) return 0;
    return Math.max(0, this.config.expressionDuration ?? this.config.duration ?? DEFAULT_DURATION);
  }

  getDirectionDuration(fallback = 120): number {
    if (this.config.enabled === false || this.isReducedMotion()) return 0;
    return Math.max(0, this.config.directionDuration ?? fallback);
  }

  getEasing(): string {
    return this.config.easing ?? DEFAULT_EASING;
  }

  isEnabled(): boolean {
    return this.config.enabled !== false;
  }

  isReducedMotion(): boolean {
    if (this.config.enabled === false) return true;
    const setting = this.config.reducedMotion ?? 'system';
    if (typeof setting === 'boolean') return setting;
    if (typeof window !== 'undefined' && typeof window.matchMedia === 'function') {
      return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    }
    return false;
  }

  startAnimation(input: StartAnimationInput): boolean {
    if (this.destroyed) return false;

    const priority = input.priority ?? this.config.priority ?? ANIMATION_PRIORITIES[input.type];
    if (this.state.active && priority < this.state.priority) {
      return false;
    }

    if (this.state.active) {
      this.cancel();
    }

    const baseDuration =
      input.type === 'expression' || input.type === 'reaction'
        ? (this.config.expressionDuration ?? this.config.duration ?? DEFAULT_DURATION)
        : (this.config.duration ?? DEFAULT_DURATION);

    const duration = this.isReducedMotion() ? 0 : Math.max(0, input.duration ?? baseDuration);

    const nextState: MascotAnimationState = {
      active: true,
      type: input.type,
      name: input.name,
      priority,
      startedAt: Date.now(),
      duration,
    };

    this.state = nextState;
    this.onStart?.({ ...nextState });

    if (duration === 0) {
      const completedState = { ...this.state, active: false };
      this.state = { ...IDLE_STATE };
      this.onEnd?.(completedState, true);
      return true;
    }

    this.timerId = setTimeout(() => {
      this.timerId = null;
      if (this.destroyed || !this.state.active) return;
      const completedState = { ...this.state, active: false };
      this.state = { ...IDLE_STATE };
      this.onEnd?.(completedState, true);
    }, duration);

    return true;
  }

  cancel(): boolean {
    if (!this.state.active) return false;
    this.clearTimer();
    const cancelledState = { ...this.state, active: false };
    this.state = { ...IDLE_STATE };
    if (!this.destroyed) {
      this.onEnd?.(cancelledState, false);
    }
    return true;
  }

  updateConfig(config?: AnimationConfig): void {
    this.config = { ...this.config, ...config };
  }

  destroy(): void {
    this.destroyed = true;
    this.clearTimer();
    this.state = { ...IDLE_STATE };
  }

  private clearTimer(): void {
    if (this.timerId !== null) {
      clearTimeout(this.timerId);
      this.timerId = null;
    }
  }
}
