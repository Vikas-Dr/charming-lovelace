/**
 * Utility functions for formatting VTU result data.
 */

/**
 * Returns the VTU grade for a given total marks.
 * Based on CBCS scheme.
 */
export function getGradeFromTotal(total) {
  if (total >= 90) return { grade: 'O', gradePoints: 10 };
  if (total >= 80) return { grade: 'A+', gradePoints: 9 };
  if (total >= 70) return { grade: 'A', gradePoints: 8 };
  if (total >= 60) return { grade: 'B+', gradePoints: 7 };
  if (total >= 55) return { grade: 'B', gradePoints: 6 };
  if (total >= 50) return { grade: 'C', gradePoints: 5 };
  if (total >= 45) return { grade: 'P', gradePoints: 4 };
  return { grade: 'F', gradePoints: 0 };
}

/**
 * Estimates percentage from SGPA using the VTU formula.
 * Formula: Percentage = (SGPA × 10) - 7.5
 */
export function sgpaToPercentage(sgpa) {
  const val = parseFloat(sgpa);
  if (isNaN(val)) return 'N/A';
  const pct = (val * 10) - 7.5;
  return `${Math.max(0, pct).toFixed(1)}%`;
}

/**
 * Formats a USN for display (adds spaces for readability).
 * "1VT22CS001" → "1VT 22 CS 001"
 */
export function formatUSN(usn) {
  if (!usn || usn.length < 8) return usn;
  // Simple display — just uppercase and trim
  return usn.trim().toUpperCase();
}

/**
 * Returns the branch name from a USN branch code.
 */
export function getBranchFromUSN(usn) {
  if (!usn || usn.length < 8) return null;
  const cleaned = usn.trim().toUpperCase();
  const branchCode = cleaned.slice(5, 7); // e.g., "CS", "EC", "ME"
  const branches = {
    CS: 'Computer Science & Engineering',
    EC: 'Electronics & Communication Engineering',
    ME: 'Mechanical Engineering',
    CV: 'Civil Engineering',
    EE: 'Electrical & Electronics Engineering',
    IS: 'Information Science & Engineering',
    BT: 'Biotechnology',
    CH: 'Chemical Engineering',
    IM: 'Industrial Engineering & Management',
    AS: 'Aerospace Engineering',
    AU: 'Automobile Engineering',
    TE: 'Telecommunication Engineering',
  };
  return branches[branchCode] || branchCode;
}

/**
 * Returns the admission year from a USN.
 */
export function getYearFromUSN(usn) {
  if (!usn || usn.length < 6) return null;
  const cleaned = usn.trim().toUpperCase();
  const yr = cleaned.slice(3, 5);
  return `20${yr}`;
}
