import type { MascotUpdateConfig } from '../types/index.js';

function assertNonNegativeNumber(value: unknown, field: string): void {
  if (value === undefined) return;
  if (typeof value !== 'number' || Number.isNaN(value) || value < 0) {
    throw new Error(`Invalid mascot configuration: "${field}" must be a non-negative number.`);
  }
}

/** Validates numeric configuration fields and throws clear errors on invalid values. */
export function validateMascotConfig(config: MascotUpdateConfig): void {
  if (config.tracking) {
    assertNonNegativeNumber(config.tracking.thresholdX, 'tracking.thresholdX');
    assertNonNegativeNumber(config.tracking.thresholdY, 'tracking.thresholdY');
    assertNonNegativeNumber(config.tracking.transitionDuration, 'tracking.transitionDuration');
    if (
      config.tracking.smoothing &&
      typeof config.tracking.smoothing === 'object' &&
      config.tracking.smoothing.intensity !== undefined
    ) {
      const { intensity } = config.tracking.smoothing;
      if (
        typeof intensity !== 'number' ||
        Number.isNaN(intensity) ||
        intensity < 0 ||
        intensity > 1
      ) {
        throw new Error(
          'Invalid mascot configuration: "tracking.smoothing.intensity" must be between 0 and 1.',
        );
      }
    }
  }

  if (config.animation) {
    assertNonNegativeNumber(config.animation.duration, 'animation.duration');
    assertNonNegativeNumber(config.animation.directionDuration, 'animation.directionDuration');
    assertNonNegativeNumber(config.animation.expressionDuration, 'animation.expressionDuration');
  }

  if (config.blink) {
    assertNonNegativeNumber(config.blink.duration, 'blink.duration');
    assertNonNegativeNumber(config.blink.doubleGap, 'blink.doubleGap');
  }

  if (config.idle) {
    assertNonNegativeNumber(config.idle.timeout, 'idle.timeout');
  }

  if (config.size) {
    if (typeof config.size.width === 'number') {
      assertNonNegativeNumber(config.size.width, 'size.width');
    }
    if (typeof config.size.height === 'number') {
      assertNonNegativeNumber(config.size.height, 'size.height');
    }
    if (config.size.scale !== undefined) {
      assertNonNegativeNumber(config.size.scale, 'size.scale');
    }
  }
}
