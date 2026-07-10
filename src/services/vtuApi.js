/**
 * VTU Result API Service
 * 
 * Handles fetching and transforming result data from the VTU backend/proxy.
 * VTU does not provide a public API, so this service connects to a backend proxy
 * that handles scraping and CORS issues.
 */

import VTU_COLLEGE_CODES from '../utils/vtuCollegeCodes';
import { calculateSGPA, getCreditsForSubject, getGradeFromTotal } from '../utils/format';

const BASE_URL = import.meta.env.VITE_VTU_API_BASE_URL || '/api';
const IS_DEV = import.meta.env.VITE_APP_ENV === 'development' || import.meta.env.DEV;

/**
 * Fetches result with interactive captcha validation.
 * @param {{ usn: string, semester: string, captchaCode: string, cookie: string, token: string, cycle: string }} params
 * @returns {Promise<VTUResult>}
 */
export async function fetchVTUResult({ usn, semester, captchaCode, cookie, token, cycle }) {
  const cleanUsn = validateUSN(usn);

  // Use mock data in development if API is not configured
  if (IS_DEV && !import.meta.env.VITE_PROXY_TARGET) {
    return simulateApiDelay(getMockResult(cleanUsn, semester));
  }

  const url = `${BASE_URL}/result`;

  try {
    const response = await fetch(url, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        usn: cleanUsn,
        sem: semester,
        captchaCode,
        cookie,
        token,
        cycle
      })
    });

    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}));
      throw new Error(errorData.message || `Error ${response.status}: Failed to fetch result`);
    }

    const data = await response.json();
    return transformResultData(data);
  } catch (error) {
    if (error.name === 'TypeError' && error.message.includes('fetch')) {
      throw new Error('Network error. Please check your internet connection.');
    }
    throw error;
  }
}

/**
 * Fetches active examination cycles from proxy.
 * @returns {Promise<Array<{ title: string, path: string }>>}
 */
export async function fetchActiveCycles() {
  if (IS_DEV && !import.meta.env.VITE_PROXY_TARGET) {
    return [
      { title: 'June/July 2026 Examination (Regular)', path: 'MJ26cbcs' },
      { title: 'Dec 2024 / Jan 2025 Examination (Regular)', path: 'DJcbcs25' }
    ];
  }

  const response = await fetch(`${BASE_URL}/cycles`);
  if (!response.ok) {
    throw new Error('Failed to load examination cycles from VTU proxy.');
  }
  const data = await response.json();
  return data.cycles || [];
}

/**
 * Fetches a new CAPTCHA session from the proxy backend.
 * @param {string} cycle Optional cycle path (e.g. 'MJ26cbcs')
 * @returns {Promise<{ captchaImage: string, cookie: string, token: string }>}
 */
export async function fetchCaptcha(cycle) {
  if (IS_DEV && !import.meta.env.VITE_PROXY_TARGET) {
    return {
      captchaImage: 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAFAAAABLAQMAAACF8xWCAAAABlBMVEUAAAD///+l2Z/dAAAAMElEQVR4nGNgoD9ghHMYkRzDCOUYRijHMEI5hhHKMYxQjmGEcgwjlGMYoRzDCKEYAABw3gW6fC52FAAAAABJRU5ErkJggg==',
      cookie: 'mock-session-cookie',
      token: 'mock-token'
    };
  }

  const url = cycle ? `${BASE_URL}/captcha?cycle=${encodeURIComponent(cycle)}` : `${BASE_URL}/captcha`;
  const response = await fetch(url);
  if (!response.ok) {
    throw new Error('Failed to load CAPTCHA from VTU. Please try refreshing.');
  }
  return response.json();
}

/**
 * Validates VTU USN format and college code.
 * @param {string} usn
 * @returns {string} Cleaned, uppercased USN
 * @throws {Error} If USN format is invalid or college is not recognized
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
  const collegeCode = cleaned.substring(0, 3);
  if (!VTU_COLLEGE_CODES[collegeCode]) {
    throw new Error(`College code "${collegeCode}" is not recognized as a VTU affiliated college.`);
  }
  return cleaned;
}

// ---- Private helpers ----

function transformResultData(raw) {
  const subjects = (raw.Subjects || raw.subjects || raw.results || []).map(transformSubject);
  const calculatedSgpa = calculateSGPA(subjects);

  let totalCredits = 0;
  let earnedCredits = 0;

  for (const sub of subjects) {
    totalCredits += sub.credits;
    const cleanStatus = (sub.status || '').toUpperCase();
    const cleanGrade = (sub.grade || '').toUpperCase();
    if (cleanStatus === 'PASS') {
      earnedCredits += sub.credits;
    }
  }

  return {
    studentName: raw.StudentName || raw.student_name || raw.name || 'N/A',
    usn: (raw.USN || raw.usn || '').toUpperCase(),
    semester: String(raw.Semester || raw.semester || ''),
    subjects,
    sgpa: calculatedSgpa.toFixed(2),
    cgpa: raw.CGPA || raw.cgpa ? parseFloat(raw.CGPA || raw.cgpa).toFixed(2) : null,
    resultStatus: (raw.Result || raw.result || raw.status || 'UNKNOWN').toUpperCase(),
    totalCredits,
    earnedCredits
  };
}

function transformSubject(subject) {
  const code = subject.SubjectCode || subject.subject_code || subject.code || '';
  const see = parseInt(subject.SEE || subject.see || subject.external || 0, 10);
  const ia = parseInt(subject.IA || subject.ia || subject.internal || 0, 10);
  const total = parseInt(subject.Total || subject.total || 0, 10);
  
  const credits = getCreditsForSubject(code, see);
  
  const gpInfo = getGradeFromTotal(total, code, ia, see);
  const grade = gpInfo.grade;
  const gradePoints = gpInfo.gradePoints;

  let status = 'FAIL';
  if (credits === 0) {
    status = grade; // 'PASS' or 'NE'
  } else {
    const cleanCode = code.trim().toUpperCase();
    const matchScheme = cleanCode.match(/^(\d{2})/);
    const schemeYear = matchScheme ? parseInt(matchScheme[1], 10) : 18;
    const passLimit = schemeYear >= 21 ? 40 : 45;
    status = (total >= passLimit && see >= 18) ? 'PASS' : 'FAIL';
  }

  return {
    code,
    name: subject.SubjectName || subject.subject_name || subject.name || '',
    ia,
    see,
    total,
    maxMarks: 100,
    status,
    credits,
    grade,
    gradePoints,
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
  const cleanedUsn = usn.trim().toUpperCase();
  const matchYear = cleanedUsn.match(/^([1-4])([A-Z]{2})(\d{2})/);
  const isScheme22 = matchYear && parseInt(matchYear[3], 10) >= 22;

  if (isScheme22) {
    return {
      studentName: 'Rahul Kumar',
      usn: cleanedUsn,
      semester,
      sgpa: '5.81',
      cgpa: '6.42',
      resultStatus: 'FAIL',
      subjects: [
        { code: '22CS31', name: 'Mathematics for Computer Science', ia: 38, see: 40, total: 78, status: 'PASS', credits: 4, grade: 'A', gradePoints: 8 },
        { code: '22CS32', name: 'Digital Design and Computer Organization', ia: 42, see: 44, total: 86, status: 'PASS', credits: 4, grade: 'A+', gradePoints: 9 },
        { code: '22CS33', name: 'Data Structures and Applications', ia: 22, see: 18, total: 40, status: 'PASS', credits: 4, grade: 'P', gradePoints: 4 },
        { code: '22CS34', name: 'Object Oriented Programming with Java', ia: 30, see: 12, total: 42, status: 'FAIL', credits: 3, grade: 'F', gradePoints: 0 },
        { code: '22CSL35', name: 'Data Structures Laboratory', ia: 45, see: 40, total: 85, status: 'PASS', credits: 1, grade: 'A+', gradePoints: 9 },
        { code: '22KBK37', name: 'Balake Kannada', ia: 25, see: 0, total: 25, status: 'PASS', credits: 0, grade: 'PASS', gradePoints: 0 },
        { code: '22NCMC39', name: 'Constitution of India', ia: 15, see: 0, total: 15, status: 'NE', credits: 0, grade: 'NE', gradePoints: 0 }
      ],
      totalCredits: 16,
      earnedCredits: 13
    };
  }

  return {
    studentName: 'Rahul Kumar',
    usn: cleanedUsn,
    semester,
    sgpa: '8.23',
    cgpa: '7.95',
    resultStatus: 'PASS',
    subjects: [
      { code: '18CS51', name: 'Management & Entrepreneurship for IT Industry', ia: 39, see: 44, total: 83, status: 'PASS', credits: 3, grade: 'A+', gradePoints: 9 },
      { code: '18CS52', name: 'Computer Networks', ia: 42, see: 46, total: 88, status: 'PASS', credits: 4, grade: 'A+', gradePoints: 9 },
      { code: '18CS53', name: 'Database Management System', ia: 44, see: 47, total: 91, status: 'PASS', credits: 4, grade: 'O', gradePoints: 10 },
      { code: '18CS54', name: 'Automata Theory & Computability', ia: 38, see: 40, total: 78, status: 'PASS', credits: 4, grade: 'A', gradePoints: 8 },
      { code: '18CS55', name: 'Software Engineering & Project Management', ia: 41, see: 43, total: 84, status: 'PASS', credits: 3, grade: 'A+', gradePoints: 9 },
      { code: '18CSL57', name: 'DBMS Lab', ia: 47, see: 48, total: 95, status: 'PASS', credits: 2, grade: 'O', gradePoints: 10 },
    ],
    totalCredits: 20,
    earnedCredits: 20
  };
}
