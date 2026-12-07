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

export interface SpriteSheetRendererConfig {
  type: 'spritesheet';
  src: string;
  frameWidth: number;
  frameHeight: number;
  frameOrder?: readonly MascotDirection[];
}

export type RendererConfig = ImageRendererConfig | SpriteSheetRendererConfig;

export interface IdleConfig {
  enabled?: boolean;
  timeout?: number;
  direction?: MascotDirection;
}

export interface MascotConfig {
  target: HTMLElement;
  tracking?: TrackingConfig;
  renderer: RendererConfig;
  idle?: IdleConfig;
  initialDirection?: MascotDirection;
}

export type MascotUpdateConfig = Partial<Omit<MascotConfig, 'target'>>;

export interface MascotEvents {
  ready: [];
  directionChange: [direction: MascotDirection, previousDirection: MascotDirection];
  pointerMove: [point: Point];
  idleStart: [direction: MascotDirection];
  idleEnd: [];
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
  isIdle(): boolean;
  isRunning(): boolean;
}

export interface MascotPackageInfo {
  name: string;
  version: string;
  status: 'placeholder' | 'ready';
}
