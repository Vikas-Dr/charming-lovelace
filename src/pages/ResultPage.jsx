import { useEffect } from 'react';
import { useSearchParams, Link } from 'react-router-dom';
import ResultCard from '../components/ResultCard';
import MarksTable from '../components/MarksTable';
import LoadingSpinner from '../components/LoadingSpinner';
import ErrorMessage from '../components/ErrorMessage';
import SearchBar from '../components/SearchBar';
import { useResultData } from '../hooks/useResultData';
import { getBranchFromUSN, getYearFromUSN } from '../utils/format';
import './ResultPage.css';

export default function ResultPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const usn = searchParams.get('usn') || '';
  const semester = searchParams.get('sem') || '';

  const { data, loading, error, fetchResult, reset } = useResultData();

  // Fetch result when page loads with valid params
  useEffect(() => {
    if (usn && semester) {
      fetchResult({ usn, semester });
    }
  }, [usn, semester, fetchResult]);

  const handleNewSearch = ({ usn: newUsn, semester: newSem }) => {
    reset();
    setSearchParams({ usn: newUsn, sem: newSem });
  };

  const handleRetry = () => {
    if (usn && semester) fetchResult({ usn, semester });
  };

  const branch = getBranchFromUSN(usn);
  const year = getYearFromUSN(usn);

  return (
    <div className="result-page">
      <div className="container result-page__inner">

        {/* Breadcrumb */}
        <nav className="result-page__breadcrumb" aria-label="Breadcrumb">
          <Link to="/" className="result-page__breadcrumb-link">← Back to Home</Link>
          {usn && (
            <>
              <span className="result-page__breadcrumb-sep" aria-hidden="true">/</span>
              <span className="mono result-page__breadcrumb-usn">{usn}</span>
            </>
          )}
        </nav>

        {/* Meta info about USN */}
        {usn && (
          <div className="result-page__meta fade-in">
            {branch && <span className="result-page__meta-tag">{branch}</span>}
            {year && <span className="result-page__meta-tag">Admitted {year}</span>}
            {semester && <span className="result-page__meta-tag">Semester {semester}</span>}
          </div>
        )}

        {/* Loading state */}
        {loading && <LoadingSpinner message="Fetching your VTU results..." />}

        {/* Error state */}
        {error && !loading && (
          <ErrorMessage message={error} onRetry={handleRetry} />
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
            />

            <MarksTable subjects={data.subjects} />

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
              <Link to="/" className="btn btn-secondary">
                🔍 Check Another Result
              </Link>
            </div>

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

        {/* No params state — show search form */}
        {!usn && !loading && !error && (
          <div className="result-page__no-params">
            <h1 className="result-page__no-params-title">Check VTU Result</h1>
            <p className="result-page__no-params-sub">Enter your USN and semester below.</p>
            <SearchBar onSearch={handleNewSearch} loading={loading} />
          </div>
        )}
      </div>
    </div>
  );
}
