import { AnimationController } from '../animation/animation-controller.js';
import { BlinkController } from '../blink/blink-controller.js';
import { DirectionDetector } from '../direction/direction-detector.js';
import { TypedEventEmitter } from '../events/event-emitter.js';
import { ExpressionManager } from '../expressions/expression-manager.js';
import { IdleDetector } from '../idle/idle-detector.js';
import { ImageRenderer } from '../renderers/image-renderer.js';
import { LayeredRenderer } from '../renderers/layered-renderer.js';
import type { MascotRenderer, RendererSmoothingOptions } from '../renderers/renderer.types.js';
import { SpriteSheetRenderer } from '../renderers/spritesheet-renderer.js';
import { PointerTracker } from '../tracking/pointer-tracker.js';
import type {
  BlinkOptions,
  MascotConfig,
  MascotDirection,
  MascotEventListener,
  MascotEventName,
  MascotEvents,
  MascotExpression,
  MascotInstance,
  MascotState,
  MascotUpdateConfig,
  Point,
  RendererConfig,
  SetExpressionOptions,
} from '../types/index.js';
import { preloadImages } from '../utils/preload-images.js';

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
  if (config.type === 'layered') {
    return new LayeredRenderer(target, config, smoothing, initialDirection, onError);
  }
  return new ImageRenderer(target, config, smoothing, initialDirection, onError);
}

function resolveTargetElement(target: HTMLElement | string): HTMLElement {
  if (typeof target === 'string') {
    if (typeof document === 'undefined') {
      throw new Error('createMascot requires a browser environment (document is undefined).');
    }
    const el = document.querySelector<HTMLElement>(target);
    if (!el) {
      throw new Error(`createMascot could not find element matching selector: "${target}".`);
    }
    return el;
  }
  if (!target) {
    throw new Error('createMascot requires a valid target HTMLElement or CSS selector.');
  }
  return target;
}

/** Creates a framework-independent interactive mascot engine instance. */
export function createMascot(config: MascotConfig): MascotInstance {
  const targetElement = resolveTargetElement(config.target);

  const emitter = new TypedEventEmitter<MascotEvents>();
  let currentDirection: MascotDirection = config.initialDirection ?? 'center';
  let idleDirection: MascotDirection = config.idle?.direction ?? 'center';
  let idleExpression: MascotExpression | undefined = config.idle?.expression;
  let idleBlinkOnIdle = config.idle?.blinkOnIdle ?? false;
  let idleResetExpression = config.idle?.resetExpression ?? false;
  let preIdleExpression: MascotExpression | null = null;

  let rendererConfig: RendererConfig = config.renderer;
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
    targetElement,
    rendererConfig,
    smoothingOptions,
    currentDirection,
    emitError,
  );

  const animationController = new AnimationController({
    config: config.animation ?? {
      duration: config.expressions?.transitionDuration,
      easing: config.expressions?.easing,
    },
    onStart: (animState) => {
      if (!destroyed) {
        emitter.emit('animationStart', animState);
      }
    },
    onEnd: (animState, completed) => {
      if (!destroyed) {
        emitter.emit('animationEnd', animState, completed);
      }
    },
  });

  const syncRendererAnimation = (): void => {
    renderer.updateAnimation?.({
      duration: animationController.getDuration(),
      easing: animationController.getEasing(),
      reducedMotion: animationController.isReducedMotion(),
    });
  };

  const expressionManager = new ExpressionManager({
    config: config.expressions,
    onChange: (next, previous) => {
      if (destroyed) return;
      syncRendererExpression();
      emitter.emit('expressionChange', next, previous);
    },
  });

  const syncRendererExpression = (): void => {
    const expr = expressionManager.getExpression();
    if (rendererConfig.type === 'images') {
      const resolved = expressionManager.resolveAllImages(expr, rendererConfig.images);
      renderer.setExpressionImages?.(resolved, expr);
    } else if (rendererConfig.type === 'spritesheet') {
      const asset = expressionManager.resolveSpriteSheetAsset(expr);
      renderer.setSpriteSheetExpression?.(expr, asset);
    } else if (rendererConfig.type === 'layered') {
      renderer.setLayeredExpression?.(expr);
    }
  };

  const blinkController = new BlinkController({
    config: config.blink,
    onBlinkStart: () => {
      if (destroyed) return;
      const blinkAsset = blinkController.resolveBlinkAsset(
        expressionManager.getExpression(),
        currentDirection,
      );
      animationController.startAnimation({
        type: 'blink',
        name: 'blink',
        duration: config.blink?.duration ?? 150,
      });
      renderer.setBlinking?.(true, blinkAsset);
      emitter.emit('blinkStart');
    },
    onBlinkEnd: () => {
      if (destroyed) return;
      renderer.setBlinking?.(false);
      emitter.emit('blinkEnd');
    },
  });

  syncRendererAnimation();
  syncRendererExpression();

  const preloadUrls = expressionManager.collectPreloadUrls();
  if (preloadUrls.length > 0) {
    void preloadImages(preloadUrls, emitError);
  }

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
      const targetIdleExpr =
        idleExpression ??
        (idleResetExpression ? expressionManager.getDefaultExpression() : undefined);

      emitter.emit('idleStart', idleDirection);
      emitter.emit('idleAnimationStart', {
        direction: idleDirection,
        expression: targetIdleExpr,
      });

      animationController.startAnimation({
        type: 'idle',
        name: 'idle',
        duration: 0,
      });

      setDirection(idleDirection);

      if (targetIdleExpr !== undefined) {
        if (preIdleExpression === null) {
          preIdleExpression = expressionManager.getExpression();
        }
        expressionManager.setExpression(targetIdleExpr);
      }

      if (idleBlinkOnIdle) {
        blinkController.trigger();
      }
    },
    onIdleEnd: () => {
      if (destroyed) return;
      emitter.emit('idleEnd');
      if (preIdleExpression !== null && !expressionManager.hasTemporaryExpression()) {
        const restore = preIdleExpression;
        preIdleExpression = null;
        expressionManager.setExpression(restore);
      }
    },
  });

  const tracker = new PointerTracker({
    target: targetElement,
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
      blinkController.start();
    },

    stop(): void {
      if (destroyed || !running) return;
      running = false;
      tracker.stop();
      idleDetector.stop();
      blinkController.stop();
      animationController.cancel();
    },

    destroy(): void {
      if (destroyed) return;
      destroyed = true;
      running = false;
      tracker.destroy();
      idleDetector.destroy();
      blinkController.destroy();
      expressionManager.destroy();
      animationController.destroy();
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
        if ('expression' in next.idle) {
          idleExpression = next.idle.expression;
        }
        if (next.idle.blinkOnIdle !== undefined) {
          idleBlinkOnIdle = next.idle.blinkOnIdle;
        }
        if (next.idle.resetExpression !== undefined) {
          idleResetExpression = next.idle.resetExpression;
        }
        idleDetector.updateConfig({
          enabled: next.idle.enabled,
          timeout: next.idle.timeout,
        });
      }

      if (next.animation) {
        animationController.updateConfig(next.animation);
        syncRendererAnimation();
      }

      if (next.expressions) {
        expressionManager.updateConfig(next.expressions);
        if (
          next.expressions.transitionDuration !== undefined ||
          next.expressions.easing !== undefined
        ) {
          animationController.updateConfig({
            duration: next.expressions.transitionDuration,
            easing: next.expressions.easing,
          });
          syncRendererAnimation();
        }
        const nextPreload = expressionManager.collectPreloadUrls();
        if (nextPreload.length > 0) {
          void preloadImages(nextPreload, emitError);
        }
      }

      if (next.blink) {
        blinkController.updateConfig(next.blink);
      }

      if (next.renderer) {
        rendererConfig = next.renderer;
        if (next.renderer.type !== rendererType) {
          renderer.destroy();
          rendererType = next.renderer.type;
          renderer = createRenderer(
            targetElement,
            next.renderer,
            smoothingOptions,
            currentDirection,
            emitError,
          );
          syncRendererAnimation();
        } else {
          renderer.update(next.renderer, smoothingOptions);
        }
        syncRendererExpression();
      } else if (next.expressions) {
        syncRendererExpression();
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

    setDirection(direction: MascotDirection): void {
      if (destroyed) return;
      setDirection(direction);
    },

    getExpression(): MascotExpression {
      return expressionManager.getExpression();
    },

    setExpression(expression: MascotExpression, options: SetExpressionOptions = {}): void {
      if (destroyed) return;
      preIdleExpression = null;

      const isTemporary = options.duration !== undefined && options.duration > 0;
      const started = animationController.startAnimation({
        type: isTemporary ? 'reaction' : 'expression',
        name: expression,
        duration: options.transitionDuration,
        priority: options.priority,
      });

      if (!started && options.priority !== undefined) {
        return;
      }

      if (isTemporary) {
        emitter.emit('reaction', expression, options);
      }

      expressionManager.setExpression(expression, options.duration);
    },

    clearTemporaryExpression(): void {
      if (destroyed) return;
      expressionManager.clearTemporaryExpression();
    },

    blink(options?: BlinkOptions): void {
      if (destroyed) return;
      blinkController.trigger(options);
    },

    isBlinking(): boolean {
      return blinkController.isBlinking();
    },

    cancelAnimation(): void {
      if (destroyed) return;
      animationController.cancel();
      blinkController.cancel();
    },

    getState(): MascotState {
      return {
        direction: currentDirection,
        expression: expressionManager.getExpression(),
        animation: animationController.getState(),
        isBlinking: blinkController.isBlinking(),
        isIdle: idleDetector.isIdle(),
      };
    },

    isIdle(): boolean {
      return idleDetector.isIdle();
    },

    isRunning(): boolean {
      return running;
    },
  };
}
