import type { Point } from '../types/index.js';
import { getElementCenter, getRelativeCoordinates } from './coordinates.js';

export interface PointerTrackerOptions {
  target: HTMLElement;
  referenceElement?: HTMLElement | null;
  trackingElement?: HTMLElement | Window | Document | null;
  enabled?: boolean;
  onMove: (relativePoint: Point) => void;
  onLeave?: () => void;
}

const SUPPORTED_POINTER_TYPES = new Set(['mouse', 'pen']);

/** Tracks mouse and pen pointer movement using Pointer Events and RAF batching. */
export class PointerTracker {
  private target: HTMLElement;
  private referenceElement: HTMLElement | null;
  private trackingElement: HTMLElement | Window | Document | null;
  private enabled: boolean;
  private readonly onMove: (relativePoint: Point) => void;
  private readonly onLeave?: () => void;

  private isListening = false;
  private rafId: number | null = null;
  private hasPendingMove = false;
  private lastClientX = 0;
  private lastClientY = 0;

  // Reused point buffers to avoid allocations in pointermove hot path.
  private readonly centerPoint: Point = { x: 0, y: 0 };
  private readonly relativePoint: Point = { x: 0, y: 0 };

  constructor(options: PointerTrackerOptions) {
    this.target = options.target;
    this.referenceElement = options.referenceElement ?? null;
    this.trackingElement = options.trackingElement ?? null;
    this.enabled = options.enabled ?? true;
    this.onMove = options.onMove;
    this.onLeave = options.onLeave;
  }

  start(): void {
    if (!this.enabled || this.isListening) return;
    const source = this.getTrackingSource();
    if (!source) return;

    source.addEventListener('pointermove', this.handlePointerMove as EventListener, {
      passive: true,
    });
    source.addEventListener('pointerleave', this.handlePointerLeave as EventListener, {
      passive: true,
    });
    this.isListening = true;
  }

  stop(): void {
    if (this.rafId !== null) {
      cancelAnimationFrame(this.rafId);
      this.rafId = null;
    }
    this.hasPendingMove = false;

    if (!this.isListening) return;
    const source = this.getTrackingSource();
    if (source) {
      source.removeEventListener('pointermove', this.handlePointerMove as EventListener);
      source.removeEventListener('pointerleave', this.handlePointerLeave as EventListener);
    }
    this.isListening = false;
  }

  setEnabled(enabled: boolean): void {
    if (this.enabled === enabled) return;
    this.enabled = enabled;
    if (!enabled) {
      this.stop();
    }
  }

  updateElements(options: {
    referenceElement?: HTMLElement | null;
    trackingElement?: HTMLElement | Window | Document | null;
  }): void {
    const wasListening = this.isListening;
    if (wasListening) this.stop();

    if (options.referenceElement !== undefined) {
      this.referenceElement = options.referenceElement;
    }
    if (options.trackingElement !== undefined) {
      this.trackingElement = options.trackingElement;
    }

    if (wasListening && this.enabled) {
      this.start();
    }
  }

  destroy(): void {
    this.stop();
  }

  private getTrackingSource(): HTMLElement | Window | Document | null {
    if (this.trackingElement) return this.trackingElement;
    return typeof window !== 'undefined' ? window : null;
  }

  private readonly handlePointerMove = (event: PointerEvent): void => {
    if (!this.enabled) return;
    if (event.pointerType && !SUPPORTED_POINTER_TYPES.has(event.pointerType)) return;

    this.lastClientX = event.clientX;
    this.lastClientY = event.clientY;
    this.hasPendingMove = true;

    if (this.rafId === null) {
      const id = requestAnimationFrame(this.flushMove);
      if (this.hasPendingMove) {
        this.rafId = id;
      }
    }
  };

  private readonly flushMove = (): void => {
    this.rafId = null;
    if (!this.hasPendingMove || !this.enabled) return;
    this.hasPendingMove = false;

    const refEl = this.referenceElement ?? this.target;
    getElementCenter(refEl, this.centerPoint);
    getRelativeCoordinates(
      this.lastClientX,
      this.lastClientY,
      this.centerPoint,
      this.relativePoint,
    );
    this.onMove(this.relativePoint);
  };

  private readonly handlePointerLeave = (): void => {
    if (!this.enabled) return;
    if (this.rafId !== null) {
      cancelAnimationFrame(this.rafId);
      this.rafId = null;
    }
    this.hasPendingMove = false;
    this.onLeave?.();
  };
}
