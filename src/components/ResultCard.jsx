import { sgpaToPercentage } from '../utils/format';
import './ResultCard.css';

function getSGPAColor(sgpa) {
  const val = parseFloat(sgpa);
  if (val >= 9.0) return 'sgpa-gold';
  if (val >= 7.5) return 'sgpa-green';
  if (val >= 6.0) return 'sgpa-blue';
  return 'sgpa-red';
}

export default function ResultCard({ studentName, usn, semester, sgpa, cgpa, resultStatus, totalCredits, earnedCredits }) {
  const statusClass = resultStatus === 'PASS' ? 'badge-pass' : resultStatus === 'FAIL' ? 'badge-fail' : 'badge-absent';
  const sgpaColorClass = getSGPAColor(sgpa);

  return (
    <article className="result-card card fade-in-up" aria-label="Student result summary">
      <div className="result-card__header">
        <div className="result-card__student-info">
          <h2 className="result-card__name">{studentName}</h2>
          <p className="result-card__usn mono">{usn}</p>
          <p className="result-card__semester">Semester {semester}</p>
        </div>
        <div className="result-card__status">
          <span className={`badge ${statusClass}`} role="status" aria-label={`Result status: ${resultStatus}`}>
            {resultStatus}
          </span>
        </div>
      </div>

      <div className="result-card__scores">
        <div className={`result-card__score-item result-card__score-item--${sgpaColorClass}`}>
          <span className="result-card__score-label">SGPA</span>
          <span className="result-card__score-value">{sgpa}</span>
        </div>

        {totalCredits !== undefined && (
          <div className="result-card__score-item result-card__score-item--credits">
            <span className="result-card__score-label">Credits (Earned/Total)</span>
            <span className="result-card__score-value">{earnedCredits} / {totalCredits}</span>
          </div>
        )}

        {cgpa && (
          <div className="result-card__score-item">
            <span className="result-card__score-label">CGPA</span>
            <span className="result-card__score-value">{cgpa}</span>
          </div>
        )}
        <div className="result-card__score-item result-card__score-item--percentage">
          <span className="result-card__score-label">Percentage (est.)</span>
          <span className="result-card__score-value">
            {sgpaToPercentage(sgpa)}
          </span>
        </div>
      </div>
    </article>
  );
}
