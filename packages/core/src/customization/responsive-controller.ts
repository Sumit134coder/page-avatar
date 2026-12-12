import type { ResponsiveBreakpointConfig, ResponsiveConfig } from '../types/index.js';

export type BreakpointName = 'mobile' | 'tablet' | 'desktop';

export interface ResponsiveSnapshot {
  breakpoint: BreakpointName;
  hasFinePointer: boolean;
  isTouchOnly: boolean;
  activeConfig?: ResponsiveBreakpointConfig;
}

export interface ResponsiveControllerOptions {
  config?: ResponsiveConfig;
  onChange: (snapshot: ResponsiveSnapshot) => void;
}

const DEFAULT_MOBILE_MAX = 767;
const DEFAULT_TABLET_MAX = 1023;

/** Evaluates responsive breakpoints and pointer capabilities via matchMedia. */
export class ResponsiveController {
  private config: ResponsiveConfig | undefined;
  private readonly onChange: (snapshot: ResponsiveSnapshot) => void;
  private queries: MediaQueryList[] = [];
  private destroyed = false;

  private readonly handleMediaChange = (): void => {
    if (this.destroyed) return;
    this.onChange(this.getSnapshot());
  };

  constructor(options: ResponsiveControllerOptions) {
    this.config = options.config;
    this.onChange = options.onChange;
    this.attachListeners();
  }

  getSnapshot(): ResponsiveSnapshot {
    const mobileMax = this.config?.breakpoints?.mobile ?? DEFAULT_MOBILE_MAX;
    const tabletMax = this.config?.breakpoints?.tablet ?? DEFAULT_TABLET_MAX;

    let breakpoint: BreakpointName = 'desktop';
    let hasFinePointer = true;
    let isTouchOnly = false;

    if (typeof window !== 'undefined' && typeof window.matchMedia === 'function') {
      if (window.matchMedia(`(max-width: ${mobileMax}px)`).matches) {
        breakpoint = 'mobile';
      } else if (window.matchMedia(`(max-width: ${tabletMax}px)`).matches) {
        breakpoint = 'tablet';
      }

      hasFinePointer = window.matchMedia('(pointer: fine)').matches;
      const coarseOnly = window.matchMedia('(hover: none) and (pointer: coarse)').matches;
      isTouchOnly = coarseOnly && !hasFinePointer;
    }

    const enabled = this.config?.enabled ?? Boolean(this.config);
    const activeConfig = enabled ? this.config?.[breakpoint] : undefined;

    return {
      breakpoint,
      hasFinePointer,
      isTouchOnly,
      activeConfig,
    };
  }

  updateConfig(config?: ResponsiveConfig): void {
    this.detachListeners();
    this.config = config;
    this.attachListeners();
  }

  destroy(): void {
    this.destroyed = true;
    this.detachListeners();
  }

  private attachListeners(): void {
    if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') return;
    if (!this.config || this.config.enabled === false) return;

    const mobileMax = this.config.breakpoints?.mobile ?? DEFAULT_MOBILE_MAX;
    const tabletMax = this.config.breakpoints?.tablet ?? DEFAULT_TABLET_MAX;

    const mediaStrings = [
      `(max-width: ${mobileMax}px)`,
      `(max-width: ${tabletMax}px)`,
      '(pointer: fine)',
      '(hover: none) and (pointer: coarse)',
    ];

    this.queries = mediaStrings.map((q) => {
      const mql = window.matchMedia(q);
      mql.addEventListener?.('change', this.handleMediaChange);
      return mql;
    });
  }

  private detachListeners(): void {
    for (const mql of this.queries) {
      mql.removeEventListener?.('change', this.handleMediaChange);
    }
    this.queries = [];
  }
}
