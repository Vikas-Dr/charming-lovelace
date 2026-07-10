import { Link } from 'react-router-dom';
import ResultComparer from '../components/ResultComparer';
import './ComparePage.css';

export default function ComparePage() {
  return (
    <div className="compare-page">
      <div className="container compare-page__inner">

        {/* Breadcrumb */}
        <nav className="compare-page__breadcrumb" aria-label="Breadcrumb">
          <Link to="/" className="compare-page__breadcrumb-link">← Back to Home</Link>
          <span className="compare-page__breadcrumb-sep" aria-hidden="true">/</span>
          <span className="compare-page__breadcrumb-current">Compare Students</span>
        </nav>

        {/* Page Header */}
        <header className="compare-page__header">
          <div className="compare-page__header-icon" aria-hidden="true">⚔️</div>
          <div>
            <h1 className="compare-page__title">Student Comparison Dashboard</h1>
            <p className="compare-page__subtitle">
              Pin up to <strong>3 students</strong> from their result pages to compare their SGPA, CGPA, and semester performance side-by-side.
            </p>
          </div>
        </header>

        {/* How to use */}
        <div className="compare-page__tip card">
          <span className="compare-page__tip-icon">💡</span>
          <p>
            Go to any student's result, click <strong>📌 Pin for Compare</strong>, then come back here to view the comparison dashboard.
          </p>
        </div>

        {/* Comparer */}
        <ResultComparer />

        {/* CTA to search */}
        <div className="compare-page__cta">
          <Link to="/result" className="btn btn-primary">
            🔍 Search Another Student
          </Link>
        </div>

      </div>
    </div>
  );
}
