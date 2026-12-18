# React + TypeScript + Vite

This template provides a minimal setup to get React working in Vite with HMR and some ESLint rules.

Currently, two official plugins are available:

- [@vitejs/plugin-react](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react) uses [Oxc](https://oxc.rs)
- [@vitejs/plugin-react-swc](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react-swc) uses [SWC](https://swc.rs/)

## React Compiler

The React Compiler is not enabled on this template because of its impact on dev & build performances. To add it, see [this documentation](https://react.dev/learn/react-compiler/installation).

## Expanding the ESLint configuration

If you are developing a production application, we recommend updating the configuration to enable type-aware lint rules:

````js
export default defineConfig([
  # Kanban Task Manager

  A Kanban task manager built with React, TypeScript, Vite, React Router, TanStack Query, and DummyJSON.

  ## Getting Started

  ```bash
  npm install
  npm run dev
````

Available checks:

```bash
npm run lint
npm run format:check
npm run build
```

## State and Component Architecture

### Zustand: board view mode

`src/stores/boardViewStore.ts` stores the shared `board` or `list` view mode. `BoardToolbar` selects the mode and its setter; its sibling `BoardTaskDisplay` independently selects the current mode to render either Kanban columns or a compact task list. Both subscribe with selectors, so unrelated store changes do not cause them to subscribe to the entire store.

This small shared UI preference belongs in Zustand because the toolbar controls the mode while a separate view component renders it. A local `useState` would require lifting state to their common parent and passing it through props; the store keeps that sibling-to-sibling coordination direct without coupling either component to API state.

### Context and reducer: task filters

Search text and priority filtering remain in `BoardFiltersProvider`, implemented with React Context and `useReducer`. `BoardToolbar` dispatches filter changes, and the board container consumes the resulting filters before passing visible tasks to the view. This is intentionally separate from Zustand to preserve the previous level's Context/reducer requirement and keep the two state concerns explicit: filters use reducer actions, while Zustand stores the display mode.

### Container and Presentational components

`BoardPage` resolves the board route, and its `BoardWorkspace` container owns TanStack Query reads, mutations, cache invalidation, filter application, and form state. It passes the resulting data, loading/error states, and event handlers into `BoardView`.

`BoardView` renders the board and chooses the layout; `BoardToolbar`, `TaskColumn`, `TaskCard`, and `TaskForm` render controls and content from props or the shared UI stores. These components do not run API queries or manage the TanStack Query cache. The separation keeps network/business changes out of rendering code and lets the view be checked independently from data fetching.

## API Notes

Todos and users are loaded from DummyJSON. Its write endpoints simulate create, update, and delete operations but do not persist them after a page reload, so task mutations are reflected only in the current session.
reactX.configs['recommended-typescript'],
