/**
 * Utility functions for formatting VTU result data.
 * Covers USN parsing, grading, SGPA/CGPA calculation, and college lookups.
 */

import VTU_COLLEGE_CODES from './vtuCollegeCodes.js';

// ─── Branch Code Map ─────────────────────────────────────────────────────────

const BRANCH_CODES = {
  CS: 'Computer Science & Engineering',
  IS: 'Information Science & Engineering',
  EC: 'Electronics & Communication Engineering',
  EE: 'Electrical & Electronics Engineering',
  EI: 'Electronics & Instrumentation Engineering',
  ME: 'Mechanical Engineering',
  CV: 'Civil Engineering',
  CH: 'Chemical Engineering',
  BT: 'Biotechnology',
  IM: 'Industrial Engineering & Management',
  AS: 'Aerospace Engineering',
  AU: 'Automobile Engineering',
  TE: 'Telecommunication Engineering',
  CD: 'Computer Science & Design',
  AD: 'Artificial Intelligence & Data Science',
  AI: 'Artificial Intelligence & Machine Learning',
  CY: 'Computer Science & Cybersecurity',
  RA: 'Robotics & Automation',
  ET: 'Electronics & Telecommunication',
  MD: 'Medical Electronics',
  IT: 'Information Technology',
  ML: 'Machine Learning',
};

// ─── Region Map ──────────────────────────────────────────────────────────────

const REGION_CODES = {
  '1': 'Bengaluru',
  '2': 'Belagavi',
  '3': 'Kalaburagi',
  '4': 'Mysuru',
};

// ─── USN Regex ───────────────────────────────────────────────────────────────

/** VTU USN pattern: 1 region digit + 2 college letters + 2 year digits + 2 branch letters + 3 roll digits */
const VTU_USN_REGEX = /^([1-4])([A-Z]{2})(\d{2})([A-Z]{2})(\d{3})$/;

// ─── parseUSN ────────────────────────────────────────────────────────────────

/**
 * Parses all components from a VTU USN string.
 * @param {string} usn - Raw USN input (e.g. "4BD23IS175")
 * @returns {{ valid: boolean, raw: string, regionCode: string, region: string,
 *             collegeCode: string, collegeName: string, admitYear: number,
 *             branchCode: string, branch: string, rollNumber: string }}
 */
export function parseUSN(usn) {
  if (!usn || typeof usn !== 'string') {
    return { valid: false, raw: usn ?? '', error: 'USN is required' };
  }
  const cleaned = usn.trim().toUpperCase();
  const match = VTU_USN_REGEX.exec(cleaned);

  if (!match) {
    return { valid: false, raw: cleaned, error: `Invalid USN format. Expected e.g. 4BD23IS175` };
  }

  const [, regionCode, collegeLetters, yearDigits, branchCode, rollNumber] = match;
  const collegeCode = regionCode + collegeLetters;

  return {
    valid: true,
    raw: cleaned,
    regionCode,
    region: REGION_CODES[regionCode] ?? `Region ${regionCode}`,
    collegeCode,
    collegeName: VTU_COLLEGE_CODES[collegeCode] ?? `Unknown College (${collegeCode})`,
    admitYear: 2000 + parseInt(yearDigits, 10),
    branchCode,
    branch: BRANCH_CODES[branchCode] ?? branchCode,
    rollNumber,
  };
}

// ─── getCollegeFromUSN ───────────────────────────────────────────────────────

/**
 * Returns college name from a USN string.
 * @param {string} usn
 * @returns {string}
 */
export function getCollegeFromUSN(usn) {
  const parsed = parseUSN(usn);
  return parsed.valid ? parsed.collegeName : 'Unknown College';
}

// ─── getBranchFromUSN ────────────────────────────────────────────────────────

/**
 * Returns the branch name from a USN branch code (positions 6-7).
 * @param {string} usn
 * @returns {string|null}
 */
export function getBranchFromUSN(usn) {
  if (!usn || usn.length < 8) return null;
  const cleaned = usn.trim().toUpperCase();
  const branchCode = cleaned.slice(5, 7);
  return BRANCH_CODES[branchCode] ?? branchCode;
}

// ─── getYearFromUSN ──────────────────────────────────────────────────────────

/**
 * Returns the 4-digit admission year from a USN.
 * @param {string} usn
 * @returns {string|null}
 */
export function getYearFromUSN(usn) {
  if (!usn || usn.length < 6) return null;
  const cleaned = usn.trim().toUpperCase();
  const yr = cleaned.slice(3, 5);
  return `20${yr}`;
}

// ─── formatUSN ───────────────────────────────────────────────────────────────

/**
 * Formats a USN for display (uppercase + trim).
 * @param {string} usn
 * @returns {string}
 */
export function formatUSN(usn) {
  if (!usn || usn.length < 8) return usn;
  return usn.trim().toUpperCase();
}

// ─── Grade Utilities ─────────────────────────────────────────────────────────

/**
 * Returns the VTU letter grade and grade points for a given total marks (out of 100).
 * Based on CBCS/OBE scheme. Supports zero-credit audit courses (PASS/NE).
 * @param {number} total
 * @param {string} code - Optional subject code
 * @param {number|null} ia - Optional internal marks
 * @param {number|null} see - Optional external marks
 * @returns {{ grade: string, gradePoints: number }}
 */
export function getGradeFromTotal(total, code = '', ia = null, see = null) {
  const cleanCode = code.trim().toUpperCase();
  const matchScheme = cleanCode.match(/^(\d{2})/);
  const schemeYear = matchScheme ? parseInt(matchScheme[1], 10) : 18;
  const cleanSee = see !== null ? parseFloat(see) : null;
  const cleanIa = ia !== null ? parseFloat(ia) : null;

  const credits = getCreditsForSubject(cleanCode, cleanSee !== null ? cleanSee : 1);
  
  if (credits === 0) {
    const cia = cleanIa !== null ? cleanIa : total;
    return {
      grade: cia >= 20 ? 'PASS' : 'NE',
      gradePoints: 0
    };
  }

  if (cleanSee !== null && cleanSee < 18) {
    return { grade: 'F', gradePoints: 0 };
  }

  if (total >= 90) return { grade: 'O',  gradePoints: 10 };
  if (total >= 80) return { grade: 'A+', gradePoints: 9 };
  if (total >= 70) return { grade: 'A',  gradePoints: 8 };
  if (total >= 60) return { grade: 'B+', gradePoints: 7 };
  if (total >= 55) return { grade: 'B',  gradePoints: 6 };
  if (total >= 50) return { grade: 'C',  gradePoints: 5 };
  
  const passLimit = schemeYear >= 21 ? 40 : 45;
  if (total >= passLimit) return { grade: 'P',  gradePoints: 4 };
  return { grade: 'F', gradePoints: 0 };
}


/**
 * Returns the official VTU credits for a given subject code.
 * Comprehensive pattern-based lookup covering VTU 2018, 2021, 2022, 2024, and 2025 schemes.
 * Supports all departments: CSE, ISE, ECE, EEE, ME, Civil, etc.
 *
 * Credit structure per VTU regulations:
 *   - Total: 160 credits (20 per semester × 8 semesters) for regular students
 *   - Total: 120 credits for lateral entry students (skip semesters 1–2)
 *
 * @param {string} code - VTU Subject Code (e.g. "BCS301", "22CS31", "18CSL57", "BNCMC")
 * @param {number} see - Semester End Exam marks (if 0, subject is zero-credit)
 * @returns {number} Credits allocated
 */
export function getCreditsForSubject(code, see = 1) {
  if (see === 0) return 0;
  if (!code) return 3;
  const cleanCode = code.trim().toUpperCase();

  // ── 0. NCMC / Non-Credit Mandatory Courses (0 credits) ──────────────────
  // NSS, Yoga, Physical Education, Induction Program, AICTE Activity Points
  if (
    /NCMC/i.test(cleanCode) ||
    /^B?NSS/i.test(cleanCode) ||
    /YOGA|^BPE|^BPHY.*ED|INDUCTION/i.test(cleanCode) ||
    /AICTE/i.test(cleanCode)
  ) {
    return 0;
  }

  // ── Detect scheme year ───────────────────────────────────────────────────
  // New 2022 codes: "BCS301", "BCSL305", "BMATCS101"
  // Old-style codes: "22CS31", "18CS51", "21CSL36"
  let schemeYear = 18; // default
  const oldPrefix = cleanCode.match(/^(\d{2})/);
  if (oldPrefix) {
    schemeYear = parseInt(oldPrefix[1], 10);
  } else if (/^B[A-Z]/.test(cleanCode)) {
    // New-style B-prefix codes are 2022 scheme
    schemeYear = 22;
  }

  // ── 1. Mandatory / Ability Enhancement Courses ───────────────────────────
  // 2018 scheme: Constitution, Kannada, EVS, Ethics → 0 credits
  if (schemeYear === 18) {
    if (
      /CPC|CIP|CIV|EVS|KVK|KBK|KSK|EGH|MNH|AEC/i.test(cleanCode) ||
      /CONSTITUTION|KANNADA|ETHICS/i.test(cleanCode)
    ) {
      return 0;
    }
  }

  // NEP schemes (21, 22, 24, 25): AEC courses carry 1 credit
  // English (BENG), Kannada (BKSK/BBSK), Constitution (BICK), UHV (BUHK), Biology (BBOC)
  if (schemeYear >= 21) {
    if (
      /CPC|CIP|CIV|EVS|KVK|KBK|KSK|EGH|ENG|MNH|AEC/i.test(cleanCode) ||
      /^BENG|^BKSK|^BBSK|^BICK|^BUHK|^BBOC|^BSCK/i.test(cleanCode) ||
      /KANNADA|SAMSKRUTIKA|BALAKE/i.test(cleanCode)
    ) {
      return 1;
    }
  }

  // ── 2. Project Work ──────────────────────────────────────────────────────
  // Major Project Phase-II (8th sem): 8 credits
  // Patterns: BCS803, 18CSP82, codes containing "PROJ", or ending in P8x
  if (
    /80[3-9]$/.test(cleanCode) && /PRJ|PROJ|^B[A-Z]{2,4}8/.test(cleanCode) ||
    /PROJ.*II|PHASE.*II|PROJECT.*II/i.test(cleanCode)
  ) {
    return 8;
  }
  // Major Project Phase-I (7th sem): 2 credits — BCS786, 22CSP71
  if (
    /78[0-9]$/.test(cleanCode) && !/INT/i.test(cleanCode) ||
    /PROJ.*I$|PHASE.*I$|PROJECT.*PHASE.*1/i.test(cleanCode)
  ) {
    return 2;
  }
  // Generic project catch-all (old schemes)
  if (/PRJ|PROJ/i.test(cleanCode)) {
    // Check if it's a Phase-II (8th sem) or generic
    if (/8[0-9]{2}$/.test(cleanCode)) return 8;
    return 2;
  }

  // ── 3. Internship ────────────────────────────────────────────────────────
  // Research/Industry Internship (8th sem): 6 credits — BCSI804
  if (/^B[A-Z]+I80[0-9]$/.test(cleanCode) || /RESEARCH.*INTERN/i.test(cleanCode)) {
    return 6;
  }
  // Regular Internship (7th sem): 2 credits — BCSI787
  if (/^B[A-Z]+I78[0-9]$/.test(cleanCode) || /INTERN/i.test(cleanCode)) {
    return 2;
  }
  // Old scheme internship codes
  if (/INT[0-9]|I[0-9]{2}$/i.test(cleanCode)) {
    return 2;
  }

  // ── 4. Technical Seminar ─────────────────────────────────────────────────
  // BCS802 Technical Seminar: 1 credit
  if (/SEMI?N/i.test(cleanCode) || /80[2]$/.test(cleanCode) && /^B[A-Z]/.test(cleanCode)) {
    return 1;
  }
  // Old scheme seminars
  if (/SEM[0-9]/i.test(cleanCode)) {
    return 2;
  }

  // ── 5. Mini-project ──────────────────────────────────────────────────────
  // BCS586, BCS486 — Mini-project: 2 credits
  if (/[4-6]8[0-9]$/.test(cleanCode) && !/L/.test(cleanCode) && !/INT/i.test(cleanCode)) {
    if (/MINI/i.test(cleanCode) || /^B[A-Z]{2,4}[4-6]8[0-9]$/.test(cleanCode)) {
      return 2;
    }
  }

  // ── 6. Laboratory Courses ────────────────────────────────────────────────
  // 2022 scheme labs: BCSL305, BCSL404, BCSL506 → 1 credit
  // 2018 scheme labs: 18CSL57, 18CSL67 → 2 credits
  if (
    /L\d{2,3}$/i.test(cleanCode) ||
    cleanCode.includes('LAB') ||
    /^B[A-Z]{2,4}L\d{2,3}$/i.test(cleanCode)
  ) {
    if (schemeYear >= 21) return 1;
    return 2;
  }

  // ── 7. IPCC — Integrated Professional Core Courses (4 credits) ──────────
  // These combine theory (3hr) + practical (2hr) = 4 credits
  // Known IPCC codes for CSE: BCS302, BCS401, BCS502, BCS701
  // Known for ECE: BEC302, BEC401, BEC502, etc.
  // Known for EEE: BEE302, etc.
  // Known for ME: BME302, etc.
  // Known for Civil: BCV302, etc.
  // Known for ISE: BIS302, etc.
  // Pattern: x02, x01 positions in 3rd/4th/5th/7th sem (typically slot 1 or 2)
  const knownIpccSuffixes = ['302', '401', '502', '701'];
  for (const suffix of knownIpccSuffixes) {
    if (cleanCode.endsWith(suffix) && /^B[A-Z]{2,4}/.test(cleanCode)) {
      return 4;
    }
  }

  // ── 8. Mathematics Courses (4 credits) ───────────────────────────────────
  // BMATCS101, BMATM201, BCS301 (Mathematics for CS), 22MAT31, 18MAT41
  if (/MAT/i.test(cleanCode)) {
    return 4;
  }

  // ── 9. Physics / Chemistry Integrated Courses (4 credits) ────────────────
  // BPHYS102, BPHYE102, BCHES202, BCHEC202
  // Physics and Chemistry are typically IPCC (theory + lab) = 4 credits
  if (/^BPHY|^BCHE|^22PHY|^22CHE|^21PHY|^21CHE/i.test(cleanCode)) {
    return 4;
  }
  // Old scheme Physics/Chemistry
  if (/^18PHY|^18CHE/i.test(cleanCode)) {
    // Check if it's a lab
    if (/L\d{2}$/.test(cleanCode)) return 2;
    return 4;
  }

  // ── 10. Old Scheme (18-prefix) specific rules ────────────────────────────
  if (schemeYear === 18) {
    // Old-style project codes: 18CSP82, 18CSP83
    if (/P8[0-9]$/i.test(cleanCode)) return 8;
    // Old-style seminars: 18CSS81
    if (/S8[0-9]$/i.test(cleanCode)) return 1;
    // Old-style 4-credit subjects (those ending in x1, x2 in odd sems)
    // Core engineering: positions 51, 52 in 5th sem; 61, 62 in 6th; etc.
    const lastTwo = cleanCode.slice(-2);
    const semDigit = parseInt(lastTwo[0], 10);
    const subDigit = parseInt(lastTwo[1], 10);
    if (!isNaN(semDigit) && !isNaN(subDigit)) {
      // Subjects at position 1-2 in each semester are typically 4 credits
      if (subDigit <= 2 && semDigit >= 3) return 4;
    }
  }

  // ── 11. Standard Theory Courses ──────────────────────────────────────────
  // Default: 3 credits (standard core / elective / ESC / open elective)
  return 3;
}

/** Maximum credit cap per semester (VTU regulation) */
export const SEMESTER_CREDIT_CAP = 20;

/** Total credits required for B.E. degree (regular students) */
export const TOTAL_DEGREE_CREDITS = 160;

/** Total credits required for lateral entry students (skip semesters 1-2) */
export const LATERAL_ENTRY_CREDITS = 120;

// ─── SGPA / CGPA ─────────────────────────────────────────────────────────────

/**
 * Calculates SGPA from an array of subject objects.
 * Each subject must have `credits` (number) and `gradePoints` (number).
 * Formula: SGPA = Σ(credits × gradePoints) / Σ(credits)
 *
 * @param {Array<{ credits: number, gradePoints: number }>} subjects
 * @returns {number} SGPA rounded to 2 decimal places
 */
export function calculateSGPA(subjects) {
  if (!subjects || subjects.length === 0) return 0;

  let totalWeighted = 0;
  let totalCredits = 0;

  for (const subject of subjects) {
    const credits = parseFloat(subject.credits) || 0;
    const gp = parseFloat(subject.gradePoints) || 0;
    totalWeighted += credits * gp;
    totalCredits += credits;
  }

  if (totalCredits === 0) return 0;
  return parseFloat((totalWeighted / totalCredits).toFixed(2));
}

/**
 * Calculates CGPA from an array of semester records.
 * Each record must have `credits` (total credits for that sem) and `sgpa` (number).
 * Formula: CGPA = Σ(semCredits × SGPA) / Σ(semCredits)
 *
 * @param {Array<{ credits: number, sgpa: number }>} semesters
 * @returns {number} CGPA rounded to 2 decimal places
 */
export function calculateCGPA(semesters) {
  if (!semesters || semesters.length === 0) return 0;

  let totalWeighted = 0;
  let totalCredits = 0;

  for (const sem of semesters) {
    const credits = parseFloat(sem.credits) || 0;
    const sgpa = parseFloat(sem.sgpa) || 0;
    totalWeighted += credits * sgpa;
    totalCredits += credits;
  }

  if (totalCredits === 0) return 0;
  return parseFloat((totalWeighted / totalCredits).toFixed(2));
}

// ─── Class / Division ────────────────────────────────────────────────────────

/**
 * Returns the academic class/division string for a given SGPA or CGPA.
 * @param {number|string} value - SGPA or CGPA
 * @returns {{ label: string, short: string }}
 */
export function sgpaToClass(value) {
  const gpa = parseFloat(value);
  if (isNaN(gpa)) return { label: 'N/A', short: 'N/A' };
  if (gpa >= 9.0) return { label: 'First Class with Distinction', short: 'FCD' };
  if (gpa >= 7.5) return { label: 'First Class',                  short: 'FC'  };
  if (gpa >= 6.0) return { label: 'Second Class',                 short: 'SC'  };
  if (gpa >= 5.0) return { label: 'Pass Class',                   short: 'PC'  };
  return { label: 'Fail', short: 'FAIL' };
}

// ─── Percentage Conversion ───────────────────────────────────────────────────

/**
 * Estimates percentage from SGPA using the VTU official formula.
 * Formula: Percentage = (SGPA × 10) − 7.5 (for scheme < 22), or SGPA * 10 (for scheme >= 22)
 * @param {number|string} sgpa
 * @param {string} usn - Optional USN to determine the regulation scheme
 * @returns {string} e.g. "77.7%"
 */
export function sgpaToPercentage(sgpa, usn = '') {
  const val = parseFloat(sgpa);
  if (isNaN(val)) return 'N/A';

  let isScheme22 = false;
  let activeUsn = usn;

  if (!activeUsn && typeof window !== 'undefined' && window.location) {
    const match = window.location.pathname.match(/\/result\/([^\/]+)/);
    if (match) {
      activeUsn = match[1];
    }
  }

  if (activeUsn) {
    const parsed = parseUSN(activeUsn);
    if (parsed.valid) {
      isScheme22 = parsed.admitYear >= 2022;
    } else {
      const cleaned = activeUsn.trim().toUpperCase();
      const matchYear = cleaned.match(/^([1-4])([A-Z]{2})(\d{2})/);
      if (matchYear) {
        const year = parseInt(matchYear[3], 10);
        isScheme22 = year >= 22;
      }
    }
  }

  const pct = isScheme22 ? (val * 10) : ((val * 10) - 7.5);
  return `${Math.max(0, pct).toFixed(1)}%`;
}

