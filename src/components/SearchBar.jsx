import { useState, useEffect, useRef } from 'react';
import { validateUSN } from '../services/vtuApi';
import { parseUSN } from '../utils/format';
import VTU_COLLEGE_CODES from '../utils/vtuCollegeCodes';
import './SearchBar.css';

const SEMESTERS = [
  { value: '1', label: '1st Semester' },
  { value: '2', label: '2nd Semester' },
  { value: '3', label: '3rd Semester' },
  { value: '4', label: '4th Semester' },
  { value: '5', label: '5th Semester' },
  { value: '6', label: '6th Semester' },
  { value: '7', label: '7th Semester' },
  { value: '8', label: '8th Semester' },
];

const autoSelectCycle = (currentUsn, currentSem, availableCycles) => {
  if (!currentUsn || !currentSem || availableCycles.length === 0) return null;
  
  // Extract joining year from USN (e.g. 1VT22CS001 -> 22 -> 2022)
  const match = currentUsn.match(/^[0-9]{1,2}[A-Z]{2}([0-9]{2})[A-Z]{2}[0-9]{3}$/i);
  if (!match) return null;
  
  const joiningYear = parseInt(match[1], 10); // e.g. 22
  const semNum = parseInt(currentSem, 10);
  
  // Compute exam year and season
  const isEven = semNum % 2 === 0;
  const examYearShort = isEven 
    ? joiningYear + (semNum / 2) 
    : joiningYear + Math.floor((semNum - 1) / 2); // e.g. 22 + 2 = 24 for Sem 5
    
  const targetYearStr = String(examYearShort); // e.g. "24"
  const nextYearStr = String(examYearShort + 1); // e.g. "25" (for DJ24/25 exams)
  const targetSeason = isEven ? 'summer' : 'winter'; 
  
  let bestCycle = null;
  let maxScore = -1;
  
  availableCycles.forEach((c) => {
    let score = 0;
    const pathLower = c.path.toLowerCase();
    const titleLower = c.title.toLowerCase();
    
    // Check year matching (e.g., "24" or "2024" or "25" or "2025")
    const fullYear = 2000 + examYearShort;
    const nextFullYear = fullYear + 1;
    
    if (pathLower.includes(targetYearStr) || titleLower.includes(String(fullYear))) {
      score += 10;
    }
    
    // For winter exams, the folder title/path often lists the next year (e.g. DJcbcs25 for Dec 2024 exams)
    if (!isEven && (pathLower.includes(nextYearStr) || titleLower.includes(String(nextFullYear)))) {
      score += 8;
    }
    
    // Check season keywords
    if (isEven) {
      // Even semester -> Summer (June/July/MJ/JJ)
      if (pathLower.startsWith('mj') || pathLower.startsWith('jj') || titleLower.includes('june') || titleLower.includes('july') || titleLower.includes('summer')) {
        score += 5;
      }
    } else {
      // Odd semester -> Winter (Dec/Jan/DJ/ND/Jan)
      if (pathLower.startsWith('dj') || pathLower.startsWith('nd') || titleLower.includes('dec') || titleLower.includes('jan') || titleLower.includes('winter')) {
        score += 5;
      }
    }
    
    // Filter out revaluation (RV) cycles if we want regular results first
    if (!pathLower.includes('rv') && !titleLower.includes('reval') && !titleLower.includes('revaluation')) {
      score += 2;
    }

    if (score > maxScore) {
      maxScore = score;
      bestCycle = c.path;
    }
  });
  
  return bestCycle;
};

export default function SearchBar({
  onSearch,
  loading,
  captcha,
  onRefreshCaptcha,
  initialUsn = '',
  initialSem = '',
  initialCycle = '',
  captchaLoading = false,
  captchaError = null,
  cycles = [],
  cyclesLoading = false,
  cyclesError = null
}) {
  const [usn, setUsn] = useState(initialUsn);
  const [semester, setSemester] = useState(initialSem);
  const [cycle, setCycle] = useState(initialCycle);
  const [captchaCode, setCaptchaCode] = useState('');
  const [usnError, setUsnError] = useState('');
  const [usnInfo, setUsnInfo] = useState(null); // decoded USN preview
  const captchaInputRef = useRef(null);

  // Auto-focus captcha input when image loads
  useEffect(() => {
    if (captcha && !captchaLoading && !captchaError && captchaInputRef.current) {
      const timer = setTimeout(() => captchaInputRef.current?.focus(), 150);
      return () => clearTimeout(timer);
    }
  }, [captcha, captchaLoading, captchaError]);

  // Auto-select correct exam cycle based on USN batch and requested Semester
  useEffect(() => {
    const matchedPath = autoSelectCycle(usn, semester, cycles);
    if (matchedPath) {
      setCycle(matchedPath);
    }
  }, [usn, semester, cycles]);

  // Keep state synchronized with props
  useEffect(() => {
    if (initialCycle) {
      setCycle(initialCycle);
    }
  }, [initialCycle]);

  // Set default cycle path once cycles load if no initial cycle is selected
  useEffect(() => {
    if (!cycle && cycles.length > 0) {
      setCycle(cycles[0].path);
    }
  }, [cycles, cycle]);

  const handleUsnChange = (e) => {
    const val = e.target.value.toUpperCase();
    setUsn(val);

    // Live validation
    if (val.length === 10) {
      try {
        validateUSN(val);
        setUsnError('');
        const parsed = parseUSN(val);
        setUsnInfo({ ...parsed, collegeKnown: true });
      } catch (err) {
        setUsnError(err.message);
        setUsnInfo(null);
      }
    } else {
      setUsnError('');
      setUsnInfo(null);
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();

    try {
      validateUSN(usn);
    } catch (err) {
      setUsnError(err.message);
      return;
    }

    if (!semester || (captcha && !captchaCode)) return;

    onSearch({
      usn: usn.trim().toUpperCase(),
      semester,
      captchaCode,
      cookie: captcha?.cookie,
      token: captcha?.token,
      cycle
    });
  };

  const isFormValid = usn.trim().length > 0 && semester && (!captcha || captchaCode.trim().length > 0) && !usnError;

  return (
    <form
      className="search-bar card"
      onSubmit={handleSubmit}
      noValidate
      aria-label="Result search form"
    >
      <div className="search-bar__fields">
        <div className="search-bar__field">
          <label htmlFor="usn-input" className="search-bar__label">
            University Seat Number (USN)
          </label>
          <input
            id="usn-input"
            type="text"
            className="input mono"
            placeholder="e.g. 1VT22CS001"
            value={usn}
            onChange={handleUsnChange}
            maxLength={10}
            autoComplete="off"
            autoCapitalize="characters"
            spellCheck={false}
            aria-required="true"
            aria-describedby={usnError ? 'usn-error' : 'usn-hint'}
            aria-invalid={!!usnError}
          />
          {usnError ? (
            <p id="usn-error" className="search-bar__error" role="alert">{usnError}</p>
          ) : (
            <p id="usn-hint" className="search-bar__hint">Format: 1VT22CS001</p>
          )}

          {/* Live USN decode preview */}
          {usnInfo && (
            <div
              className="search-bar__usn-preview search-bar__usn-preview--known"
              role="status"
              aria-live="polite"
            >
              <span className="search-bar__usn-preview-icon">🏫</span>
              <div className="search-bar__usn-preview-details">
                <span className="search-bar__usn-preview-college">{usnInfo.collegeName}</span>
                <div className="search-bar__usn-preview-chips">
                  <span className="usn-chip usn-chip--region">📍 {usnInfo.region}</span>
                  <span className="usn-chip usn-chip--branch">🎓 {usnInfo.branch}</span>
                  <span className="usn-chip usn-chip--year">📅 {usnInfo.admitYear}</span>
                  <span className="usn-chip usn-chip--roll">🔢 Roll {usnInfo.rollNumber}</span>
                </div>
              </div>
            </div>
          )}
        </div>

        <div className="search-bar__field">
          <label htmlFor="semester-select" className="search-bar__label">
            Semester
          </label>
          <select
            id="semester-select"
            className="input"
            value={semester}
            onChange={(e) => setSemester(e.target.value)}
            aria-required="true"
          >
            <option value="" disabled>Select Semester</option>
            {SEMESTERS.map((sem) => (
              <option key={sem.value} value={sem.value}>
                {sem.label}
              </option>
            ))}
          </select>
        </div>

        <div className="search-bar__field">
          <label htmlFor="cycle-select" className="search-bar__label">
            Exam Cycle
          </label>
          <select
            id="cycle-select"
            className="input"
            value={cycle}
            onChange={(e) => setCycle(e.target.value)}
            disabled={cyclesLoading}
            aria-required="true"
          >
            {cyclesLoading && <option value="">Loading exam cycles...</option>}
            {cyclesError && <option value="">⚠️ Error loading cycles</option>}
            {!cyclesLoading && cycles.map((c) => (
              <option key={c.path} value={c.path}>
                {c.title}
              </option>
            ))}
            {!cyclesLoading && cycles.length === 0 && (
              <option value="MJ26cbcs">June/July 2026 Examination (Regular)</option>
            )}
          </select>
        </div>
      </div>

      {/* Captcha Section */}
      {(captcha || captchaLoading || captchaError) && (
        <div className="search-bar__captcha-section">
          {captchaLoading && (
            <div className="search-bar__captcha-status search-bar__captcha-status--loading">
              <span className="spinner search-bar__spinner-inline" />
              Loading CAPTCHA session...
            </div>
          )}
          {captchaError && (
            <div className="search-bar__captcha-status text-fail" style={{ gridColumn: '1 / -1', padding: '0.5rem 0' }}>
              ⚠️ Failed to load CAPTCHA image. 
              <button type="button" className="btn btn-secondary" style={{ marginLeft: '1rem', padding: '0.25rem 0.5rem', fontSize: '0.8rem' }} onClick={onRefreshCaptcha}>
                Retry
              </button>
            </div>
          )}
          {!captchaLoading && !captchaError && captcha && (
            <>
              <div className="search-bar__captcha-display">
                <img
                  src={captcha.captchaImage}
                  alt="VTU CAPTCHA Code"
                  className="search-bar__captcha-image"
                />
                <button
                  type="button"
                  className="btn btn-secondary search-bar__captcha-refresh"
                  onClick={onRefreshCaptcha}
                  title="Refresh Captcha"
                  aria-label="Refresh Captcha Image"
                >
                  🔄
                </button>
              </div>
              <div className="search-bar__field">
                <label htmlFor="captcha-input" className="search-bar__label">
                  Enter CAPTCHA Code
                </label>
                <input
                  id="captcha-input"
                  ref={captchaInputRef}
                  type="text"
                  className="input mono search-bar__captcha-input"
                  placeholder="Case-sensitive code"
                  value={captchaCode}
                  onChange={(e) => setCaptchaCode(e.target.value)}
                  maxLength={10}
                  autoComplete="off"
                  spellCheck={false}
                  aria-required="true"
                />
                <p className="search-bar__captcha-hint">
                  Code is case-sensitive — enter exactly as shown
                </p>
              </div>
            </>
          )}
        </div>
      )}

      <button
        id="get-result-btn"
        type="submit"
        className="btn btn-primary search-bar__submit"
        disabled={!isFormValid || loading}
        aria-busy={loading}
      >
        {loading ? (
          <>
            <span className="spinner" aria-hidden="true" style={{ width: '1.2rem', height: '1.2rem', borderWidth: '2px' }} />
            Fetching...
          </>
        ) : (
          <>
            🔍 Get Result
          </>
        )}
      </button>
    </form>
  );
}
