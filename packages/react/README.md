# @page-avatar/react

React 18/19 component (`<Mascot />`), hook (`useMascot`), and imperative ref (`MascotHandle`) wrapper for `@page-avatar/core`.

## Installation

```bash
pnpm add @page-avatar/react @page-avatar/core
```

## Quick Start

```tsx
import { Mascot } from '@page-avatar/react';

export function App() {
  return <Mascot expression="happy" width={140} config={{ tracking: { enabled: true } }} />;
}
```
