# Kanban Task Manager

A responsive Kanban task manager built with React and TypeScript. It loads todos and assignees from DummyJSON, supports board/list layouts, search and priority filtering, and task create/edit/delete workflows. DummyJSON simulates writes rather than persisting them, so changes are reflected in the current page session and reset after a reload.

## Features

- Overview, dynamic board, and not-found routes.
- Kanban columns and compact list layout.
- Search tasks by title and filter by priority.
- Create, edit, delete, and change task status.
- Assignee selection backed by DummyJSON Users.
- Loading, error, empty, and mutation feedback states.
- Keyboard-operable task dialog with focus management.
- Responsive dark interface.

## Technologies

- React 19, TypeScript 6 (`strict: true`), Vite 8.
- React Router 8 for client-side routing.
- TanStack Query 5 for server state, mutations, and query invalidation.
- React Context + `useReducer` for board filters.
- Zustand 5 for the shared board/list display preference.
- React Hook Form, Zod 4, and `@hookform/resolvers` for task forms.
- Vitest 4, React Testing Library, `user-event`, jest-dom, jsdom, and jest-axe.
- DummyJSON Todos and Users APIs.

## Getting Started

Requirements: Node.js 24 or newer (the project has been verified with Node 25.8.1) and npm.

```bash
npm install
npm run dev
```

Vite prints the local URL after startup. The application requires an internet connection in normal development because it reads DummyJSON. Automated tests mock those API modules and do not require a network connection.

## NPM Scripts

| Script                 | Purpose                                                      |
| ---------------------- | ------------------------------------------------------------ |
| `npm run dev`          | Start the Vite development server.                           |
| `npm test`             | Run the Vitest suite once.                                   |
| `npm run test:watch`   | Run Vitest in watch mode.                                    |
| `npm run lint`         | Run ESLint.                                                  |
| `npm run format:check` | Check Prettier formatting.                                   |
| `npm run format`       | Format project files.                                        |
| `npm run build`        | Run TypeScript project checks and create a production build. |
| `npm run preview`      | Preview the production build locally.                        |

## Component and Source Layout

```text
src/
  api/                 Typed DummyJSON clients and API unit tests
  app/                 Router, shared layout, and QueryClient
  components/          BoardToolbar, BoardView, TaskColumn, TaskCard, TaskForm
  context/             Board filter context and reducer
  data/                Board metadata and task column definitions
  hooks/               useBoardFilters custom hook
  pages/               Overview, board container, and not-found pages
  schemas/              Zod task form schema
  stores/              Zustand board view store
  test/                Vitest setup and board integration tests
  types/                Board, task, and user domain types
```

The main UI hierarchy for a board route is:

```text
App
└── QueryClientProvider
    └── BoardFiltersProvider
        └── RouterProvider
            └── AppLayout
                └── BoardPage (route + data container)
                    └── BoardWorkspace (queries, mutations, derived data)
                        └── BoardView (presentational composition)
                            ├── BoardToolbar
                            ├── BoardTaskDisplay
                            │   ├── TaskColumn (board mode)
                            │   │   └── TaskCard
                            │   └── TaskCard rows (list mode)
                            └── TaskForm (when opened)
```

## State and Data Flow

```mermaid
flowchart TD
  TodosAPI[DummyJSON Todos] --> Query[TanStack Query cache]
  UsersAPI[DummyJSON Users] --> Query
  Query --> Container[BoardWorkspace container]
  FiltersUI[BoardToolbar search and priority] --> FilterReducer[Context plus useReducer]
  FilterReducer --> Container
  ViewControls[BoardToolbar Board or List] --> Zustand[Zustand view store]
  Zustand --> TaskDisplay[BoardTaskDisplay sibling]
  Container --> BoardView[BoardView presentational]
  BoardView --> TaskDisplay
  BoardView --> Form[React Hook Form plus Zod]
  Form --> Mutations[Create, update, delete mutations]
  Mutations --> TodosAPI
  Mutations --> Invalidate[Invalidate todos query]
  Invalidate --> Query
```

### Server State: TanStack Query

`BoardWorkspace` in `src/pages/BoardPage.tsx` owns the Todos and Users queries, task mutations, query invalidation, loading/error derivation, and API-independent task projection. `src/api/tasks.ts` and `src/api/users.ts` contain typed endpoint functions; response data is checked from `unknown` before it enters the UI. Query functions pass TanStack Query's `AbortSignal` through `requestJson` to `fetch`.

Successful create, edit, status-change, and delete mutations invalidate the `todos` query. The API layer keeps session overrides for DummyJSON's simulated writes so an invalidation/refetch does not discard the just-completed change. A reload starts with DummyJSON's original data again.

### Context, Reducer, and Custom Hook

Search text and priority are stored in `BoardFiltersProvider` with `useReducer`. Reducer actions describe the state transitions (`search-changed`, `priority-changed`, and `filters-cleared`). `BoardToolbar` dispatches through the `useBoardFilters` custom hook; `BoardWorkspace` consumes the same context and applies those filters before passing tasks to `BoardView`. Keeping the hook as the access boundary prevents components from depending on reducer details and provides a clear error if used outside its provider.

The filters remain in Context + reducer to satisfy the previous level's requirement and keep that state model explicit. Zustand is not used for filters.

### Zustand: Shared UI Preference

`src/stores/boardViewStore.ts` stores only the `board`/`list` display mode. `BoardToolbar` subscribes to the mode and setter with selectors, while the sibling `BoardTaskDisplay` subscribes only to the mode. They can coordinate without lifting a preference through API containers or passing it through unrelated components. Local `useState` would require putting the state in a common parent and threading props to both branches; Zustand gives this small cross-branch UI state a direct owner while leaving server state in TanStack Query and filters in Context.

### Container / Presentational Pattern

`BoardPage` resolves the route, and `BoardWorkspace` is the data container: it runs queries and mutations, applies filters, and passes ready-to-render data, state flags, and callbacks to `BoardView`. `BoardView`, `TaskColumn`, and `TaskCard` focus on presentation and user events; they do not call the API or access the TanStack Query cache. `BoardToolbar` uses only the explicitly shared filter and view stores, and `TaskForm` owns form interaction/validation. This keeps network and business logic out of layout rendering and makes the presentation testable with supplied props.

### Forms: React Hook Form and Zod

`src/schemas/taskFormSchema.ts` is the form contract. It trims and requires a task title, limits it to 100 characters, limits optional description text to 300 characters, and validates priority, status, and assignee id. `TaskForm` uses `useForm` with `zodResolver`; inline field errors are linked using `aria-invalid` and `aria-describedby`. API mutation failures remain visible in the dialog while the submit button reflects its pending state.

## Tests

Run all tests with:

```bash
npm test
```

The suite currently has 15 tests across 3 files. It covers task creation, Zod validation and accessible errors, editing, deletion, status changes, search, priority filtering, Board/List switching, loading/error/empty states, mutation invalidation, API endpoint/payload behavior, AbortSignal propagation, keyboard dialog behavior, axe checks, and a React Profiler scenario. API modules are mocked in component tests; API unit tests stub `fetch` with local `Response` objects. No test calls DummyJSON or depends on external network access.

The axe checks currently report zero violations for the loaded board interface and the open create dialog in jsdom. This result is limited to the tested states and axe rules; it is not a claim of complete WCAG conformance. Keyboard coverage verifies tab order through the New task trigger, focus visibility, dialog tab wrapping, Escape close, and focus return. Manual browser/screen-reader checks are still useful before release.

## React Profiler Measurement

A React `<Profiler>` wraps the same reproducible test scenario before and after the targeted optimization: load 30 task cards, type `Profiler` into the title search, and aggregate `actualDuration` for the eight update commits. The measurement is recorded by `src/test/board.test.tsx` and emitted as `PROFILER_SEARCH_30_TASKS` when run with `npm test -- --reporter=verbose --silent=false`.

| Measurement            |     Before |     After |
| ---------------------- | ---------: | --------: |
| Update commits         |          8 |         8 |
| Total `actualDuration` | 118.895 ms | 27.641 ms |
| Mean per update commit |  14.862 ms |  3.455 ms |

The baseline came from the implementation before optimization. Profiling showed the container rebuilt every task object and event handler on each search keystroke, causing unchanged cards to render again. The targeted change memoizes the assignee/task projections and filtered list, stabilizes mutation callbacks, and wraps `TaskCard` in `React.memo`; unchanged visible cards can then skip rendering. The final measured run reduced total actual duration by 76.8% versus the recorded baseline. These figures are React Profiler measurements from Vitest/jsdom with the same mock data and interaction, not browser frame times, production telemetry, or a guarantee for other hardware. Rerun the command above to obtain a fresh measurement on the current machine.

## Deployment

The project is prepared for Vercel. `vercel.json` rewrites SPA requests to `/`, allowing direct navigation to routes such as `/boards/product-launch`; Vite's production output is `dist/`. `npm run build` verifies the production build locally. No deployment has been performed, so no deployment URL is available.

## Course Levels

- **Level E:** responsive Kanban UI with task columns, cards, and task workflows.
- **Level D:** modular application structure and React Router routes for overview, boards, and not-found pages.
- **Level C:** DummyJSON REST clients, TanStack Query, Context + reducer filters, and React Hook Form/Zod validation.
- **Level B:** Zustand board/list preference and Container/Presentational separation.
- **Level A:** automated behavior/API/accessibility tests, measured React Profiler optimization, deployment preparation, and project documentation.

## AI Assistance

AI assistance was used to help implement and review code, tests, documentation, and configuration. The project owner remains responsible for reviewing the generated changes, understanding the architecture, and validating deployment and accessibility in the target environment.
