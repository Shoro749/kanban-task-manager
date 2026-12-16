
# AGENTS.md

## Project
- Build a Kanban Task Manager using React, TypeScript, Vite.
- Use a clean, modern dark UI.
- Follow the course requirements for the individual project.
- Prioritize correctness, maintainability, accessibility, and a polished user experience.

## Working rules
- Inspect the existing project structure and relevant files before making changes.
- Make changes incrementally. Do not implement the entire project at once.
- Do not rewrite working code or configuration without a clear reason.
- Keep the implementation simple. Avoid unnecessary abstractions, dependencies, and overengineering.
- Reuse existing components and utilities where appropriate.
- Do not add features outside the current task.
- Never remove configuration or project files without justification.

## React and TypeScript
- Use functional React components and hooks.
- Use TypeScript with `strict: true`.
- Never use `any`. Prefer `unknown` when the type is uncertain.
- Define clear types for component props, API responses, and application data.
- Keep components focused and reasonably small.
- Follow React rules of hooks.
- Use stable keys when rendering lists.
- Avoid unnecessary state and duplicated derived data.

## Code quality
- Follow the existing ESLint and Prettier configuration.
- Use meaningful names and consistent formatting.
- Avoid duplicated logic.
- Handle loading, error, empty, and success states where relevant.
- Keep accessibility in mind: semantic HTML, labels, keyboard navigation, and visible focus states.

## Workflow
1. Inspect the relevant files.
2. Briefly explain the planned changes.
3. Implement only the requested task.
4. Run relevant checks (`npm run lint`, `npm run build`, and tests when available).
5. Fix issues introduced by the changes.
6. Summarize what changed, which files were affected, and the checks performed.

## Git and safety
- Do not commit or push unless explicitly asked.
- Do not expose secrets or place credentials in source code.
- Do not delete user work.
- Do not silently change dependencies or configuration.
- If requirements are ambiguous or a decision could affect the architecture, ask before proceeding.

## Communication
- Keep explanations concise and understandable for a CS student.
- Explain important implementation decisions so the code can be defended orally.
- Do not overwhelm the user with long theoretical explanations.
