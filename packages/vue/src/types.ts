import type { Ref, ShallowRef } from 'vue';
import type {
  BlinkOptions,
  MascotAnimationState,
  MascotConfig,
  MascotDirection,
  MascotExpression,
  MascotInstance,
  MascotState,
  MascotUpdateConfig,
  RendererConfig,
  SetExpressionOptions,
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
