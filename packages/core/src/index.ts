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
export { validateMascotConfig } from './config/validate-config.js';
export { AnimationController, ANIMATION_PRIORITIES } from './animation/animation-controller.js';
export { BlinkController } from './blink/blink-controller.js';
export { InteractionController } from './customization/interaction-controller.js';
export { PositionController } from './customization/position-controller.js';
export { ResponsiveController } from './customization/responsive-controller.js';
export { SizeController } from './customization/size-controller.js';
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
  AccessibilityConfig,
  AnimationConfig,
  BlinkConfig,
  BlinkOptions,
  ExpressionAsset,
  ExpressionsConfig,
  FallbackStrategy,
  IdleConfig,
  ImageRendererConfig,
  InteractionConfig,
  InteractionReaction,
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
  PositionConfig,
  PositionMode,
  PositionPreset,
  RendererConfig,
  ResponsiveBreakpointConfig,
  ResponsiveConfig,
  SetExpressionOptions,
  SizeConfig,
  SmoothingConfig,
  SpriteSheetExpressionConfig,
  SpriteSheetRendererConfig,
  TrackingConfig,
  TrackingLeaveBehavior,
  TrackingMode,
} from './types/index.js';
