---
name: vtu-result-portal
description: |
  Core skill for the Result Dekho VTU project. Provides context about the overall architecture,
  goals, and patterns of the VTU student result portal. Activate when making high-level decisions
  about the project structure, adding new features, or understanding how the app fits together.
---

# VTU Result Dekho — Project Overview Skill

## Project Purpose

Result Dekho VTU is a React + Vite single-page application that provides VTU (Visvesvaraya Technological University) students with a fast, clean way to look up semester examination results using their USN (University Seat Number).

## Architecture Overview

```
User enters USN + Semester
        │
        ▼
React Frontend (SPA)
        │
        ▼
vtuApi.js service layer
        │
        ▼
CORS Proxy / Backend API
        │
        ▼
VTU Result Data → Parsed & Displayed
```

## Core Domain Concepts

### USN (University Seat Number)
- Format: `{digits}{college-code}{year}{branch-code}{roll}` e.g. `1VT22CS001`
- First 1-2 digits: scheme/type
- Next 2 chars: college/institution code
- Next 2 digits: year of admission
- Next 2 chars: branch code (CS, EC, ME, CV, IS, etc.)
- Last 3 digits: roll number

### VTU Semesters
- 8 semesters for BE/B.Tech programs (4 years × 2 semesters)
- Results portal: https://results.vtu.ac.in
- VTU uses CBCS (Choice Based Credit System) for 2015 scheme onwards

### Result Data Fields
- Subject code, subject name
- IA marks (internal assessment, max 50)
- SEE marks (semester end exam, max 50)
- Total marks (out of 100)
- Pass/Fail/Absent status
- Credits, grade, grade points
- SGPA (Semester Grade Point Average)
- CGPA (Cumulative GPA, shown from 3rd sem onwards)

## Key Design Decisions

1. **No direct VTU scraping from frontend** — VTU's portal uses CAPTCHA and has CORS restrictions. All data fetching must go through a backend proxy or pre-fetched API.
2. **Stateless frontend** — User enters USN each time; no login/auth required.
3. **Mobile-first design** — Majority of student users access via smartphone.
4. **React 19 + Vite** — Chosen for fast HMR in dev and optimized builds in production.
5. **Vercel hosting** — Zero-config, automatic HTTPS, global CDN.

## Feature Roadmap

- [x] USN-based result lookup
- [x] Semester selector
- [x] Subject-wise marks table
- [x] SGPA display
- [ ] CGPA calculator across semesters
- [ ] Download marksheet as PDF
- [ ] Compare results with friends (anonymized)
- [ ] Subject-wise topper detection
- [ ] Batch result analysis (faculty use)
- [ ] Push notifications for new results

## File Conventions

- Components: PascalCase, `.jsx` extension
- Services: camelCase, `.js` extension
- Hooks: `use` prefix, camelCase, e.g. `useResultData.js`
- Utils: camelCase helper functions
- CSS: co-located with component or global in `index.css`

## Environment Variables

| Variable | Description |
|----------|-------------|
| `VITE_VTU_API_BASE_URL` | Base URL for the VTU result backend/proxy |
| `VITE_APP_TITLE` | App title displayed in browser tab |
| `VITE_APP_ENV` | `development` or `production` |

## Common Patterns in This Codebase

### API call pattern
```js
const result = await fetchVTUResult({ usn, semester });
// Returns { studentName, usn, results: [...subjects], sgpa, status }
```

### Error states to handle
- Invalid USN format
- Result not yet published
- Network error / API down
- No result found for the given USN + semester

## References
- VTU Official: https://vtu.ac.in
- VTU Results: https://results.vtu.ac.in
- VTU Scheme Info: https://vtu.ac.in/en/academics/regulations/
