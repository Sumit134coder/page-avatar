'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import {
  createMascot,
  type BlinkOptions,
  type MascotDirection,
  type MascotExpression,
  type MascotInstance,
  type MascotState,
  type MascotUpdateConfig,
  type PositionConfig,
  type PositionPreset,
  type SetExpressionOptions,
  type SizeConfig,
  type TrackingConfig,
} from '@page-avatar/core';
import { getFallbackRendererConfig } from './default-renderer.js';
import { INITIAL_ANIMATION_STATE, type UseMascotOptions, type UseMascotReturn } from './types.js';

/** React hook for managing an interactive @page-avatar/core mascot instance. */
export function useMascot(options: UseMascotOptions = {}): UseMascotReturn {
  const ref = useRef<HTMLDivElement | null>(null);
  const instanceRef = useRef<MascotInstance | null>(null);
  const [instance, setInstance] = useState<MascotInstance | null>(null);
  const initialOptionsRef = useRef(options);

  const [state, setState] = useState<MascotState>(() => ({
    direction: options.initialDirection ?? 'center',
    expression: options.expressions?.default ?? 'neutral',
    animation: { ...INITIAL_ANIMATION_STATE },
    isBlinking: false,
    isIdle: false,
  }));

  useEffect(() => {
    const target = ref.current;
    if (!target) return;

    const initial = initialOptionsRef.current;
    const mascot = createMascot({
      ...initial,
      target,
      renderer: initial.renderer ?? getFallbackRendererConfig(),
    });

    instanceRef.current = mascot;
    setInstance(mascot);

    const syncState = () => {
      setState(mascot.getState());
    };

    const unsubscribers = [
      mascot.on('directionChange', syncState),
      mascot.on('expressionChange', syncState),
      mascot.on('blinkStart', syncState),
      mascot.on('blinkEnd', syncState),
      mascot.on('idleStart', syncState),
      mascot.on('idleEnd', syncState),
      mascot.on('animationStart', syncState),
      mascot.on('animationEnd', syncState),
    ];

    if (initial.autoStart ?? true) {
      mascot.start();
    }
    syncState();

    return () => {
      for (const unsub of unsubscribers) {
        unsub();
      }
      mascot.destroy();
      instanceRef.current = null;
      setInstance(null);
    };
  }, []);

  const hasMountedConfigUpdate = useRef(false);
  useEffect(() => {
    if (!hasMountedConfigUpdate.current) {
      hasMountedConfigUpdate.current = true;
      return;
    }
    const mascot = instanceRef.current;
    if (!mascot) return;
    mascot.updateConfig({
      position: options.position,
      size: options.size,
      tracking: options.tracking,
      renderer: options.renderer,
      idle: options.idle,
      expressions: options.expressions,
      blink: options.blink,
      animation: options.animation,
      responsive: options.responsive,
      interaction: options.interaction,
      accessibility: options.accessibility,
    });
  }, [
    options.position,
    options.size,
    options.tracking,
    options.renderer,
    options.idle,
    options.expressions,
    options.blink,
    options.animation,
    options.responsive,
    options.interaction,
    options.accessibility,
  ]);

  const start = useCallback(() => {
    instanceRef.current?.start();
  }, []);

  const stop = useCallback(() => {
    instanceRef.current?.stop();
  }, []);

  const setExpression = useCallback(
    (expression: MascotExpression, exprOptions?: SetExpressionOptions) => {
      instanceRef.current?.setExpression(expression, exprOptions);
    },
    [],
  );

  const clearTemporaryExpression = useCallback(() => {
    instanceRef.current?.clearTemporaryExpression();
  }, []);

  const setDirection = useCallback((direction: MascotDirection) => {
    instanceRef.current?.setDirection(direction);
  }, []);

  const setPosition = useCallback((position: PositionPreset | PositionConfig) => {
    instanceRef.current?.setPosition(position);
  }, []);

  const setSize = useCallback((size: SizeConfig) => {
    instanceRef.current?.setSize(size);
  }, []);

  const setTracking = useCallback((tracking: Partial<TrackingConfig>) => {
    instanceRef.current?.setTracking(tracking);
  }, []);

  const blink = useCallback((blinkOptions?: BlinkOptions) => {
    instanceRef.current?.blink(blinkOptions);
  }, []);

  const cancelAnimation = useCallback(() => {
    instanceRef.current?.cancelAnimation();
  }, []);

  const updateConfig = useCallback((config: MascotUpdateConfig) => {
    instanceRef.current?.updateConfig(config);
  }, []);

  return {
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
  };
}
