import type { Ref, ShallowRef } from 'vue';
import type {
  AccessibilityConfig,
  BlinkOptions,
  InteractionConfig,
  MascotAnimationState,
  MascotConfig,
  MascotDirection,
  MascotExpression,
  MascotInstance,
  MascotState,
  MascotUpdateConfig,
  PositionConfig,
  PositionPreset,
  RendererConfig,
  ResponsiveConfig,
  SetExpressionOptions,
  SizeConfig,
  TrackingConfig,
} from '@page-avatar/core';

export type UseMascotOptions = Omit<MascotConfig, 'target' | 'renderer'> & {
  renderer?: RendererConfig;
  autoStart?: boolean;
};

export interface UseMascotReturn {
  mascotRef: Ref<HTMLElement | null>;
  instance: ShallowRef<MascotInstance | null>;
  state: MascotState;
  start: () => void;
  stop: () => void;
  setExpression: (expression: MascotExpression, options?: SetExpressionOptions) => void;
  clearTemporaryExpression: () => void;
  setDirection: (direction: MascotDirection) => void;
  setPosition: (position: PositionPreset | PositionConfig) => void;
  setSize: (size: SizeConfig) => void;
  setTracking: (tracking: Partial<TrackingConfig>) => void;
  blink: (options?: BlinkOptions) => void;
  cancelAnimation: () => void;
  updateConfig: (config: MascotUpdateConfig) => void;
}

export interface MascotHandle {
  start: () => void;
  stop: () => void;
  setExpression: (expression: MascotExpression, options?: SetExpressionOptions) => void;
  clearTemporaryExpression: () => void;
  setDirection: (direction: MascotDirection) => void;
  setPosition: (position: PositionPreset | PositionConfig) => void;
  setSize: (size: SizeConfig) => void;
  setTracking: (tracking: Partial<TrackingConfig>) => void;
  blink: (options?: BlinkOptions) => void;
  cancelAnimation: () => void;
  updateConfig: (config: MascotUpdateConfig) => void;
  getState: () => MascotState;
  getInstance: () => MascotInstance | null;
}

export interface MascotProps {
  config?: Partial<Omit<MascotConfig, 'target'>>;
  expression?: MascotExpression;
  direction?: MascotDirection;
  position?: PositionPreset | PositionConfig;
  size?: SizeConfig;
  responsive?: ResponsiveConfig;
  interaction?: InteractionConfig;
  accessibility?: AccessibilityConfig;
  width?: number | string;
  height?: number | string;
  autoStart?: boolean;
}

export const INITIAL_ANIMATION_STATE: MascotAnimationState = {
  active: false,
  type: null,
  name: null,
  priority: 0,
  startedAt: null,
  duration: null,
};
