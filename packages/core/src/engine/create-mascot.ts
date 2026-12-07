import { DirectionDetector } from '../direction/direction-detector.js';
import { TypedEventEmitter } from '../events/event-emitter.js';
import { IdleDetector } from '../idle/idle-detector.js';
import { ImageRenderer } from '../renderers/image-renderer.js';
import type { MascotRenderer, RendererSmoothingOptions } from '../renderers/renderer.types.js';
import { SpriteSheetRenderer } from '../renderers/spritesheet-renderer.js';
import { PointerTracker } from '../tracking/pointer-tracker.js';
import type {
  MascotConfig,
  MascotDirection,
  MascotEventListener,
  MascotEventName,
  MascotEvents,
  MascotInstance,
  MascotUpdateConfig,
  Point,
  RendererConfig,
} from '../types/index.js';

const DEFAULT_TRANSITION_DURATION = 120;

function createRenderer(
  target: HTMLElement,
  config: RendererConfig,
  smoothing: RendererSmoothingOptions,
  initialDirection: MascotDirection,
  onError: (error: Error) => void,
): MascotRenderer {
  if (config.type === 'spritesheet') {
    return new SpriteSheetRenderer(target, config, smoothing, initialDirection, onError);
  }
  return new ImageRenderer(target, config, smoothing, initialDirection, onError);
}

/** Creates a framework-independent interactive mascot engine instance. */
export function createMascot(config: MascotConfig): MascotInstance {
  if (!config.target) {
    throw new Error('createMascot requires a valid target HTMLElement.');
  }

  const emitter = new TypedEventEmitter<MascotEvents>();
  let currentDirection: MascotDirection = config.initialDirection ?? 'center';
  let idleDirection: MascotDirection = config.idle?.direction ?? 'center';
  let rendererType = config.renderer.type;
  let running = false;
  let destroyed = false;

  let smoothingOptions: RendererSmoothingOptions = {
    smoothing: config.tracking?.smoothing ?? true,
    transitionDuration: config.tracking?.transitionDuration ?? DEFAULT_TRANSITION_DURATION,
  };

  const emitError = (error: Error): void => {
    if (!destroyed) {
      emitter.emit('error', error);
    }
  };

  const setDirection = (nextDirection: MascotDirection): void => {
    if (nextDirection === currentDirection) return;
    const previous = currentDirection;
    currentDirection = nextDirection;
    renderer.render(nextDirection);
    emitter.emit('directionChange', nextDirection, previous);
  };

  let renderer = createRenderer(
    config.target,
    config.renderer,
    smoothingOptions,
    currentDirection,
    emitError,
  );

  const detector = new DirectionDetector({
    thresholdX: config.tracking?.thresholdX,
    thresholdY: config.tracking?.thresholdY,
    sensitivity: config.tracking?.sensitivity,
    hysteresis: config.tracking?.hysteresis,
  });

  const idleDetector = new IdleDetector({
    enabled: config.idle?.enabled ?? true,
    timeout: config.idle?.timeout,
    onIdleStart: () => {
      if (destroyed) return;
      emitter.emit('idleStart', idleDirection);
      setDirection(idleDirection);
    },
    onIdleEnd: () => {
      if (destroyed) return;
      emitter.emit('idleEnd');
    },
  });

  const tracker = new PointerTracker({
    target: config.target,
    referenceElement: config.tracking?.referenceElement,
    trackingElement: config.tracking?.trackingElement,
    enabled: config.tracking?.enabled ?? true,
    onMove: (point: Point) => {
      if (destroyed || !running) return;
      idleDetector.notifyActivity();
      emitter.emit('pointerMove', { x: point.x, y: point.y });
      const nextDirection = detector.detect(point.x, point.y, currentDirection);
      setDirection(nextDirection);
    },
    onLeave: () => {
      if (destroyed || !running) return;
      setDirection(idleDirection);
    },
  });

  queueMicrotask(() => {
    if (!destroyed) {
      emitter.emit('ready');
    }
  });

  return {
    start(): void {
      if (destroyed || running) return;
      running = true;
      tracker.start();
      idleDetector.start();
    },

    stop(): void {
      if (destroyed || !running) return;
      running = false;
      tracker.stop();
      idleDetector.stop();
    },

    destroy(): void {
      if (destroyed) return;
      destroyed = true;
      running = false;
      tracker.destroy();
      idleDetector.destroy();
      renderer.destroy();
      emitter.clear();
    },

    updateConfig(next: MascotUpdateConfig): void {
      if (destroyed) return;

      if (next.tracking) {
        detector.updateOptions({
          thresholdX: next.tracking.thresholdX,
          thresholdY: next.tracking.thresholdY,
          sensitivity: next.tracking.sensitivity,
          hysteresis: next.tracking.hysteresis,
        });

        if (next.tracking.enabled !== undefined) {
          tracker.setEnabled(next.tracking.enabled);
          if (running && next.tracking.enabled) {
            tracker.start();
          }
        }

        if (
          next.tracking.referenceElement !== undefined ||
          next.tracking.trackingElement !== undefined
        ) {
          tracker.updateElements({
            referenceElement: next.tracking.referenceElement,
            trackingElement: next.tracking.trackingElement,
          });
        }

        if (
          next.tracking.smoothing !== undefined ||
          next.tracking.transitionDuration !== undefined
        ) {
          smoothingOptions = {
            smoothing: next.tracking.smoothing ?? smoothingOptions.smoothing,
            transitionDuration:
              next.tracking.transitionDuration ?? smoothingOptions.transitionDuration,
          };
          renderer.updateSmoothing(smoothingOptions);
        }
      }

      if (next.idle) {
        if (next.idle.direction !== undefined) {
          idleDirection = next.idle.direction;
        }
        idleDetector.updateConfig({
          enabled: next.idle.enabled,
          timeout: next.idle.timeout,
        });
      }

      if (next.renderer) {
        if (next.renderer.type !== rendererType) {
          renderer.destroy();
          rendererType = next.renderer.type;
          renderer = createRenderer(
            config.target,
            next.renderer,
            smoothingOptions,
            currentDirection,
            emitError,
          );
        } else {
          renderer.update(next.renderer, smoothingOptions);
        }
      }
    },

    on<K extends MascotEventName>(event: K, listener: MascotEventListener<K>): () => void {
      return emitter.on(event, listener);
    },

    off<K extends MascotEventName>(event: K, listener: MascotEventListener<K>): void {
      emitter.off(event, listener);
    },

    getDirection(): MascotDirection {
      return currentDirection;
    },

    isIdle(): boolean {
      return idleDetector.isIdle();
    },

    isRunning(): boolean {
      return running;
    },
  };
}
