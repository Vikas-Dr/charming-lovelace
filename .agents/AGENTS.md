# Result Dekho VTU — Project Rules for Antigravity

## Project Context
This is **Result Dekho VTU** — a React 19 + Vite SPA for VTU (Visvesvaraya Technological University) students to check their semester examination results.

## Coding Standards

### JavaScript / JSX
- Use **ES modules** (`import`/`export`), never CommonJS (`require`)
- Use **arrow functions** for component handlers and callbacks
- **No class components** — use functional components with hooks only
- Use **optional chaining** (`?.`) and **nullish coalescing** (`??`) freely
- All async functions must have proper `try/catch` or error boundaries

### React Conventions
- One component per file; filename matches component name
- Props destructured in the function signature
- Avoid prop drilling deeper than 2 levels — use Context or state lifting
- Side effects only in `useEffect`, not during render

### CSS
- Use CSS custom properties (variables) defined in `:root` for all colors/spacing
- Prefer `rem` for font sizes, `px` only for borders/shadows
- All interactive elements must have `:hover` and `:focus-visible` states
- Never use `!important` unless overriding third-party styles

### File Organization
- `src/components/` — Reusable UI components
- `src/pages/` — Route-level page components (use components, no direct API calls)
- `src/services/` — All API/data fetching logic
- `src/hooks/` — Custom React hooks (prefixed with `use`)
- `src/utils/` — Pure utility functions (no React imports)

## Domain Rules

### USN Handling
- Always `.trim().toUpperCase()` user-provided USNs before use
- Validate with regex before making API calls: `/^[0-9]{1,2}[A-Z]{2}[0-9]{2}[A-Z]{2}[0-9]{3}$/`
- Display USNs in monospace font

### Data Fetching
- Never make direct calls to `results.vtu.ac.in` from the frontend (CORS blocked)
- Always use the service layer (`src/services/vtuApi.js`) — never fetch directly from components
- Handle ALL of: loading, error, empty, and success states in every data-dependent component

### Accessibility
- Every form input must have a corresponding `<label>`
- Status indicators (pass/fail) must not rely on color alone — use text too
- Tables must have `<caption>` and proper `scope` attributes on `<th>`

## Commit Conventions
Follow Conventional Commits:
- `feat:` new feature
- `fix:` bug fix
- `docs:` documentation
- `style:` formatting/CSS
- `refactor:` code restructure
- `chore:` maintenance

## Environment Variables
- All client-side env vars MUST be prefixed with `VITE_`
- Never hardcode API URLs — always use `import.meta.env.VITE_*`
- Provide defaults for development in `.env.example`
