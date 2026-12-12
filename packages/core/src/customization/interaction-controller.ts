import type {
  AccessibilityConfig,
  InteractionConfig,
  InteractionReaction,
  MascotExpression,
  SetExpressionOptions,
} from '../types/index.js';

export interface InteractionControllerOptions {
  target: HTMLElement;
  interaction?: InteractionConfig;
  accessibility?: AccessibilityConfig;
  onReaction: (expression: MascotExpression, options?: SetExpressionOptions) => void;
}

function normalizeReaction(reaction: InteractionReaction): {
  expression: MascotExpression;
  duration?: number;
} {
  return typeof reaction === 'string' ? { expression: reaction } : reaction;
}

/** Manages container-scoped click, hover, keyboard interactions, and ARIA accessibility. */
export class InteractionController {
  private readonly target: HTMLElement;
  private interaction: InteractionConfig;
  private accessibility: AccessibilityConfig;
  private readonly onReaction: (
    expression: MascotExpression,
    options?: SetExpressionOptions,
  ) => void;
  private attached = false;

  private readonly handleClick = (event: MouseEvent): void => {
    if (this.interaction.enabled === false || !this.interaction.clickable) return;
    if (this.interaction.clickReaction) {
      const { expression, duration } = normalizeReaction(this.interaction.clickReaction);
      this.onReaction(expression, duration ? { duration } : undefined);
    }
    this.interaction.onClick?.(event);
  };

  private readonly handleKeyDown = (event: KeyboardEvent): void => {
    if (this.interaction.enabled === false || !this.interaction.clickable) return;
    if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault();
      if (this.interaction.clickReaction) {
        const { expression, duration } = normalizeReaction(this.interaction.clickReaction);
        this.onReaction(expression, duration ? { duration } : undefined);
      }
      this.interaction.onClick?.(event);
    }
  };

  private readonly handlePointerEnter = (): void => {
    if (this.interaction.enabled === false) return;
    if (this.interaction.hoverReaction) {
      const { expression, duration } = normalizeReaction(this.interaction.hoverReaction);
      this.onReaction(expression, duration ? { duration } : undefined);
    }
    this.interaction.onHoverStart?.();
  };

  private readonly handlePointerLeave = (): void => {
    if (this.interaction.enabled === false) return;
    this.interaction.onHoverEnd?.();
  };

  constructor(options: InteractionControllerOptions) {
    this.target = options.target;
    this.interaction = options.interaction ?? {};
    this.accessibility = options.accessibility ?? {};
    this.onReaction = options.onReaction;

    this.applyAccessibilityAndCursor();
    this.attachListeners();
  }

  update(interaction?: InteractionConfig, accessibility?: AccessibilityConfig): void {
    if (interaction !== undefined) {
      this.interaction = interaction;
    }
    if (accessibility !== undefined) {
      this.accessibility = accessibility;
    }
    this.detachListeners();
    this.applyAccessibilityAndCursor();
    this.attachListeners();
  }

  destroy(): void {
    this.detachListeners();
    this.target.style.cursor = '';
    this.target.removeAttribute('role');
    this.target.removeAttribute('aria-label');
    this.target.removeAttribute('aria-hidden');
    this.target.removeAttribute('tabindex');
  }

  private applyAccessibilityAndCursor(): void {
    const isDecorative = this.accessibility.decorative === true;
    const isInteractive =
      !isDecorative && this.interaction.enabled !== false && this.interaction.clickable === true;

    if (isDecorative) {
      this.target.setAttribute('aria-hidden', 'true');
      this.target.removeAttribute('role');
      this.target.removeAttribute('aria-label');
      this.target.removeAttribute('tabindex');
    } else if (isInteractive) {
      this.target.removeAttribute('aria-hidden');
      this.target.setAttribute('role', 'button');
      this.target.setAttribute('aria-label', this.accessibility.ariaLabel ?? 'Interactive mascot');
      if (this.accessibility.focusable !== false) {
        this.target.tabIndex = this.accessibility.tabIndex ?? 0;
      } else {
        this.target.removeAttribute('tabindex');
      }
    } else {
      this.target.removeAttribute('aria-hidden');
      this.target.setAttribute('role', 'img');
      this.target.setAttribute('aria-label', this.accessibility.ariaLabel ?? 'Interactive mascot');
      if (this.accessibility.focusable) {
        this.target.tabIndex = this.accessibility.tabIndex ?? 0;
      } else {
        this.target.removeAttribute('tabindex');
      }
    }

    if (this.interaction.cursor) {
      this.target.style.cursor = this.interaction.cursor;
    } else if (isInteractive) {
      this.target.style.cursor = 'pointer';
    } else {
      this.target.style.cursor = '';
    }
  }

  private attachListeners(): void {
    if (this.attached || this.interaction.enabled === false) return;
    const needsListeners = Boolean(
      this.interaction.clickable ||
      this.interaction.hoverReaction ||
      this.interaction.onClick ||
      this.interaction.onHoverStart ||
      this.interaction.onHoverEnd,
    );
    if (!needsListeners) return;

    this.target.addEventListener('click', this.handleClick);
    this.target.addEventListener('keydown', this.handleKeyDown);
    this.target.addEventListener('pointerenter', this.handlePointerEnter);
    this.target.addEventListener('pointerleave', this.handlePointerLeave);
    this.attached = true;
  }

  private detachListeners(): void {
    if (!this.attached) return;
    this.target.removeEventListener('click', this.handleClick);
    this.target.removeEventListener('keydown', this.handleKeyDown);
    this.target.removeEventListener('pointerenter', this.handlePointerEnter);
    this.target.removeEventListener('pointerleave', this.handlePointerLeave);
    this.attached = false;
  }
}
