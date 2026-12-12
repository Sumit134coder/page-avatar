import { getCoreInfo, type MascotPackageInfo } from '@page-avatar/core';

export const REACT_ADAPTER_VERSION = '1.0.0';

export interface ReactAdapterInfo {
  packageName: string;
  version: string;
  core: MascotPackageInfo;
}

export function getReactAdapterInfo(): ReactAdapterInfo {
  return {
    packageName: '@page-avatar/react',
    version: REACT_ADAPTER_VERSION,
    core: getCoreInfo(),
  };
}

export { Mascot } from './mascot.js';
export { useMascot } from './use-mascot.js';
export type { MascotHandle, MascotProps, UseMascotOptions, UseMascotReturn } from './types.js';
export type {
  AccessibilityConfig,
  AnimationConfig,
  BlinkConfig,
  BlinkOptions,
  ExpressionsConfig,
  FallbackStrategy,
  IdleConfig,
  InteractionConfig,
  MascotAnimationState,
  MascotConfig,
  MascotDirection,
  MascotExpression,
  MascotInstance,
  MascotState,
  MascotUpdateConfig,
  PositionConfig,
  PositionMode,
  PositionPreset,
  RendererConfig,
  ResponsiveBreakpointConfig,
  ResponsiveConfig,
  SetExpressionOptions,
  SizeConfig,
  SmoothingConfig,
  TrackingConfig,
  TrackingLeaveBehavior,
  TrackingMode,
} from '@page-avatar/core';
