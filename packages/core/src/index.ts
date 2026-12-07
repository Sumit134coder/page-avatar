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
export { AnimationController, ANIMATION_PRIORITIES } from './animation/animation-controller.js';
export { BlinkController } from './blink/blink-controller.js';
export { DirectionDetector } from './direction/direction-detector.js';
export { TypedEventEmitter } from './events/event-emitter.js';
export { ExpressionManager } from './expressions/expression-manager.js';
export { IdleDetector } from './idle/idle-detector.js';
export { ImageRenderer } from './renderers/image-renderer.js';
export { LayeredRenderer } from './renderers/layered-renderer.js';
export { SpriteSheetRenderer } from './renderers/spritesheet-renderer.js';
export { PointerTracker } from './tracking/pointer-tracker.js';
export { getElementCenter, getRelativeCoordinates } from './tracking/coordinates.js';
export { preloadImages } from './utils/preload-images.js';

export { MASCOT_BUILTIN_EXPRESSIONS, MASCOT_DIRECTIONS } from './types/index.js';
export type {
  AnimationConfig,
  BlinkConfig,
  BlinkOptions,
  ExpressionAsset,
  ExpressionsConfig,
  IdleConfig,
  ImageRendererConfig,
  LayeredExpressionConfig,
  LayeredRendererConfig,
  MascotAnimationState,
  MascotAnimationType,
  MascotBuiltinExpression,
  MascotConfig,
  MascotDirection,
  MascotEventListener,
  MascotEventName,
  MascotEvents,
  MascotExpression,
  MascotInstance,
  MascotLayerKey,
  MascotPackageInfo,
  MascotState,
  MascotUpdateConfig,
  Point,
  RendererConfig,
  SetExpressionOptions,
  SpriteSheetExpressionConfig,
  SpriteSheetRendererConfig,
  TrackingConfig,
} from './types/index.js';
