# Page Avatar

A lightweight, framework-independent mascot library ecosystem and Next.js documentation/playground monorepo.

## Repository Architecture

```text
page-avatar/
├── apps/
│   └── website/         # Next.js (App Router) documentation & playground site
├── packages/
│   ├── core/            # @page-avatar/core — framework-independent TypeScript library
│   ├── react/           # @page-avatar/react — React 18/19 adapter
│   ├── vue/             # @page-avatar/vue — Vue 3 adapter
│   └── assets/          # @page-avatar/assets — default mascot assets
├── examples/
│   ├── vanilla/         # Vanilla JS/TS example
│   ├── react/           # React example
│   └── vue/             # Vue 3 example
└── .github/workflows/   # GitHub Actions CI
```

## Technology Stack

- **Package Manager & Workspaces:** pnpm
- **Language:** TypeScript (strict mode)
- **Website:** Next.js (App Router) + Tailwind CSS
- **Library Bundler:** tsup (ESM + `.d.ts` + source maps)
- **Linting & Formatting:** ESLint (flat config) + Prettier
- **Git Hooks:** Husky + lint-staged
- **Testing:** Vitest
- **CI:** GitHub Actions

## Contributor Setup

### Prerequisites

- Node.js `>= 20.0.0`
- pnpm `>= 9.0.0` (managed via `corepack enable`)

### Installation

```bash
git clone https://github.com/Sumit134coder/page-avatar.git
cd page-avatar
pnpm install
```

## Workspace Commands

Run all commands from the repository root:

| Command              | Description                                        |
| -------------------- | -------------------------------------------------- |
| `pnpm dev`           | Start the Next.js website development server       |
| `pnpm build`         | Build all library packages and the Next.js website |
| `pnpm lint`          | Run ESLint across the monorepo                     |
| `pnpm typecheck`     | Run TypeScript type-checking across all workspaces |
| `pnpm test`          | Run Vitest unit & integration tests                |
| `pnpm test:coverage` | Run Vitest with V8 code coverage report            |
| `pnpm size`          | Report minified and gzipped package bundle sizes   |
| `pnpm format`        | Format all files with Prettier                     |
| `pnpm format:check`  | Verify formatting without modifying files          |
| `pnpm clean`         | Remove build artifacts across workspaces           |

## Packages

- **`@page-avatar/core`**: Framework-independent TypeScript core library (zero runtime dependencies).
- **`@page-avatar/react`**: React integration package (`react >= 18` peer dependency).
- **`@page-avatar/vue`**: Vue 3 integration package (`vue ^3.4.0` peer dependency).
- **`@page-avatar/assets`**: Default mascot assets and manifest package.
