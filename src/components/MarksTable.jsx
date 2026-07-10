import './MarksTable.css';



function getResultBadgeClass(result) {
  const clean = (result || '').toUpperCase();
  if (clean === 'PASS' || clean === 'P') return 'badge-pass';
  if (clean === 'FAIL' || clean === 'F') return 'badge-fail';
  if (clean === 'NE') return 'badge-absent';
  return '';
}

function getResultLabel(result) {
  const clean = (result || '').toUpperCase();
  if (clean === 'PASS' || clean === 'P') return 'PASS';
  if (clean === 'FAIL' || clean === 'F') return 'FAIL';
  return clean; // will return 'NE' or others directly
}

export default function MarksTable({ subjects }) {
  if (!subjects || subjects.length === 0) {
    return (
      <div className="marks-table__empty card">
        <p>No subject data available.</p>
      </div>
    );
  }

  // Calculate summary values
  let totalIa = 0;
  let totalSee = 0;
  let totalScore = 0;
  let totalCredits = 0;
  let totalWeightedGp = 0;
  let calculationCredits = 0;

  for (const sub of subjects) {
    totalIa += sub.ia || 0;
    totalSee += sub.see || 0;
    totalScore += sub.total || 0;
    totalCredits += sub.credits || 0;

    if (sub.credits > 0) {
      totalWeightedGp += sub.credits * (sub.gradePoints || 0);
      calculationCredits += sub.credits;
    }
  }

  const calculatedSgpa = calculationCredits > 0 ? (totalWeightedGp / calculationCredits).toFixed(2) : '0.00';

  return (
    <section className="marks-table-wrapper card" aria-labelledby="marks-table-caption">
      <div className="marks-table__scroll">
        <table className="marks-table">
          <caption id="marks-table-caption" className="marks-table__caption">
            Subject-wise Marks
          </caption>
          <thead>
            <tr>
              <th scope="col">#</th>
              <th scope="col">Subject Code</th>
              <th scope="col">Subject Name</th>
              <th scope="col" className="text-center">IA</th>
              <th scope="col" className="text-center">SEE</th>
              <th scope="col" className="text-center">Total</th>
              <th scope="col" className="text-center">Credits</th>
              <th scope="col" className="text-center">Result</th>
            </tr>
          </thead>
          <tbody>
            {subjects.map((subject, index) => (
              <tr
                key={subject.code || index}
                className={`marks-table__row ${subject.status === 'FAIL' || subject.status === 'NE' ? 'marks-table__row--fail' : ''}`}
              >
                <td className="text-muted">{index + 1}</td>
                <td className="mono">{subject.code}</td>
                <td className="marks-table__subject-name">{subject.name}</td>
                <td className="text-center">
                  <span className={subject.credits === 0 && subject.ia < 20 ? 'text-fail' : ''}>{subject.ia}</span>
                  <span className="text-subtle">/50</span>
                </td>
                <td className="text-center">
                  <span className={subject.credits > 0 && subject.see < 18 ? 'text-fail' : ''}>{subject.see}</span>
                  <span className="text-subtle">/50</span>
                </td>
                <td className="text-center marks-table__total">
                  <strong>{subject.total}</strong>
                  <span className="text-subtle">/100</span>
                </td>
                <td className="text-center mono">{subject.credits}</td>
                <td className="text-center">
                  <span
                    className={`badge ${getResultBadgeClass(subject.status)}`}
                    aria-label={`Result: ${getResultLabel(subject.status)}`}
                  >
                    {getResultLabel(subject.status)}
                  </span>
                </td>
              </tr>
            ))}
          </tbody>
          <tfoot>
            <tr className="marks-table__summary-row">
              <td colSpan="3" className="marks-table__summary-label">Semester Summary</td>
              <td className="text-center"><strong>{totalIa}</strong></td>
              <td className="text-center"><strong>{totalSee}</strong></td>
              <td className="text-center"><strong>{totalScore}</strong></td>
              <td className="text-center">
                <div className="marks-table__credit-progress">
                  <span className="marks-table__credit-count"><strong>{totalCredits}</strong><span className="text-subtle"> / 20</span></span>
                  <div className="marks-table__progress-bar" role="progressbar" aria-valuenow={totalCredits} aria-valuemin="0" aria-valuemax="20">
                    <div
                      className="marks-table__progress-fill"
                      style={{ width: `${Math.min(100, (totalCredits / 20) * 100)}%` }}
                    />
                  </div>
                </div>
              </td>
              <td className="text-center">
                <span className="marks-table__sgpa-badge">
                  SGPA: {calculatedSgpa}
                </span>
              </td>
            </tr>
          </tfoot>
        </table>
      </div>

      <div className="marks-table__legend">
        <span><strong>IA</strong> — Internal Assessment (max 50)</span>
        <span><strong>SEE</strong> — Semester End Exam (max 50)</span>
        <span><strong>Pass</strong> — Regular: SEE ≥ 18 &amp; Total ≥ 40 (NEP) / 45 (Non-NEP) | Non-Credit: IA ≥ 20</span>
      </div>
    </section>
  );
}
