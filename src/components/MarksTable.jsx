import './MarksTable.css';

function getStatusBadgeClass(status) {
  if (status === 'P' || status === 'PASS') return 'badge-pass';
  if (status === 'F' || status === 'FAIL') return 'badge-fail';
  if (status === 'A' || status === 'ABSENT') return 'badge-absent';
  return '';
}

function getStatusLabel(status) {
  if (status === 'P') return 'Pass';
  if (status === 'F') return 'Fail';
  if (status === 'A') return 'Absent';
  return status;
}

function getGradeColor(grade) {
  const gradeColors = {
    'O': '#fbbf24', 'A+': '#34d399', 'A': '#60a5fa',
    'B+': '#a78bfa', 'B': '#94a3b8', 'C': '#94a3b8',
    'P': '#94a3b8', 'F': '#f87171',
  };
  return gradeColors[grade] || 'var(--color-muted)';
}

export default function MarksTable({ subjects }) {
  if (!subjects || subjects.length === 0) {
    return (
      <div className="marks-table__empty card">
        <p>No subject data available.</p>
      </div>
    );
  }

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
              <th scope="col" className="text-center">Grade</th>
              <th scope="col" className="text-center">Status</th>
            </tr>
          </thead>
          <tbody>
            {subjects.map((subject, index) => (
              <tr
                key={subject.code || index}
                className={`marks-table__row ${subject.status === 'F' ? 'marks-table__row--fail' : ''}`}
              >
                <td className="text-muted">{index + 1}</td>
                <td className="mono">{subject.code}</td>
                <td className="marks-table__subject-name">{subject.name}</td>
                <td className="text-center">
                  <span className={subject.ia < 20 ? 'text-fail' : ''}>{subject.ia}</span>
                  <span className="text-subtle">/50</span>
                </td>
                <td className="text-center">
                  <span className={subject.see < 20 ? 'text-fail' : ''}>{subject.see}</span>
                  <span className="text-subtle">/50</span>
                </td>
                <td className="text-center marks-table__total">
                  <strong>{subject.total}</strong>
                  <span className="text-subtle">/100</span>
                </td>
                <td className="text-center">
                  <span
                    className="marks-table__grade"
                    style={{ color: getGradeColor(subject.grade) }}
                    aria-label={`Grade: ${subject.grade}`}
                  >
                    {subject.grade}
                  </span>
                </td>
                <td className="text-center">
                  <span
                    className={`badge ${getStatusBadgeClass(subject.status)}`}
                    aria-label={`Status: ${getStatusLabel(subject.status)}`}
                  >
                    {getStatusLabel(subject.status)}
                  </span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="marks-table__legend">
        <span><strong>IA</strong> — Internal Assessment (max 50)</span>
        <span><strong>SEE</strong> — Semester End Exam (max 50)</span>
        <span><strong>Pass</strong> — ≥ 40% in each component</span>
      </div>
    </section>
  );
}
