export interface IdleDetectorOptions {
  enabled?: boolean;
  timeout?: number;
  onIdleStart: () => void;
  onIdleEnd: () => void;
}

const DEFAULT_IDLE_TIMEOUT = 3000;

/** Detects pointer inactivity and emits idle-start / idle-end callbacks. */
export class IdleDetector {
  private enabled: boolean;
  private timeout: number;
  private readonly onIdleStart: () => void;
  private readonly onIdleEnd: () => void;

  private timerId: ReturnType<typeof setTimeout> | null = null;
  private idle = false;
  private running = false;

  constructor(options: IdleDetectorOptions) {
    this.enabled = options.enabled ?? true;
    this.timeout = Math.max(0, options.timeout ?? DEFAULT_IDLE_TIMEOUT);
    this.onIdleStart = options.onIdleStart;
    this.onIdleEnd = options.onIdleEnd;
  }

  start(): void {
    this.running = true;
    if (this.enabled) {
      this.scheduleTimer();
    }
  }

  stop(): void {
    this.running = false;
    this.clearTimer();
    if (this.idle) {
      this.idle = false;
      this.onIdleEnd();
    }
  }

  notifyActivity(): void {
    if (!this.running || !this.enabled) return;

    if (this.idle) {
      this.idle = false;
      this.onIdleEnd();
    }
    this.scheduleTimer();
  }

  updateConfig(options: { enabled?: boolean; timeout?: number }): void {
    if (options.timeout !== undefined) {
      this.timeout = Math.max(0, options.timeout);
    }
    if (options.enabled !== undefined) {
      this.enabled = options.enabled;
    }

    this.clearTimer();
    if (!this.enabled && this.idle) {
      this.idle = false;
      this.onIdleEnd();
      return;
    }
    if (this.running && this.enabled) {
      this.scheduleTimer();
    }
  }

  isIdle(): boolean {
    return this.idle;
  }

  destroy(): void {
    this.running = false;
    this.clearTimer();
    this.idle = false;
  }

  private scheduleTimer(): void {
    this.clearTimer();
    this.timerId = setTimeout(() => {
      this.timerId = null;
      if (!this.running || !this.enabled || this.idle) return;
      this.idle = true;
      this.onIdleStart();
    }, this.timeout);
  }

  private clearTimer(): void {
    if (this.timerId !== null) {
      clearTimeout(this.timerId);
      this.timerId = null;
    }
  }
}
