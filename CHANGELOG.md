# Changelog

All notable changes to the Page Avatar packages (`@page-avatar/core`, `@page-avatar/react`, `@page-avatar/vue`, `@page-avatar/assets`) will be documented in this file.

## [1.0.0] - 2026-12-12

### Added

- **`@page-avatar/core`**:
  - Framework-independent interactive mascot engine (`createMascot`) supporting both `HTMLElement` and CSS selector targets.
  - 9-direction cursor tracking (`DirectionDetector`, `PointerTracker`) with `full`, `horizontal`, `vertical`, `disabled`, and `region` modes, sensitivity, hysteresis, smoothing intensity, and `onLeave` behaviors (`idle`, `neutral`, `last`).
  - Renderers: `ImageRenderer` (9-image), `SpriteSheetRenderer` (3x3 grid), and optional `LayeredRenderer` (`base`, `eyes`, `eyebrows`, `mouth`, `accessories`), with asset URL sanitization.
  - Expression Engine (`ExpressionManager`): 10 built-in expressions + custom expressions, temporary reactions with auto-restore, and `expression-first` / `direction-first` fallback strategies.
  - Blinking & Animation (`BlinkController`, `AnimationController`, `IdleDetector`): randomized interval auto-blinking, single/double manual blinks, tab-visibility pause, priority/cancellation, and `prefers-reduced-motion` support.
  - Customization & Accessibility (`PositionController`, `SizeController`, `ResponsiveController`, `InteractionController`, `validateMascotConfig`): positioning presets, sizing, breakpoint/pointer capability detection, click/hover/keyboard reactions, and ARIA / decorative mode.
- **`@page-avatar/react`**:
  - `<Mascot />` component (`forwardRef<MascotHandle, MascotProps>`), `useMascot()` hook, Next.js App Router `'use client'` support, React 18/19 & Strict Mode compatibility, and SSR safety.
- **`@page-avatar/vue`**:
  - Vue 3 `<Mascot />` component and `useMascot()` composable with reactive state, typed emits, `expose()` imperative handle, and SSR safety.
- **`@page-avatar/assets`**:
  - Default inline SVG mascot image maps (`DEFAULT_MASCOT_IMAGES`) and 10 built-in expression sets (`DEFAULT_MASCOT_EXPRESSIONS`).
