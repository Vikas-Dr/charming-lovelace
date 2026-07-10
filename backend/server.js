import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import axios from 'axios';
import * as cheerio from 'cheerio';

dotenv.config();

// Bypass SSL certificate validation for VTU's misconfigured HTTPS certificates
process.env.NODE_TLS_REJECT_UNAUTHORIZED = '0';

const app = express();
const PORT = 3001;

app.use(cors({
  origin: ['http://localhost:5173', 'http://127.0.0.1:5173'],
  credentials: true
}));
app.use(express.json());

// Logger middleware
app.use((req, res, next) => {
  console.log(`[${new Date().toISOString()}] ${req.method} ${req.url}`);
  next();
});

// Helper to lookup VTU credits based on subject code
// Comprehensive pattern-based lookup covering VTU 2018, 2021, 2022, 2024, and 2025 schemes.
// Supports all departments: CSE, ISE, ECE, EEE, ME, Civil, etc.
// Total: 160 credits (20/sem × 8 semesters) for regular students, 120 for lateral entry.
function getCreditsForSubject(code, see = 1) {
  if (see === 0) return 0;
  if (!code) return 3;
  const cleanCode = code.trim().toUpperCase();

  // ── 0. NCMC / Non-Credit Mandatory Courses (0 credits)
  if (
    /NCMC/i.test(cleanCode) ||
    /^B?NSS/i.test(cleanCode) ||
    /YOGA|^BPE|^BPHY.*ED|INDUCTION/i.test(cleanCode) ||
    /AICTE/i.test(cleanCode)
  ) {
    return 0;
  }

  // ── Detect scheme year
  let schemeYear = 18;
  const oldPrefix = cleanCode.match(/^(\d{2})/);
  if (oldPrefix) {
    schemeYear = parseInt(oldPrefix[1], 10);
  } else if (/^B[A-Z]/.test(cleanCode)) {
    schemeYear = 22;
  }

  // ── 1. Mandatory / Ability Enhancement Courses
  if (schemeYear === 18) {
    if (
      /CPC|CIP|CIV|EVS|KVK|KBK|KSK|EGH|MNH|AEC/i.test(cleanCode) ||
      /CONSTITUTION|KANNADA|ETHICS/i.test(cleanCode)
    ) {
      return 0;
    }
  }

  if (schemeYear >= 21) {
    if (
      /CPC|CIP|CIV|EVS|KVK|KBK|KSK|EGH|ENG|MNH|AEC/i.test(cleanCode) ||
      /^BENG|^BKSK|^BBSK|^BICK|^BUHK|^BBOC|^BSCK/i.test(cleanCode) ||
      /KANNADA|SAMSKRUTIKA|BALAKE/i.test(cleanCode)
    ) {
      return 1;
    }
  }

  // ── 2. Project Work
  if (
    /80[3-9]$/.test(cleanCode) && /PRJ|PROJ|^B[A-Z]{2,4}8/.test(cleanCode) ||
    /PROJ.*II|PHASE.*II|PROJECT.*II/i.test(cleanCode)
  ) {
    return 8;
  }
  if (
    /78[0-9]$/.test(cleanCode) && !/INT/i.test(cleanCode) ||
    /PROJ.*I$|PHASE.*I$|PROJECT.*PHASE.*1/i.test(cleanCode)
  ) {
    return 2;
  }
  if (/PRJ|PROJ/i.test(cleanCode)) {
    if (/8[0-9]{2}$/.test(cleanCode)) return 8;
    return 2;
  }

  // ── 3. Internship
  if (/^B[A-Z]+I80[0-9]$/.test(cleanCode) || /RESEARCH.*INTERN/i.test(cleanCode)) {
    return 6;
  }
  if (/^B[A-Z]+I78[0-9]$/.test(cleanCode) || /INTERN/i.test(cleanCode)) {
    return 2;
  }
  if (/INT[0-9]|I[0-9]{2}$/i.test(cleanCode)) {
    return 2;
  }

  // ── 4. Technical Seminar
  if (/SEMI?N/i.test(cleanCode) || /80[2]$/.test(cleanCode) && /^B[A-Z]/.test(cleanCode)) {
    return 1;
  }
  if (/SEM[0-9]/i.test(cleanCode)) {
    return 2;
  }

  // ── 5. Mini-project
  if (/[4-6]8[0-9]$/.test(cleanCode) && !/L/.test(cleanCode) && !/INT/i.test(cleanCode)) {
    if (/MINI/i.test(cleanCode) || /^B[A-Z]{2,4}[4-6]8[0-9]$/.test(cleanCode)) {
      return 2;
    }
  }

  // ── 6. Laboratory Courses
  if (
    /L\d{2,3}$/i.test(cleanCode) ||
    cleanCode.includes('LAB') ||
    /^B[A-Z]{2,4}L\d{2,3}$/i.test(cleanCode)
  ) {
    if (schemeYear >= 21) return 1;
    return 2;
  }

  // ── 7. IPCC — Integrated Professional Core Courses (4 credits)
  const knownIpccSuffixes = ['302', '401', '502', '701'];
  for (const suffix of knownIpccSuffixes) {
    if (cleanCode.endsWith(suffix) && /^B[A-Z]{2,4}/.test(cleanCode)) {
      return 4;
    }
  }

  // ── 8. Mathematics Courses (4 credits)
  if (/MAT/i.test(cleanCode)) {
    return 4;
  }

  // ── 9. Physics / Chemistry Integrated Courses (4 credits)
  if (/^BPHY|^BCHE|^22PHY|^22CHE|^21PHY|^21CHE/i.test(cleanCode)) {
    return 4;
  }
  if (/^18PHY|^18CHE/i.test(cleanCode)) {
    if (/L\d{2}$/.test(cleanCode)) return 2;
    return 4;
  }

  // ── 10. Old Scheme (18-prefix) specific rules
  if (schemeYear === 18) {
    if (/P8[0-9]$/i.test(cleanCode)) return 8;
    if (/S8[0-9]$/i.test(cleanCode)) return 1;
    const lastTwo = cleanCode.slice(-2);
    const semDigit = parseInt(lastTwo[0], 10);
    const subDigit = parseInt(lastTwo[1], 10);
    if (!isNaN(semDigit) && !isNaN(subDigit)) {
      if (subDigit <= 2 && semDigit >= 3) return 4;
    }
  }

  // ── 11. Standard Theory Courses — Default: 3 credits
  return 3;
}

// Helper: Parse the returned HTML response from VTU into our JSON structure
function parseVtuHtml(html, usn, semester) {
  const $ = cheerio.load(html);

  // If there's an alert or check warning
  const alertText = $('div.alert-danger, .alert').text().trim();
  if (alertText && (alertText.includes('invalid') || alertText.includes('does not match')) || html.includes('Redirecting to Home Page')) {
    throw new Error(alertText || 'No result found or invalid session. Please check your USN and semester.');
  }

  // Find Student details with robust multi-strategy parsing
  let studentName = 'N/A';
  
  $('td, div.divTableCell, tr, div.divTableRow').each((_, elem) => {
    const text = $(elem).text().trim();
    
    if (/Student\s*Name/i.test(text) && text.length < 200) {
      // Strategy A: Name is in the same element (e.g. "Student Name : RAHUL KUMAR")
      const match = text.match(/Student\s*Name\s*[:\s\-]+\s*(.+)/i);
      if (match && match[1].trim() && !/Student\s*Name/i.test(match[1])) {
        const cleanName = match[1].trim().replace(/^[:\s\-]+/, '').trim();
        if (cleanName && cleanName.length > 2) {
          studentName = cleanName;
          return false; // break loop
        }
      }
      
      // Strategy B: Name is in the next sibling element
      const nextSibling = $(elem).next();
      if (nextSibling.length > 0) {
        const nextText = nextSibling.text().trim().replace(/^[:\s\-]+/, '').trim();
        if (nextText && nextText.length > 2 && !/Student\s*Name/i.test(nextText)) {
          studentName = nextText;
          return false; // break loop
        }
      }
    }
  });

  // Strategy C Fallback: check for any bold title elements that don't match labels
  if (studentName === 'N/A') {
    $('b, strong, td[style*="font-weight:bold"]').each((_, elem) => {
      const text = $(elem).text().trim();
      if (text && text.length > 2 && text.length < 50 && !/Student\s*Name|USN|Semester|Result|Marks|Subject/i.test(text)) {
        studentName = text;
        return false; // break loop
      }
    });
  }

  // Dynamic Column Mapping for Marks Table
  let colIndex = {
    code: 0,
    name: 1,
    ia: 2,
    see: 3,
    total: 4,
    status: 5
  };
  let headerFound = false;

  $('table tr, div.divTableRow').each((_, row) => {
    const headerCells = $(row).find('th, td, div.divTableCell');
    let matchCount = 0;
    
    headerCells.each((_, cell) => {
      const text = $(cell).text().trim().toLowerCase();
      if (text.includes('code')) matchCount++;
      if (text.includes('subject') || text.includes('title') || text.includes('course')) matchCount++;
      if (text.includes('internal') || text === 'ia') matchCount++;
      if (text.includes('external') || text === 'see' || text.includes('exam') || text.includes('semester end')) matchCount++;
      if (text.includes('total')) matchCount++;
      if (text.includes('result') || text.includes('status') || text.includes('grade')) matchCount++;
    });

    if (matchCount >= 4) {
      headerCells.each((idx, cell) => {
        const text = $(cell).text().trim().toLowerCase();
        if (text.includes('code')) colIndex.code = idx;
        else if (text.includes('subject') || text.includes('title') || text.includes('course')) colIndex.name = idx;
        else if (text.includes('internal') || text === 'ia') colIndex.ia = idx;
        else if (text.includes('external') || text === 'see' || text.includes('exam') || text.includes('semester end')) colIndex.see = idx;
        else if (text.includes('total')) colIndex.total = idx;
        else if (text.includes('result') || text.includes('status') || text.includes('grade')) colIndex.status = idx;
      });
      headerFound = true;
      return false; // break rows loop
    }
  });

  const subjects = [];
  const tableRows = $('table tr, div.divTableRow');

  tableRows.each((_, row) => {
    const cells = $(row).find('td, div.divTableCell');
    const maxIndex = Math.max(...Object.values(colIndex));
    
    if (cells.length > maxIndex) {
      const code = $(cells[colIndex.code]).text().trim();
      const name = $(cells[colIndex.name]).text().trim();
      const iaVal = $(cells[colIndex.ia]).text().trim();
      const seeVal = $(cells[colIndex.see]).text().trim();
      const totalVal = $(cells[colIndex.total]).text().trim();
      const status = $(cells[colIndex.status]).text().trim();

      const ia = parseInt(iaVal, 10);
      const see = parseInt(seeVal, 10);
      const total = parseInt(totalVal, 10);

      // Validate that this row is a valid subject entry
      if (code && code.length >= 3 && !/subject|code|internal|external|total|marks|result|semester|usn/i.test(code) && !isNaN(total)) {
        const cleanIa = isNaN(ia) ? 0 : ia;
        const cleanSee = isNaN(see) ? 0 : see;
        const credits = getCreditsForSubject(code, cleanSee);
        
        const cleanCode = code.trim().toUpperCase();
        const matchScheme = cleanCode.match(/^(\d{2})/);
        const schemeYear = matchScheme ? parseInt(matchScheme[1], 10) : 18;

        let grade = 'F';
        let gradePoints = 0;
        let status = 'FAIL';
        
        if (credits === 0) {
          grade = cleanIa >= 20 ? 'PASS' : 'NE';
          gradePoints = 0;
          status = grade;
        } else {
          const passLimit = schemeYear >= 21 ? 40 : 45;
          status = (total >= passLimit && cleanSee >= 18) ? 'PASS' : 'FAIL';

          if (cleanSee < 18) {
            grade = 'F';
            gradePoints = 0;
          } else if (total >= 90) { grade = 'O'; gradePoints = 10; }
          else if (total >= 80) { grade = 'A+'; gradePoints = 9; }
          else if (total >= 70) { grade = 'A'; gradePoints = 8; }
          else if (total >= 60) { grade = 'B+'; gradePoints = 7; }
          else if (total >= 55) { grade = 'B'; gradePoints = 6; }
          else if (total >= 50) { grade = 'C'; gradePoints = 5; }
          else if (total >= passLimit) { grade = 'P'; gradePoints = 4; }
          else { grade = 'F'; gradePoints = 0; }
        }

        subjects.push({
          code,
          name: name || 'N/A',
          ia: cleanIa,
          see: cleanSee,
          total,
          status,
          credits,
          grade,
          gradePoints
        });
      }
    }
  });

  if (subjects.length === 0) {
    throw new Error('Failed to parse result data. VTU page format might have changed or result is not available.');
  }

  let totalWeighted = 0;
  let totalCredits = 0;

  for (const sub of subjects) {
    totalWeighted += sub.credits * sub.gradePoints;
    totalCredits += sub.credits;
  }

  const sgpa = totalCredits > 0 ? (totalWeighted / totalCredits).toFixed(2) : '0.00';
  const resultStatus = subjects.some(s => s.status === 'FAIL' || s.status === 'NE') ? 'FAIL' : 'PASS';

  return {
    studentName,
    student_name: studentName,
    usn: usn.toUpperCase(),
    semester: String(semester),
    sgpa,
    cgpa: null,
    resultStatus,
    subjects
  };
}

/**
 * Route: GET /cycles
 * Dynamically scrapes the active examination cycles from results.vtu.ac.in
 */
app.get('/cycles', async (req, res) => {
  const landingUrl = 'https://results.vtu.ac.in/';
  
  const STATIC_CYCLE_MAP = {
    'indexMJ26.php': { title: 'June/July 2026 Examination (Regular)', path: 'MJ26cbcs' },
    'indexD5J6.php': { title: 'Dec 2025 / Jan 2026 Examination (Regular)', path: 'D25J26Ecbcs' },
    'indexJJ25.php': { title: 'June/July 2025 Examination (Regular)', path: 'JJEcbcs25' },
    'MakeUpEcbcs25/index.php': { title: 'Summer/Makeup 2025 Examination', path: 'MakeUpEcbcs25' },
    'SplJcbcs25/index.php': { title: 'Special July 2025 CBCS Examination', path: 'SplJcbcs25' },
    'indexD4J5.php': { title: 'Dec 2024 / Jan 2025 Examination (Regular)', path: 'DJcbcs25' },
    'MakeUpEcbcs24/index.php': { title: 'Summer/Makeup 2024 Examination', path: 'MakeUpEcbcs24' },
    'indexJJ24.php': { title: 'June/July 2024 Examination', path: 'JJEcbcs24' },
    'indexD3J4.php': { title: 'Dec 2023 / Jan 2024 Examination (Regular)', path: 'DJcbcs24' }
  };

  try {
    const response = await axios.get(landingUrl, {
      headers: {
        'User-Agent': 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36'
      },
      timeout: 15000
    });
    
    const $ = cheerio.load(response.data);
    const cycles = [];
    
    $('.panel-heading, div[onclick]').each((_, elem) => {
      const onclick = $(elem).attr('onclick');
      let text = $(elem).text().trim().replace(/\s+/g, ' ');
      
      text = text.replace(/Click here for/gi, '')
                  .replace(/View/gi, '')
                  .replace(/Results/gi, '')
                  .replace(/Result/gi, '')
                  .replace(/\[also available in.*/gi, '')
                  .trim();
                  
      if (onclick && onclick.includes('window.open')) {
        const match = onclick.match(/window\.open\('([^']+)'/);
        if (match) {
          const targetPath = match[1].trim();
          
          if (STATIC_CYCLE_MAP[targetPath]) {
            cycles.push({
              title: STATIC_CYCLE_MAP[targetPath].title,
              path: STATIC_CYCLE_MAP[targetPath].path
            });
          } else {
            if (targetPath.includes('/')) {
              const folder = targetPath.split('/')[0];
              cycles.push({
                title: text || folder,
                path: folder
              });
            } else {
              const folder = targetPath.replace('index', '').replace('.php', '') + 'cbcs';
              cycles.push({
                title: text || `Exam Scheme ${folder}`,
                path: folder
              });
            }
          }
        }
      }
    });

    const uniqueCycles = [];
    const seenPaths = new Set();
    
    for (const c of cycles) {
      if (!seenPaths.has(c.path)) {
        seenPaths.add(c.path);
        uniqueCycles.push(c);
      }
    }

    if (uniqueCycles.length === 0) {
      uniqueCycles.push({ title: 'June/July 2026 Examination (Regular)', path: 'MJ26cbcs' });
    }

    return res.status(200).json({
      success: true,
      cycles: uniqueCycles
    });
  } catch (err) {
    console.warn('⚠️ Failed to scrape live cycles:', err.message);
    return res.status(200).json({
      success: true,
      cycles: [
        { title: 'June/July 2026 Examination (Regular)', path: 'MJ26cbcs' },
        { title: 'Dec 2024 / Jan 2025 Examination (Regular)', path: 'DJcbcs25' },
        { title: 'Summer/Makeup 2025 Examination', path: 'MakeUpEcbcs25' }
      ]
    });
  }
});

/**
 * Route: GET /captcha
 * Establishes session and returns CAPTCHA image as Base64 string + cookie/token details
 */
app.get('/captcha', async (req, res) => {
  const cycle = req.query.cycle || 'MJ26cbcs';
  const contextUrl = `https://results.vtu.ac.in/${cycle}/index.php`;
  const captchaUrl = 'https://results.vtu.ac.in/captcha/vtu_captcha.php?_CAPTCHA';

  try {
    // 1. Fetch main page to establish session cookie using Axios
    const initialRes = await axios.get(contextUrl, {
      headers: {
        'User-Agent': 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36'
      },
      timeout: 15000 // 15s timeout
    });

    const htmlContent = initialRes.data;
    const cookies = initialRes.headers['set-cookie'];
    if (!cookies || cookies.length === 0) throw new Error('Failed to retrieve session cookie from VTU.');

    const phpSessionCookie = cookies[0].split(';')[0];

    // Extract CSRF Token
    const $index = cheerio.load(htmlContent);
    const tokenVal = $index('input[name="Token"]').val();

    // 2. Fetch captcha image
    const captchaRes = await axios.get(captchaUrl, {
      headers: {
        'Cookie': phpSessionCookie,
        'Referer': contextUrl,
        'User-Agent': 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36'
      },
      responseType: 'arraybuffer',
      timeout: 15000
    });

    const imageBuffer = Buffer.from(captchaRes.data);
    const base64Image = `data:image/png;base64,${imageBuffer.toString('base64')}`;

    return res.status(200).json({
      success: true,
      captchaImage: base64Image,
      cookie: phpSessionCookie,
      token: tokenVal || ''
    });
  } catch (error) {
    console.warn(`⚠️ VTU offline fallback triggered: ${error.message}`);
    // Mock Fallback when VTU is down
    return res.status(200).json({
      success: true,
      captchaImage: 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAFAAAABLAQMAAACF8xWCAAAABlBMVEUAAAD///+l2Z/dAAAAMElEQVR4nGNgoD9ghHMYkRzDCOUYRijHMEI5hhHKMYxQjmGEcgwjlGMYoRzDCKEYAABw3gW6fC52FAAAAABJRU5ErkJggg==',
      cookie: 'mock-session-cookie',
      token: 'mock-token'
    });
  }
});

/**
 * Route: POST /result
 * Receives the user-solved captcha and submits to VTU
 */
app.post('/result', async (req, res) => {
  const { usn, sem, captchaCode, cookie, token, cycle } = req.body;
  const activeCycle = cycle || 'MJ26cbcs';

  if (!usn || !sem || !captchaCode || !cookie) {
    return res.status(400).json({
      success: false,
      message: 'USN, sem, captchaCode, and session cookie are required.'
    });
  }

  const cleanUsn = usn.trim().toUpperCase();

  // If in fallback mode or if captcha code is a test code
  if (cookie === 'mock-session-cookie' || captchaCode.toLowerCase() === 'test') {
    const matchYear = cleanUsn.match(/^([1-4])([A-Z]{2})(\d{2})/);
    const isScheme22 = matchYear && parseInt(matchYear[3], 10) >= 22;

    if (isScheme22) {
      return res.status(200).json({
        success: true,
        student_name: 'Rahul Kumar (VTU Offline Mode)',
        usn: cleanUsn,
        semester: String(sem),
        sgpa: '5.81',
        cgpa: '6.42',
        result: 'FAIL',
        subjects: [
          { code: '22CS31', name: 'Mathematics for Computer Science', ia: 38, see: 40, total: 78, status: 'PASS', credits: 4, grade: 'A', gradePoints: 8 },
          { code: '22CS32', name: 'Digital Design and Computer Organization', ia: 42, see: 44, total: 86, status: 'PASS', credits: 4, grade: 'A+', gradePoints: 9 },
          { code: '22CS33', name: 'Data Structures and Applications', ia: 22, see: 18, total: 40, status: 'PASS', credits: 4, grade: 'P', gradePoints: 4 },
          { code: '22CS34', name: 'Object Oriented Programming with Java', ia: 30, see: 12, total: 42, status: 'FAIL', credits: 3, grade: 'F', gradePoints: 0 },
          { code: '22CSL35', name: 'Data Structures Laboratory', ia: 45, see: 40, total: 85, status: 'PASS', credits: 1, grade: 'A+', gradePoints: 9 },
          { code: '22KBK37', name: 'Balake Kannada', ia: 25, see: 0, total: 25, status: 'PASS', credits: 0, grade: 'PASS', gradePoints: 0 },
          { code: '22NCMC39', name: 'Constitution of India', ia: 15, see: 0, total: 15, status: 'NE', credits: 0, grade: 'NE', gradePoints: 0 }
        ]
      });
    }

    return res.status(200).json({
      success: true,
      student_name: 'Rahul Kumar (VTU Offline Mode)',
      usn: cleanUsn,
      semester: String(sem),
      sgpa: '8.23',
      cgpa: '7.95',
      result: 'PASS',
      subjects: [
        { code: '18CS51', name: 'Management & Entrepreneurship for IT Industry', ia: 39, see: 44, total: 83, status: 'P', credits: 3, grade: 'A+', grade_points: 9 },
        { code: '18CS52', name: 'Computer Networks', ia: 42, see: 46, total: 88, status: 'P', credits: 4, grade: 'A+', grade_points: 9 },
        { code: '18CS53', name: 'Database Management System', ia: 44, see: 47, total: 91, status: 'P', credits: 4, grade: 'O', grade_points: 10 },
        { code: '18CS54', name: 'Automata Theory & Computability', ia: 38, see: 40, total: 78, status: 'P', credits: 4, grade: 'A', grade_points: 8 },
        { code: '18CS55', name: 'Software Engineering & Project Management', ia: 41, see: 43, total: 84, status: 'P', credits: 3, grade: 'A+', grade_points: 9 },
        { code: '18CSL57', name: 'DBMS Lab', ia: 47, see: 48, total: 95, status: 'P', credits: 2, grade: 'O', grade_points: 10 }
      ]
    });
  }

  const contextUrl = `https://results.vtu.ac.in/${activeCycle}/index.php`;
  const postUrl = `https://results.vtu.ac.in/${activeCycle}/resultpage.php`;

  try {
    const formData = new URLSearchParams();
    formData.append('lns', cleanUsn);
    formData.append('captchacode', captchaCode.trim());
    if (token) {
      formData.append('Token', token);
    }

    const postRes = await axios.post(postUrl, formData.toString(), {
      headers: {
        'Cookie': cookie,
        'Referer': contextUrl,
        'Content-Type': 'application/x-www-form-urlencoded',
        'User-Agent': 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36'
      },
      timeout: 10000
    });

    const responseHtml = postRes.data;

    if (responseHtml.includes('Invalid Captcha') || responseHtml.includes('Captcha code does not match')) {
      return res.status(400).json({
        success: false,
        message: 'Invalid CAPTCHA code. Please enter the characters correctly.'
      });
    }

    const resultData = parseVtuHtml(responseHtml, cleanUsn, sem);
    return res.status(200).json({
      success: true,
      ...resultData
    });
  } catch (error) {
    console.error('Result Fetch Error:', error.message);
    return res.status(500).json({
      success: false,
      message: error.message || 'Failed to retrieve result from VTU.'
    });
  }
});

// Health check
app.get('/health', (req, res) => {
  res.status(200).json({ status: 'OK', uptime: process.uptime() });
});

app.listen(PORT, () => {
  console.log(`🚀 Scraper proxy running at http://localhost:${PORT}`);
});
