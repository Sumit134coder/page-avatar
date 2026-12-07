import { getCoreInfo, type MascotPackageInfo } from '@page-avatar/core';

export const REACT_ADAPTER_VERSION = '0.0.1';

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
  BlinkConfig,
  BlinkOptions,
  ExpressionsConfig,
  IdleConfig,
  MascotAnimationState,
  MascotConfig,
  MascotDirection,
  MascotExpression,
  MascotInstance,
  MascotState,
  MascotUpdateConfig,
  RendererConfig,
  SetExpressionOptions,
  TrackingConfig,
} from '@page-avatar/core';
