import type {
  DirectionDetectorOptions,
  HorizontalAxis,
  MascotDirection,
  VerticalAxis,
} from './direction.types.js';

const DEFAULT_THRESHOLD = 30;
const DEFAULT_SENSITIVITY = 1;
const DEFAULT_HYSTERESIS = 0;

function resolveHorizontal(
  dx: number,
  threshold: number,
  hysteresis: number,
  prev: HorizontalAxis,
): HorizontalAxis {
  const enter = threshold;
  const exit = Math.max(0, threshold - hysteresis);

  if (prev === 'left') {
    if (dx > enter) return 'right';
    return dx < -exit ? 'left' : 'center';
  }
  if (prev === 'right') {
    if (dx < -enter) return 'left';
    return dx > exit ? 'right' : 'center';
  }
  if (dx < -enter) return 'left';
  if (dx > enter) return 'right';
  return 'center';
}

function resolveVertical(
  dy: number,
  threshold: number,
  hysteresis: number,
  prev: VerticalAxis,
): VerticalAxis {
  const enter = threshold;
  const exit = Math.max(0, threshold - hysteresis);

  if (prev === 'top') {
    if (dy > enter) return 'bottom';
    return dy < -exit ? 'top' : 'middle';
  }
  if (prev === 'bottom') {
    if (dy < -enter) return 'top';
    return dy > exit ? 'bottom' : 'middle';
  }
  if (dy < -enter) return 'top';
  if (dy > enter) return 'bottom';
  return 'middle';
}

function splitDirection(direction: MascotDirection): [VerticalAxis, HorizontalAxis] {
  switch (direction) {
    case 'top-left':
      return ['top', 'left'];
    case 'top':
      return ['top', 'center'];
    case 'top-right':
      return ['top', 'right'];
    case 'left':
      return ['middle', 'left'];
    case 'center':
      return ['middle', 'center'];
    case 'right':
      return ['middle', 'right'];
    case 'bottom-left':
      return ['bottom', 'left'];
    case 'bottom':
      return ['bottom', 'center'];
    case 'bottom-right':
      return ['bottom', 'right'];
  }
}

function combineAxes(vertical: VerticalAxis, horizontal: HorizontalAxis): MascotDirection {
  if (vertical === 'middle') return horizontal;
  if (horizontal === 'center') return vertical;
  return `${vertical}-${horizontal}`;
}

/** Resolves a 3x3 MascotDirection from relative pointer coordinates. */
export class DirectionDetector {
  private mode: DirectionDetectorOptions['mode'] = 'full';
  private thresholdX: number;
  private thresholdY: number;
  private sensitivity: number;
  private hysteresis: number;

  constructor(options: DirectionDetectorOptions = {}) {
    this.mode = options.mode ?? 'full';
    this.thresholdX = options.thresholdX ?? DEFAULT_THRESHOLD;
    this.thresholdY = options.thresholdY ?? DEFAULT_THRESHOLD;
    this.sensitivity = Math.max(0.01, options.sensitivity ?? DEFAULT_SENSITIVITY);
    this.hysteresis = Math.max(0, options.hysteresis ?? DEFAULT_HYSTERESIS);
  }

  updateOptions(options: DirectionDetectorOptions): void {
    if (options.mode !== undefined) this.mode = options.mode;
    if (options.thresholdX !== undefined) this.thresholdX = options.thresholdX;
    if (options.thresholdY !== undefined) this.thresholdY = options.thresholdY;
    if (options.sensitivity !== undefined) {
      this.sensitivity = Math.max(0.01, options.sensitivity);
    }
    if (options.hysteresis !== undefined) {
      this.hysteresis = Math.max(0, options.hysteresis);
    }
  }

  detect(dx: number, dy: number, currentDirection: MascotDirection = 'center'): MascotDirection {
    if (this.mode === 'disabled') {
      return currentDirection;
    }

    const effectiveX = Math.max(0, this.thresholdX / this.sensitivity);
    const effectiveY = Math.max(0, this.thresholdY / this.sensitivity);
    const [prevV, prevH] = splitDirection(currentDirection);

    const nextH =
      this.mode === 'vertical'
        ? 'center'
        : resolveHorizontal(dx, effectiveX, this.hysteresis, prevH);
    const nextV =
      this.mode === 'horizontal'
        ? 'middle'
        : resolveVertical(dy, effectiveY, this.hysteresis, prevV);

    return combineAxes(nextV, nextH);
  }
}
