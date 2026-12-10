# yFiles Vue Integration

This npm workspace contains the `@yfiles/vue-integration` reusable Vue integration for yFiles and its Vite demonstration app, `@yfiles/vue-integration-examples`.

## Detailed Guidelines

### Package Boundaries & Workflow

#### `core/` (`@yfiles/vue-integration`)

- The public entry point is `core/index.ts`.
- Implement reusable integration changes in `core/` and add or update colocated tests when behavior is observable.
- Update `examples/` only when needed to demonstrate or adapt to a changed public API.

#### `examples/` (`@yfiles/vue-integration-examples`)

- Individual demos live in `examples/src/`; reusable demo UI lives alongside the example components.
- For example tasks, make changes only in `examples/` and example-specific assets. Use the library through `@yfiles/vue-integration`.
- Core tests do not need to run for example-only changes.

### TypeScript & Vue Conventions

- The project uses strict TypeScript and Vue 3 `<script setup lang="ts">` components.
- Give functions explicit return types and use type-only imports where appropriate.
- Follow the existing Vue component and lifecycle patterns when mounting content into yFiles visuals and overlays.
- Format changed files with `npx oxfmt`.

### Testing & Documentation

- Core browser tests run with `npm run test:run`; `npm run typecheck:test` checks browser tests and standalone public API types.
- Place internal tests for the public core APIs under `core/` tests.
- Document public component and composable APIs when their behavior or lifecycle is not self-evident.
- Update the relevant example description when adding an example or changing what it demonstrates.
