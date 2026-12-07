# @page-avatar/core

Framework-independent interactive mascot engine with cursor tracking, 9-image/sprite-sheet/layered rendering, expressions, blinking, idle behaviors, and customization.

## Installation

```bash
pnpm add @page-avatar/core
```

## Quick Start

```ts
import { createMascot } from '@page-avatar/core';

const mascot = createMascot({
  target: '#mascot',
  tracking: { enabled: true },
  renderer: { type: 'images', images: {/* 9 directions */} },
});

mascot.start();
mascot.setExpression('happy');
mascot.blink();
```
