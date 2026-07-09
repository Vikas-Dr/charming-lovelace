---
name: result-ui-components
description: |
  Skill for building and styling the UI components of the Result Dekho VTU portal.
  Covers design system, component catalogue, accessibility, and visual patterns.
  Activate when creating or modifying any UI component, styling, or layout.
---

# Result Dekho VTU — UI Components Skill

## Design System

### Color Palette
```css
:root {
  /* Brand */
  --color-primary: #3b82f6;      /* Blue 500 */
  --color-primary-dark: #1d4ed8; /* Blue 700 */
  --color-accent: #8b5cf6;       /* Violet 500 */

  /* Backgrounds */
  --color-bg: #0f172a;           /* Slate 900 */
  --color-surface: #1e293b;      /* Slate 800 */
  --color-surface-raised: #334155; /* Slate 700 */
  --color-border: #475569;       /* Slate 600 */

  /* Text */
  --color-text: #f8fafc;         /* Slate 50 */
  --color-muted: #94a3b8;        /* Slate 400 */
  --color-subtle: #64748b;       /* Slate 500 */

  /* Status */
  --color-pass: #22c55e;         /* Green 500 */
  --color-fail: #ef4444;         /* Red 500 */
  --color-absent: #f59e0b;       /* Amber 500 */
  --color-withheld: #a855f7;     /* Purple 500 */

  /* Layout */
  --radius-sm: 6px;
  --radius: 12px;
  --radius-lg: 20px;
  --shadow: 0 4px 24px rgba(0,0,0,0.4);
  --transition: 0.2s ease;
}
```

### Typography
- Font: `'Inter', system-ui, sans-serif` (from Google Fonts)
- Headings: weight 700, tracking -0.02em
- Body: weight 400, line-height 1.6
- Code/USN: `'JetBrains Mono', monospace`

## Component Catalogue

### 1. `<SearchBar />` — USN + Semester Input
```jsx
// src/components/SearchBar.jsx
// Props: onSearch({ usn, semester })
// Features:
//   - USN input with auto-uppercase & format hint
//   - Semester dropdown (1–8)
//   - Inline validation
//   - Loading state on submit button
```

### 2. `<ResultCard />` — Student Info Header
```jsx
// src/components/ResultCard.jsx
// Props: studentName, usn, semester, sgpa, cgpa, resultStatus
// Features:
//   - Gradient header with student name
//   - USN displayed in monospace
//   - SGPA with color coding (green ≥ 7, yellow ≥ 5, red < 5)
//   - Overall PASS/FAIL badge
```

### 3. `<MarksTable />` — Subject-wise Marks
```jsx
// src/components/MarksTable.jsx
// Props: subjects[]
// Features:
//   - Responsive table (horizontal scroll on mobile)
//   - Status color: green=Pass, red=Fail, amber=Absent
//   - Grade column with color coding
//   - Sticky header on scroll
```

### 4. `<SGPABadge />` — SGPA Display
```jsx
// src/components/SGPABadge.jsx
// Props: sgpa (string), cgpa (string|null)
// Color coding:
//   - ≥ 9.0: Gold / Distinction
//   - ≥ 7.5: Green / First Class
//   - ≥ 6.0: Blue / Second Class
//   - < 6.0: Red / Below average
```

### 5. `<LoadingSpinner />` — Loading State
```jsx
// src/components/LoadingSpinner.jsx
// Animated spinner with "Fetching results..." text
// Centered, full-section overlay
```

### 6. `<ErrorMessage />` — Error Display
```jsx
// src/components/ErrorMessage.jsx
// Props: message, onRetry
// Friendly error UI with retry button
```

### 7. `<Header />` — App Header/Nav
```jsx
// src/components/Header.jsx
// Logo + "Result Dekho VTU" title
// Glassmorphism style (backdrop-filter: blur)
```

### 8. `<Footer />` — Page Footer
```jsx
// src/components/Footer.jsx
// University info, disclaimer, links
// "Data sourced from VTU official portal"
```

## Layout Patterns

### Home Page Layout
```
┌─────────────────────────────────────┐
│            <Header />               │
├─────────────────────────────────────┤
│                                     │
│    Hero Section (title + tagline)   │
│                                     │
│         <SearchBar />               │
│                                     │
│    Quick info cards (3 cols)        │
│                                     │
├─────────────────────────────────────┤
│            <Footer />               │
└─────────────────────────────────────┘
```

### Result Page Layout
```
┌─────────────────────────────────────┐
│            <Header />               │
├─────────────────────────────────────┤
│         <ResultCard />              │
│    (student info + SGPA badge)      │
├─────────────────────────────────────┤
│         <MarksTable />              │
│    (subjects + marks)               │
├─────────────────────────────────────┤
│  [Download PDF] [Check Another]     │
├─────────────────────────────────────┤
│            <Footer />               │
└─────────────────────────────────────┘
```

## Accessibility Requirements

- All inputs must have `<label>` elements
- Status badges must use `role="status"` and `aria-label`
- Tables must have `<caption>` and `scope` on headers
- Error messages linked via `aria-describedby`
- Minimum color contrast ratio: 4.5:1 (WCAG AA)
- Focus styles: visible ring (`:focus-visible`)

## Animation Guidelines

- Page transitions: fade-in (200ms ease)
- Result card appearance: slide-up (300ms ease-out)
- Table rows: staggered fade-in (50ms delay per row)
- Loading spinner: smooth rotation
- Avoid `animation-duration < 100ms` (too fast)
- Respect `prefers-reduced-motion`

```css
@media (prefers-reduced-motion: reduce) {
  * { animation-duration: 0.01ms !important; }
}
```

## Responsive Breakpoints

| Breakpoint | Min Width | Layout |
|---|---|---|
| Mobile | 0px | 1 column, stacked |
| Tablet | 640px | 2 column grid |
| Desktop | 1024px | 3 column info cards |
| Wide | 1280px | Max width container |

```css
.container {
  width: 100%;
  max-width: 1280px;
  margin: 0 auto;
  padding: 0 1rem;
}
@media (min-width: 640px)  { .container { padding: 0 2rem; } }
@media (min-width: 1024px) { .container { padding: 0 3rem; } }
```
