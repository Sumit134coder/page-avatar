import type { Point } from '../types/index.js';

/** Writes the element's viewport center into `out` to avoid per-frame allocations. */
export function getElementCenter(element: HTMLElement, out: Point): Point {
  const rect = element.getBoundingClientRect();
  out.x = rect.left + rect.width / 2;
  out.y = rect.top + rect.height / 2;
  return out;
}

/** Computes pointer coordinates relative to a reference center point. */
export function getRelativeCoordinates(
  clientX: number,
  clientY: number,
  referenceCenter: Point,
  out: Point,
): Point {
  out.x = clientX - referenceCenter.x;
  out.y = clientY - referenceCenter.y;
  return out;
}
