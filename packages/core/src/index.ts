import type { MascotPackageInfo } from './types/index.js';

export const CORE_VERSION = '0.0.1';

export function getCoreInfo(): MascotPackageInfo {
  return {
    name: '@page-avatar/core',
    version: CORE_VERSION,
    status: 'ready',
  };
}

export { createMascot } from './engine/create-mascot.js';
export { DirectionDetector } from './direction/direction-detector.js';
export { TypedEventEmitter } from './events/event-emitter.js';
export { IdleDetector } from './idle/idle-detector.js';
export { ImageRenderer } from './renderers/image-renderer.js';
export { SpriteSheetRenderer } from './renderers/spritesheet-renderer.js';
export { PointerTracker } from './tracking/pointer-tracker.js';
export { getElementCenter, getRelativeCoordinates } from './tracking/coordinates.js';
export { preloadImages } from './utils/preload-images.js';

export { MASCOT_DIRECTIONS } from './types/index.js';
export type {
  IdleConfig,
  ImageRendererConfig,
  MascotConfig,
  MascotDirection,
  MascotEventListener,
  MascotEventName,
  MascotEvents,
  MascotInstance,
  MascotPackageInfo,
  MascotUpdateConfig,
  Point,
  RendererConfig,
  SpriteSheetRendererConfig,
  TrackingConfig,
} from './types/index.js';
