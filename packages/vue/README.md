# @page-avatar/vue

Vue 3 component (`<Mascot />`) and composable (`useMascot`) wrapper for `@page-avatar/core`.

## Installation

```bash
pnpm add @page-avatar/vue @page-avatar/core
```

## Quick Start

```vue
<script setup lang="ts">
import { Mascot } from '@page-avatar/vue';
</script>

<template>
  <Mascot expression="happy" :width="140" :config="{ tracking: { enabled: true } }" />
</template>
```
