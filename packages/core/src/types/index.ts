export const MASCOT_DIRECTIONS = [
  'top-left',
  'top',
  'top-right',
  'left',
  'center',
  'right',
  'bottom-left',
  'bottom',
  'bottom-right',
] as const;

export type MascotDirection = (typeof MASCOT_DIRECTIONS)[number];

export const MASCOT_BUILTIN_EXPRESSIONS = [
  'neutral',
  'happy',
  'sad',
  'surprised',
  'sleepy',
  'thinking',
  'angry',
  'excited',
  'confused',
  'love',
] as const;

export type MascotBuiltinExpression = (typeof MASCOT_BUILTIN_EXPRESSIONS)[number];
export type MascotExpression = MascotBuiltinExpression | (string & {});

export type MascotAnimationType = 'idle' | 'expression' | 'blink' | 'reaction';

export interface MascotAnimationState {
  active: boolean;
  type: MascotAnimationType | null;
  name: string | null;
  priority: number;
  startedAt: number | null;
  duration: number | null;
}

export interface MascotState {
  direction: MascotDirection;
  expression: MascotExpression;
  animation: MascotAnimationState;
  isBlinking: boolean;
  isIdle: boolean;
}

export interface Point {
  x: number;
  y: number;
}

export interface TrackingConfig {
  enabled?: boolean;
  thresholdX?: number;
  thresholdY?: number;
  sensitivity?: number;
  hysteresis?: number;
  smoothing?: boolean;
  transitionDuration?: number;
  referenceElement?: HTMLElement | null;
  trackingElement?: HTMLElement | Window | Document | null;
}

export interface ImageRendererConfig {
  type: 'images';
  images: Record<MascotDirection, string>;
  width?: number | string;
  height?: number | string;
  alt?: string;
}

export interface SpriteSheetExpressionConfig {
  src?: string;
  row?: number;
  frameWidth?: number;
  frameHeight?: number;
  frameOrder?: readonly MascotDirection[];
}

export interface SpriteSheetRendererConfig {
  type: 'spritesheet';
  src: string;
  frameWidth: number;
  frameHeight: number;
  frameOrder?: readonly MascotDirection[];
  expressions?: Record<string, string | SpriteSheetExpressionConfig>;
}

export type MascotLayerKey = 'base' | 'eyes' | 'eyebrows' | 'mouth' | 'accessories';

export interface LayeredExpressionConfig {
  eyes?: string;
  eyebrows?: string;
  mouth?: string;
  accessories?: string;
  base?: string;
}

export interface LayeredRendererConfig {
  type: 'layered';
  base: string;
  layers?: Partial<Record<Exclude<MascotLayerKey, 'base'>, string>>;
  expressions?: Record<string, LayeredExpressionConfig>;
  blinkEyes?: string;
  width?: number | string;
  height?: number | string;
  alt?: string;
}

export type RendererConfig =
  ImageRendererConfig | SpriteSheetRendererConfig | LayeredRendererConfig;

export type ExpressionAsset =
  string | Partial<Record<MascotDirection, string>> | SpriteSheetExpressionConfig;

export interface ExpressionsConfig {
  default?: MascotExpression;
  fallback?: MascotExpression;
  transitionDuration?: number;
  easing?: string;
  assets?: Record<string, ExpressionAsset>;
}

export interface SetExpressionOptions {
  duration?: number;
  priority?: number;
  transitionDuration?: number;
  easing?: string;
}

export interface BlinkConfig {
  enabled?: boolean;
  interval?: number | [number, number];
  duration?: number;
  doubleGap?: number;
  asset?: string | Partial<Record<MascotDirection, string>>;
  assets?: Record<string, string | Partial<Record<MascotDirection, string>>>;
}

export interface BlinkOptions {
  count?: 1 | 2;
  duration?: number;
  doubleGap?: number;
}

export interface AnimationConfig {
  duration?: number;
  easing?: string;
  reducedMotion?: 'system' | boolean;
}

export interface IdleConfig {
  enabled?: boolean;
  timeout?: number;
  direction?: MascotDirection;
  expression?: MascotExpression;
  blinkOnIdle?: boolean;
  resetExpression?: boolean;
}

export interface MascotConfig {
  target: HTMLElement | string;
  tracking?: TrackingConfig;
  renderer: RendererConfig;
  idle?: IdleConfig;
  expressions?: ExpressionsConfig;
  blink?: BlinkConfig;
  animation?: AnimationConfig;
  initialDirection?: MascotDirection;
}

export type MascotUpdateConfig = Partial<Omit<MascotConfig, 'target'>>;

export interface MascotEvents {
  ready: [];
  directionChange: [direction: MascotDirection, previousDirection: MascotDirection];
  pointerMove: [point: Point];
  idleStart: [direction: MascotDirection];
  idleEnd: [];
  expressionChange: [expression: MascotExpression, previousExpression: MascotExpression];
  animationStart: [animation: MascotAnimationState];
  animationEnd: [animation: MascotAnimationState, completed: boolean];
  blinkStart: [];
  blinkEnd: [];
  reaction: [expression: MascotExpression, options: SetExpressionOptions];
  idleAnimationStart: [payload: { direction: MascotDirection; expression?: MascotExpression }];
  error: [error: Error];
}

export type MascotEventName = keyof MascotEvents;

export type MascotEventListener<K extends MascotEventName> = (...args: MascotEvents[K]) => void;

export interface MascotInstance {
  start(): void;
  stop(): void;
  destroy(): void;
  updateConfig(config: MascotUpdateConfig): void;
  on<K extends MascotEventName>(event: K, listener: MascotEventListener<K>): () => void;
  off<K extends MascotEventName>(event: K, listener: MascotEventListener<K>): void;
  getDirection(): MascotDirection;
  setDirection(direction: MascotDirection): void;
  getExpression(): MascotExpression;
  setExpression(expression: MascotExpression, options?: SetExpressionOptions): void;
  clearTemporaryExpression(): void;
  blink(options?: BlinkOptions): void;
  isBlinking(): boolean;
  cancelAnimation(): void;
  getState(): MascotState;
  isIdle(): boolean;
  isRunning(): boolean;
}

export interface MascotPackageInfo {
  name: string;
  version: string;
  status: 'placeholder' | 'ready';
}
