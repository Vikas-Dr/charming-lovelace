import { useEffect, useState } from 'react';
import { useSearchParams, Link } from 'react-router-dom';
import ResultCard from '../components/ResultCard';
import MarksTable from '../components/MarksTable';
import ErrorMessage from '../components/ErrorMessage';
import { SkeletonResultCard, SkeletonMarksTable, SkeletonMarksVisualizer } from '../components/SkeletonLoader';
import SearchBar from '../components/SearchBar';
import MarksVisualizer from '../components/MarksVisualizer';
import { isResultPinned, togglePinResult } from '../components/ResultComparer';
import { saveToHistory } from '../components/ResultHistoryTracker';
import { useResultData } from '../hooks/useResultData';
import { getBranchFromUSN, getYearFromUSN } from '../utils/format';
import './ResultPage.css';

export default function ResultPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const initialUsn = searchParams.get('usn') || '';
  const initialSem = searchParams.get('sem') || '';
  const initialCycle = searchParams.get('cycle') || '';

  const {
    data,
    loading,
    error,
    captcha,
    captchaLoading,
    captchaError,
    cycles,
    cyclesLoading,
    cyclesError,
    fetchResult,
    loadCaptcha,
    reset
  } = useResultData();

  const [isPinned, setIsPinned] = useState(false);

  // Load CAPTCHA session on component mount with the selected cycle
  useEffect(() => {
    loadCaptcha(initialCycle);
  }, [loadCaptcha, initialCycle]);

  // Synchronize pinned state and trigger history save once student data loads
  useEffect(() => {
    if (data) {
      setIsPinned(isResultPinned(data.usn, data.semester));
      saveToHistory({
        usn: data.usn,
        name: data.studentName,
        semester: data.semester,
        sgpa: data.sgpa,
        cycle: initialCycle
      });
    }
  }, [data, initialCycle]);

  const handleSearch = ({ usn, semester, captchaCode, cookie, token, cycle }) => {
    const activeCycle = cycle || initialCycle;
    // Update query params in URL
    setSearchParams({ usn, sem: semester, cycle: activeCycle });
    // Fetch result
    fetchResult({ usn, semester, captchaCode, cookie, token, cycle: activeCycle });
  };

  const handlePinToggle = () => {
    if (data) {
      if (!isPinned) {
        // Check if already at capacity before toggling
        try {
          const pinned = JSON.parse(localStorage.getItem('vtu_pinned_results') || '[]');
          if (pinned.length >= 3) {
            alert('You can pin a maximum of 3 students for comparison. Remove one first.');
            return;
          }
        } catch { /* ignore */ }
      }
      const newState = togglePinResult(data);
      if (newState !== false) setIsPinned(newState);
    }
  };

  const branch = getBranchFromUSN(data?.usn || initialUsn);
  const year = getYearFromUSN(data?.usn || initialUsn);

  return (
    <div className="result-page">
      <div className="container result-page__inner">

        {/* Breadcrumb */}
        <nav className="result-page__breadcrumb" aria-label="Breadcrumb">
          <Link to="/" className="result-page__breadcrumb-link">← Back to Home</Link>
          {(data?.usn || initialUsn) && (
            <>
              <span className="result-page__breadcrumb-sep" aria-hidden="true">/</span>
              <span className="mono result-page__breadcrumb-usn">{data?.usn || initialUsn}</span>
            </>
          )}
        </nav>

        {/* Meta info about USN */}
        {(data?.usn || initialUsn) && (
          <div className="result-page__meta fade-in">
            {branch && <span className="result-page__meta-tag">{branch}</span>}
            {year && <span className="result-page__meta-tag">Admitted {year}</span>}
            {initialSem && <span className="result-page__meta-tag">Semester {initialSem}</span>}
          </div>
        )}

        {/* Search Bar / Input (Always visible or toggleable, here pre-filled) */}
        {!data && !loading && (
          <div className="result-page__search-container">
            <h1 className="result-page__title">VTU Result Portal</h1>
            <p className="result-page__sub">Solve the CAPTCHA to check student semester grades.</p>
            <SearchBar
              onSearch={handleSearch}
              loading={loading}
              captcha={captcha}
              onRefreshCaptcha={() => loadCaptcha(initialCycle)}
              initialUsn={initialUsn}
              initialSem={initialSem}
              initialCycle={initialCycle}
              captchaLoading={captchaLoading}
              captchaError={captchaError}
              cycles={cycles}
              cyclesLoading={cyclesLoading}
              cyclesError={cyclesError}
            />
          </div>
        )}

        {/* Loading state - contextual skeletons */}
        {loading && (
          <div className="result-page__loading fade-in-up">
            <SkeletonResultCard />
            <SkeletonMarksTable />
            <SkeletonMarksVisualizer />
          </div>
        )}

        {/* Error state */}
        {error && !loading && (
          <div className="result-page__error-container">
            <ErrorMessage message={error} onRetry={() => loadCaptcha(initialCycle)} />
            <div style={{ marginTop: '1.5rem' }}>
              <SearchBar
                onSearch={handleSearch}
                loading={loading}
                captcha={captcha}
                onRefreshCaptcha={() => loadCaptcha(initialCycle)}
                initialUsn={initialUsn}
                initialSem={initialSem}
                initialCycle={initialCycle}
                captchaLoading={captchaLoading}
                captchaError={captchaError}
                cycles={cycles}
                cyclesLoading={cyclesLoading}
                cyclesError={cyclesError}
              />
            </div>
          </div>
        )}

        {/* Result data */}
        {data && !loading && (
          <div className="result-page__results fade-in-up">
            <ResultCard
              studentName={data.studentName}
              usn={data.usn}
              semester={data.semester}
              sgpa={data.sgpa}
              cgpa={data.cgpa}
              resultStatus={data.resultStatus}
              totalCredits={data.totalCredits}
              earnedCredits={data.earnedCredits}
            />

            <section className="result-page__section">
              <h2 className="result-page__section-title">📄 Semester Grade Sheet</h2>
              <MarksTable subjects={data.subjects} />
            </section>

            <section className="result-page__section">
              <h2 className="result-page__section-title">📊 Marks Analysis & Visualizations</h2>
              <MarksVisualizer subjects={data.subjects} />
            </section>

            <section className="result-page__section">
              <h2 className="result-page__section-title">⚔️ Actions & Student Comparisons</h2>
              {/* Actions */}
              <div className="result-page__actions">
                <button
                  id="print-result-btn"
                  type="button"
                  className="btn btn-secondary"
                  onClick={() => window.print()}
                  aria-label="Print result"
                >
                  🖨️ Print Result
                </button>
                <button
                  type="button"
                  className={`btn ${isPinned ? 'btn-primary' : 'btn-secondary'}`}
                  onClick={handlePinToggle}
                  aria-label={isPinned ? 'Remove from comparison' : 'Pin for comparison'}
                >
                  {isPinned ? '📌 Pinned for Compare' : '📌 Pin for Compare'}
                </button>
                <button
                  type="button"
                  className="btn btn-secondary"
                  onClick={() => reset(initialCycle)}
                >
                  🔍 Check Another Result
                </button>
              </div>

              {/* Link to Compare Page */}
              <div className="result-page__compare-cta">
                <Link to="/compare" className="btn btn-secondary">
                  ⚔️ View Comparison Dashboard
                </Link>
              </div>
            </section>

            {/* Official link */}
            <p className="result-page__official-note">
              ⚠️ Always verify on the official portal:{' '}
              <a
                href="https://results.vtu.ac.in"
                target="_blank"
                rel="noopener noreferrer"
              >
                results.vtu.ac.in
              </a>
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
