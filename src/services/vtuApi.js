/**
 * VTU Result API Service
 * 
 * Handles fetching and transforming result data from the VTU backend/proxy.
 * VTU does not provide a public API, so this service connects to a backend proxy
 * that handles scraping and CORS issues.
 */

const BASE_URL = import.meta.env.VITE_VTU_API_BASE_URL || '/api';
const IS_DEV = import.meta.env.VITE_APP_ENV === 'development' || import.meta.env.DEV;

/**
 * Fetches VTU result for a given USN and semester.
 * @param {{ usn: string, semester: string }} params
 * @returns {Promise<VTUResult>}
 */
export async function fetchVTUResult({ usn, semester }) {
  const cleanUsn = validateUSN(usn);

  // Use mock data in development if API is not configured
  if (IS_DEV && !import.meta.env.VITE_VTU_API_BASE_URL) {
    return simulateApiDelay(getMockResult(cleanUsn, semester));
  }

  const url = `${BASE_URL}/result?usn=${encodeURIComponent(cleanUsn)}&sem=${encodeURIComponent(semester)}`;

  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), 15000); // 15s timeout

  try {
    const response = await fetch(url, {
      method: 'GET',
      headers: {
        'Content-Type': 'application/json',
        'Accept': 'application/json',
      },
      signal: controller.signal,
    });

    clearTimeout(timeoutId);

    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}));
      throw new Error(
        errorData.message ||
        getHttpErrorMessage(response.status)
      );
    }

    const data = await response.json();
    return transformResultData(data);
  } catch (error) {
    clearTimeout(timeoutId);
    if (error.name === 'AbortError') {
      throw new Error('Request timed out. VTU servers may be slow. Please try again.');
    }
    if (error.name === 'TypeError' && error.message.includes('fetch')) {
      throw new Error('Network error. Please check your internet connection.');
    }
    throw error;
  }
}

/**
 * Validates VTU USN format.
 * @param {string} usn
 * @returns {string} Cleaned, uppercased USN
 * @throws {Error} If USN is invalid
 */
export function validateUSN(usn) {
  if (!usn || typeof usn !== 'string') {
    throw new Error('USN is required');
  }
  const cleaned = usn.trim().toUpperCase();
  if (cleaned.length === 0) {
    throw new Error('USN cannot be empty');
  }
  // VTU USN format: 1-2 digits + 2 uppercase letters + 2 digits + 2 uppercase letters + 3 digits
  // Examples: 1VT22CS001, 4MW21EC045, 1BI22IS010
  const VTU_USN_PATTERN = /^[0-9]{1,2}[A-Z]{2}[0-9]{2}[A-Z]{2}[0-9]{3}$/;
  if (!VTU_USN_PATTERN.test(cleaned)) {
    throw new Error('Invalid USN format. Expected: e.g., 1VT22CS001');
  }
  return cleaned;
}

// ---- Private helpers ----

function transformResultData(raw) {
  return {
    studentName: raw.StudentName || raw.student_name || raw.name || 'N/A',
    usn: (raw.USN || raw.usn || '').toUpperCase(),
    semester: String(raw.Semester || raw.semester || ''),
    subjects: (raw.Subjects || raw.subjects || raw.results || []).map(transformSubject),
    sgpa: parseFloat(raw.SGPA || raw.sgpa || 0).toFixed(2),
    cgpa: raw.CGPA || raw.cgpa ? parseFloat(raw.CGPA || raw.cgpa).toFixed(2) : null,
    resultStatus: (raw.Result || raw.result || raw.status || 'UNKNOWN').toUpperCase(),
  };
}

function transformSubject(subject) {
  return {
    code: subject.SubjectCode || subject.subject_code || subject.code || '',
    name: subject.SubjectName || subject.subject_name || subject.name || '',
    ia: parseInt(subject.IA || subject.ia || subject.internal || 0, 10),
    see: parseInt(subject.SEE || subject.see || subject.external || 0, 10),
    total: parseInt(subject.Total || subject.total || 0, 10),
    maxMarks: 100,
    status: subject.Result || subject.result || subject.status || '',
    credits: parseFloat(subject.Credits || subject.credits || 0),
    grade: subject.Grade || subject.grade || '',
    gradePoints: parseFloat(subject.GradePoints || subject.grade_points || 0),
  };
}

function getHttpErrorMessage(status) {
  const messages = {
    400: 'Invalid request. Please check your USN and semester.',
    404: 'No result found for this USN and semester combination.',
    429: 'Too many requests. Please wait a moment and try again.',
    500: 'VTU server error. Please try again later.',
    503: 'Service temporarily unavailable. Please try again later.',
  };
  return messages[status] || `Error ${status}: Unable to fetch result.`;
}

function simulateApiDelay(data) {
  return new Promise((resolve) => setTimeout(() => resolve(data), 1200));
}

function getMockResult(usn, semester) {
  return {
    studentName: 'Rahul Kumar',
    usn,
    semester,
    sgpa: '8.23',
    cgpa: '7.95',
    resultStatus: 'PASS',
    subjects: [
      { code: '18CS51', name: 'Management & Entrepreneurship for IT Industry', ia: 39, see: 44, total: 83, status: 'P', credits: 3, grade: 'A+', gradePoints: 9 },
      { code: '18CS52', name: 'Computer Networks', ia: 42, see: 46, total: 88, status: 'P', credits: 4, grade: 'A+', gradePoints: 9 },
      { code: '18CS53', name: 'Database Management System', ia: 44, see: 47, total: 91, status: 'P', credits: 4, grade: 'O', gradePoints: 10 },
      { code: '18CS54', name: 'Automata Theory & Computability', ia: 38, see: 40, total: 78, status: 'P', credits: 4, grade: 'A', gradePoints: 8 },
      { code: '18CS55', name: 'Software Engineering & Project Management', ia: 41, see: 43, total: 84, status: 'P', credits: 3, grade: 'A+', gradePoints: 9 },
      { code: '18CSL57', name: 'DBMS Lab', ia: 47, see: 48, total: 95, status: 'P', credits: 2, grade: 'O', gradePoints: 10 },
    ],
  };
}
