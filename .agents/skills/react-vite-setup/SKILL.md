---
name: react-vite-setup
description: |
  Skill for working with the React 19 + Vite setup used in this project. Covers component
  patterns, hooks usage, routing with React Router, project configuration, and build optimization.
  Activate when creating or modifying React components, pages, hooks, or build configuration.
---

# React 19 + Vite — Project Skill

## Tech Versions

| Package | Version |
|---------|---------|
| React | 19.x |
| React DOM | 19.x |
| Vite | 5.x+ |
| React Router | v6 |

## Project Entry Points

- **`index.html`** — HTML shell, mounts `#root`
- **`src/main.jsx`** — ReactDOM.createRoot entry
- **`src/App.jsx`** — Router + layout wrapper
- **`vite.config.js`** — Vite config (aliases, proxy, plugins)

## Component Structure Pattern

```jsx
// src/components/ComponentName.jsx
import { useState } from 'react';
import './ComponentName.css'; // or use global index.css

export default function ComponentName({ prop1, prop2 }) {
  const [state, setState] = useState(null);
  
  return (
    <div className="component-name">
      {/* JSX */}
    </div>
  );
}
```

## Routing (React Router v6)

```jsx
// src/App.jsx
import { BrowserRouter, Routes, Route } from 'react-router-dom';
import HomePage from './pages/HomePage';
import ResultPage from './pages/ResultPage';

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<HomePage />} />
        <Route path="/result/:usn/:semester" element={<ResultPage />} />
      </Routes>
    </BrowserRouter>
  );
}
```

## Hooks Used in This Project

### `useResultData` (custom hook)
```js
// src/hooks/useResultData.js
import { useState, useCallback } from 'react';
import { fetchVTUResult } from '../services/vtuApi';

export function useResultData() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const fetchResult = useCallback(async ({ usn, semester }) => {
    setLoading(true);
    setError(null);
    try {
      const result = await fetchVTUResult({ usn, semester });
      setData(result);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, []);

  return { data, loading, error, fetchResult };
}
```

## Vite Config (with CORS proxy for dev)

```js
// vite.config.js
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
  server: {
    proxy: {
      '/api': {
        target: 'https://your-backend.com',
        changeOrigin: true,
        rewrite: (path) => path.replace(/^\/api/, ''),
      },
    },
  },
});
```

## CSS Conventions

- Global styles: `src/index.css`
- CSS variables for theming: defined in `:root`
- BEM-like class naming for components
- Mobile-first media queries

```css
:root {
  --color-primary: #1e40af;
  --color-accent: #7c3aed;
  --color-bg: #0f172a;
  --color-surface: #1e293b;
  --color-text: #f8fafc;
  --color-muted: #94a3b8;
  --radius: 12px;
  --shadow: 0 4px 24px rgba(0,0,0,0.3);
}
```

## Build Commands

```bash
npm run dev        # Start dev server at localhost:5173
npm run build      # Production build to dist/
npm run preview    # Preview production build locally
npm run lint       # ESLint check
```

## Important React 19 Notes

- `use()` hook is available for promise/context reading
- `useActionState` available for form actions
- Strict Mode double-renders in development — expected behavior
- React Compiler may be enabled — avoid manual `useMemo`/`useCallback` if compiler handles it
