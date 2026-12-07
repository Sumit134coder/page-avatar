import type { MascotDirection, TrackingMode } from '../types/index.js';

export interface DirectionDetectorOptions {
  mode?: TrackingMode;
  thresholdX?: number;
  thresholdY?: number;
  sensitivity?: number;
  hysteresis?: number;
}

export type HorizontalAxis = 'left' | 'center' | 'right';
export type VerticalAxis = 'top' | 'middle' | 'bottom';

export type { MascotDirection };
