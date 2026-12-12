'use client';

import { forwardRef, useEffect, useImperativeHandle, useRef } from 'react';
import type { MascotHandle, MascotProps } from './types.js';
import { useMascot } from './use-mascot.js';

/** Declarative React component wrapping the @page-avatar/core mascot engine. */
export const Mascot = forwardRef<MascotHandle, MascotProps>(function Mascot(
  {
    config,
    expression,
    direction,
    position,
    size,
    responsive,
    interaction,
    accessibility,
    width = 140,
    height = 140,
    className,
    style,
    autoStart = true,
    onReady,
    onDirectionChange,
    onExpressionChange,
    onBlinkStart,
    onBlinkEnd,
    onIdleStart,
    onIdleEnd,
    onReaction,
    onAnimationStart,
    onAnimationEnd,
    onError,
  },
  forwardedRef,
) {
  const {
    ref,
    instance,
    state,
    start,
    stop,
    setExpression,
    clearTemporaryExpression,
    setDirection,
    setPosition,
    setSize,
    setTracking,
    blink,
    cancelAnimation,
    updateConfig,
  } = useMascot({
    ...config,
    position: position ?? config?.position,
    size: size ?? config?.size ?? { width, height },
    responsive: responsive ?? config?.responsive,
    interaction: interaction ?? config?.interaction,
    accessibility: accessibility ?? config?.accessibility,
    autoStart,
  });

  const callbacksRef = useRef({
    onReady,
    onDirectionChange,
    onExpressionChange,
    onBlinkStart,
    onBlinkEnd,
    onIdleStart,
    onIdleEnd,
    onReaction,
    onAnimationStart,
    onAnimationEnd,
    onError,
  });
  callbacksRef.current = {
    onReady,
    onDirectionChange,
    onExpressionChange,
    onBlinkStart,
    onBlinkEnd,
    onIdleStart,
    onIdleEnd,
    onReaction,
    onAnimationStart,
    onAnimationEnd,
    onError,
  };

  useEffect(() => {
    if (!instance) return;
    const unsubs = [
      instance.on('ready', (...args) => callbacksRef.current.onReady?.(...args)),
      instance.on('directionChange', (...args) =>
        callbacksRef.current.onDirectionChange?.(...args),
      ),
      instance.on('expressionChange', (...args) =>
        callbacksRef.current.onExpressionChange?.(...args),
      ),
      instance.on('blinkStart', (...args) => callbacksRef.current.onBlinkStart?.(...args)),
      instance.on('blinkEnd', (...args) => callbacksRef.current.onBlinkEnd?.(...args)),
      instance.on('idleStart', (...args) => callbacksRef.current.onIdleStart?.(...args)),
      instance.on('idleEnd', (...args) => callbacksRef.current.onIdleEnd?.(...args)),
      instance.on('reaction', (...args) => callbacksRef.current.onReaction?.(...args)),
      instance.on('animationStart', (...args) => callbacksRef.current.onAnimationStart?.(...args)),
      instance.on('animationEnd', (...args) => callbacksRef.current.onAnimationEnd?.(...args)),
      instance.on('error', (...args) => callbacksRef.current.onError?.(...args)),
    ];
    return () => {
      for (const unsub of unsubs) {
        unsub();
      }
    };
  }, [instance]);

  useEffect(() => {
    if (expression !== undefined) {
      setExpression(expression);
    }
  }, [expression, setExpression, instance]);

  useEffect(() => {
    if (direction !== undefined) {
      setDirection(direction);
    }
  }, [direction, setDirection, instance]);

  useImperativeHandle(
    forwardedRef,
    () => ({
      start,
      stop,
      setExpression,
      clearTemporaryExpression,
      setDirection,
      setPosition,
      setSize,
      setTracking,
      blink,
      cancelAnimation,
      updateConfig,
      getState: () => instance?.getState() ?? state,
      getInstance: () => instance,
    }),
    [
      start,
      stop,
      setExpression,
      clearTemporaryExpression,
      setDirection,
      setPosition,
      setSize,
      setTracking,
      blink,
      cancelAnimation,
      updateConfig,
      instance,
      state,
    ],
  );

  return (
    <div
      ref={ref}
      className={className}
      style={{
        width,
        height,
        display: 'inline-block',
        ...style,
      }}
    />
  );
});
