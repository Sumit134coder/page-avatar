import { describe, expect, it } from 'vitest';
import { DirectionDetector } from '../src/direction/direction-detector.js';

describe('DirectionDetector', () => {
  it('detects all nine directions with default thresholds (30, 30)', () => {
    const detector = new DirectionDetector({ thresholdX: 30, thresholdY: 30 });

    expect(detector.detect(-40, -40)).toBe('top-left');
    expect(detector.detect(0, -40)).toBe('top');
    expect(detector.detect(40, -40)).toBe('top-right');

    expect(detector.detect(-40, 0)).toBe('left');
    expect(detector.detect(0, 0)).toBe('center');
    expect(detector.detect(40, 0)).toBe('right');

    expect(detector.detect(-40, 40)).toBe('bottom-left');
    expect(detector.detect(0, 40)).toBe('bottom');
    expect(detector.detect(40, 40)).toBe('bottom-right');
  });

  it('respects exact threshold boundaries (strictly greater than threshold)', () => {
    const detector = new DirectionDetector({ thresholdX: 30, thresholdY: 30 });

    expect(detector.detect(30, 0)).toBe('center');
    expect(detector.detect(-30, 0)).toBe('center');
    expect(detector.detect(0, 30)).toBe('center');
    expect(detector.detect(0, -30)).toBe('center');

    expect(detector.detect(31, 0)).toBe('right');
    expect(detector.detect(-31, 0)).toBe('left');
    expect(detector.detect(0, 31)).toBe('bottom');
    expect(detector.detect(0, -31)).toBe('top');
  });

  it('supports asymmetric thresholdX and thresholdY', () => {
    const detector = new DirectionDetector({ thresholdX: 50, thresholdY: 15 });

    expect(detector.detect(40, 20)).toBe('bottom');
    expect(detector.detect(55, 10)).toBe('right');
    expect(detector.detect(-55, -20)).toBe('top-left');
  });

  it('supports configurable sensitivity scaling', () => {
    const detector = new DirectionDetector({
      thresholdX: 40,
      thresholdY: 40,
      sensitivity: 2,
    });

    // Effective threshold = 40 / 2 = 20
    expect(detector.detect(20, 0)).toBe('center');
    expect(detector.detect(21, 0)).toBe('right');
  });

  it('prevents boundary jitter when hysteresis is configured', () => {
    const detector = new DirectionDetector({
      thresholdX: 30,
      thresholdY: 30,
      hysteresis: 5,
    });

    // Entering right requires > 30
    expect(detector.detect(31, 0, 'center')).toBe('right');
    // Staying right remains until <= 25 (30 - 5)
    expect(detector.detect(27, 0, 'right')).toBe('right');
    expect(detector.detect(25, 0, 'right')).toBe('center');
  });
});
