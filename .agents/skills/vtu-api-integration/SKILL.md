---
name: vtu-api-integration
description: |
  Skill for integrating with VTU result data sources. Covers how to fetch, parse, and
  transform VTU result data, handle CORS, proxy setup, and error states. Activate when
  working on the API service layer, data fetching, or backend proxy configuration.
---

# VTU API Integration Skill

## Overview

VTU (Visvesvaraya Technological University) does **not** provide an official public API.
Results are available at https://results.vtu.ac.in behind a CAPTCHA wall.

This project uses one of the following approaches:

1. **Third-party VTU API proxy** (recommended for production) — services like VTUSync or custom proxies
2. **Self-hosted backend** (Node.js/Python) that scrapes VTU and caches results
3. **Mock data** (for development and testing)

## Service Layer: `src/services/vtuApi.js`

```js
const BASE_URL = import.meta.env.VITE_VTU_API_BASE_URL || '/api';

/**
 * Fetches VTU result for a given USN and semester.
 * @param {Object} params
 * @param {string} params.usn - University Seat Number (e.g., "1VT22CS001")
 * @param {string|number} params.semester - Semester number (1-8)
 * @returns {Promise<VTUResult>}
 */
export async function fetchVTUResult({ usn, semester }) {
  validateUSN(usn);
  
  const url = `${BASE_URL}/result?usn=${encodeURIComponent(usn)}&sem=${semester}`;
  
  const response = await fetch(url, {
    method: 'GET',
    headers: { 'Content-Type': 'application/json' },
  });

  if (!response.ok) {
    const errorData = await response.json().catch(() => ({}));
    throw new Error(errorData.message || `Error ${response.status}: Failed to fetch result`);
  }

  const data = await response.json();
  return transformResultData(data);
}

/**
 * Validates VTU USN format.
 * VTU USN pattern: digits + 2-char college code + 2-digit year + 2-char branch + 3-digit roll
 * Examples: 1VT22CS001, 4MW21EC045
 */
export function validateUSN(usn) {
  if (!usn || typeof usn !== 'string') {
    throw new Error('USN is required');
  }
  const cleaned = usn.trim().toUpperCase();
  // Basic VTU USN pattern validation
  const VTU_USN_PATTERN = /^[0-9]{1,2}[A-Z]{2}[0-9]{2}[A-Z]{2}[0-9]{3}$/;
  if (!VTU_USN_PATTERN.test(cleaned)) {
    throw new Error('Invalid USN format. Expected format: e.g., 1VT22CS001');
  }
  return cleaned;
}

/**
 * Transforms raw API data to a normalized result object.
 */
function transformResultData(raw) {
  return {
    studentName: raw.StudentName || raw.student_name || 'N/A',
    usn: raw.USN || raw.usn || '',
    semester: raw.Semester || raw.semester || '',
    subjects: (raw.Subjects || raw.subjects || []).map(transformSubject),
    sgpa: parseFloat(raw.SGPA || raw.sgpa || 0).toFixed(2),
    cgpa: raw.CGPA || raw.cgpa || null,
    resultStatus: raw.Result || raw.result || 'Unknown',
  };
}

function transformSubject(subject) {
  return {
    code: subject.SubjectCode || subject.code || '',
    name: subject.SubjectName || subject.name || '',
    ia: parseInt(subject.IA || subject.ia || 0),
    see: parseInt(subject.SEE || subject.see || 0),
    total: parseInt(subject.Total || subject.total || 0),
    maxMarks: 100,
    status: subject.Result || subject.status || '',
    credits: parseFloat(subject.Credits || subject.credits || 0),
    grade: subject.Grade || subject.grade || '',
    gradePoints: parseFloat(subject.GradePoints || subject.grade_points || 0),
  };
}
```

## Response Data Shape (Normalized)

```ts
interface VTUResult {
  studentName: string;
  usn: string;
  semester: string;
  subjects: VTUSubject[];
  sgpa: string;           // e.g., "7.84"
  cgpa: string | null;    // null if not available
  resultStatus: string;   // "PASS" | "FAIL" | "WITHHELD"
}

interface VTUSubject {
  code: string;       // e.g., "18CS51"
  name: string;       // e.g., "Management and Entrepreneurship"
  ia: number;         // Internal Assessment marks (0-50)
  see: number;        // Semester End Exam marks (0-50)
  total: number;      // Combined total (0-100)
  maxMarks: number;   // Always 100
  status: string;     // "P" | "F" | "A" (Pass/Fail/Absent)
  credits: number;    // Credit units for the subject
  grade: string;      // "O" | "A+" | "A" | "B+" | etc.
  gradePoints: number;
}
```

## VTU Grade Scale (CBCS)

| Marks Range | Grade | Grade Points |
|-------------|-------|--------------|
| ≥ 90        | O     | 10           |
| 80–89       | A+    | 9            |
| 70–79       | A     | 8            |
| 60–69       | B+    | 7            |
| 55–59       | B     | 6            |
| 50–54       | C     | 5            |
| 45–49       | P     | 4            |
| < 45        | F     | 0            |

## CORS Proxy Configuration

VTU blocks direct browser requests. Use Vite's dev proxy:

```js
// vite.config.js
server: {
  proxy: {
    '/api': {
      target: process.env.VTU_BACKEND_URL,
      changeOrigin: true,
    }
  }
}
```

In production, set `VITE_VTU_API_BASE_URL` to your hosted backend/proxy URL.

## Mock Data for Development

```js
// src/services/mockData.js
export const MOCK_RESULT = {
  studentName: 'Rahul Kumar',
  usn: '1VT22CS001',
  semester: '5',
  sgpa: '8.23',
  cgpa: '7.95',
  resultStatus: 'PASS',
  subjects: [
    { code: '18CS51', name: 'Management & Entrepreneurship', ia: 39, see: 44, total: 83, status: 'P', credits: 3, grade: 'A+', gradePoints: 9 },
    { code: '18CS52', name: 'Computer Networks', ia: 42, see: 46, total: 88, status: 'P', credits: 4, grade: 'A+', gradePoints: 9 },
    { code: '18CS53', name: 'Database Management System', ia: 44, see: 47, total: 91, status: 'P', credits: 4, grade: 'O', gradePoints: 10 },
    { code: '18CS54', name: 'Automata Theory & Computability', ia: 38, see: 40, total: 78, status: 'P', credits: 4, grade: 'A', gradePoints: 8 },
    { code: '18CS55', name: 'Software Engineering', ia: 41, see: 43, total: 84, status: 'P', credits: 3, grade: 'A+', gradePoints: 9 },
  ],
};
```

## Error Handling Patterns

```js
// Always handle these cases in UI:
const ERROR_MESSAGES = {
  INVALID_USN: 'Please enter a valid VTU USN (e.g., 1VT22CS001)',
  RESULT_NOT_PUBLISHED: 'Results for this semester have not been published yet',
  NOT_FOUND: 'No result found for this USN and semester combination',
  NETWORK_ERROR: 'Unable to connect. Please check your internet connection',
  SERVER_ERROR: 'Server is temporarily unavailable. Please try again later',
};
```
