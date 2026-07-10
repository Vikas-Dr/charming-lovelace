import { useState, useEffect } from 'react';
import './ResultComparer.css';

// Helper to check if a result is already pinned
export function isResultPinned(usn, semester) {
  try {
    const pinned = JSON.parse(localStorage.getItem('vtu_pinned_results') || '[]');
    return pinned.some(
      (item) => item.usn.toUpperCase() === usn.toUpperCase() && String(item.semester) === String(semester)
    );
  } catch {
    return false;
  }
}

// Helper to toggle a result pin state
export function togglePinResult(result) {
  if (!result || !result.usn) return false;
  
  try {
    const pinned = JSON.parse(localStorage.getItem('vtu_pinned_results') || '[]');
    const isPinned = pinned.some(
      (item) => item.usn.toUpperCase() === result.usn.toUpperCase() && String(item.semester) === String(result.semester)
    );

    let updated;
    if (isPinned) {
      updated = pinned.filter(
        (item) => !(item.usn.toUpperCase() === result.usn.toUpperCase() && String(item.semester) === String(result.semester))
      );
    } else {
      // Limit to comparing max 3 students
      if (pinned.length >= 3) {
        return false; // Already at max, do not add
      }
      updated = [...pinned, {
        usn: result.usn.toUpperCase(),
        studentName: result.studentName,
        semester: String(result.semester),
        sgpa: String(result.sgpa),
        cgpa: String(result.cgpa || 'N/A'),
        resultStatus: result.resultStatus,
        subjectsCount: result.subjects ? result.subjects.length : 0,
        subjects: result.subjects || []
      }];
    }
    
    localStorage.setItem('vtu_pinned_results', JSON.stringify(updated));
    return !isPinned; // Return new state (true if pinned, false if unpinned)
  } catch (err) {
    console.error('Error toggling pin:', err);
    return false;
  }
}

export default function ResultComparer() {
  const [pinnedList, setPinnedList] = useState([]);

  useEffect(() => {
    const loadPinned = () => {
      try {
        const stored = JSON.parse(localStorage.getItem('vtu_pinned_results') || '[]');
        setPinnedList(stored);
      } catch (err) {
        console.error(err);
      }
    };
    loadPinned();
    
    window.addEventListener('storage', loadPinned);
    return () => window.removeEventListener('storage', loadPinned);
  }, []);

  const unpinResult = (usn, semester) => {
    const updated = pinnedList.filter(
      (item) => !(item.usn.toUpperCase() === usn.toUpperCase() && String(item.semester) === String(semester))
    );
    localStorage.setItem('vtu_pinned_results', JSON.stringify(updated));
    setPinnedList(updated);
  };

  if (pinnedList.length === 0) {
    return (
      <div className="comparer card fade-in text-center">
        <p className="comparer__empty">No students pinned for comparison yet. Pin results while viewing them to compare side-by-side!</p>
      </div>
    );
  }

  // Draw Comparative SGPA Chart (SVG)
  const drawSgpaChart = () => {
    const width = 450;
    const height = 200;
    const padding = 35;
    
    const colWidth = (width - padding * 2) / pinnedList.length;
    const maxVal = 10;
    const yScale = (height - padding * 2) / maxVal;

    return (
      <svg className="comparer-chart__svg" viewBox={`0 0 ${width} ${height}`} aria-label="SGPA comparisons bar chart">
        {/* Y Axis Guide Lines */}
        {[0, 2.5, 5, 7.5, 10].map((val) => {
          const yPos = height - padding - val * yScale;
          return (
            <g key={val} className="comparer-grid">
              <line x1={padding} y1={yPos} x2={width - padding} y2={yPos} stroke="var(--color-border)" strokeWidth="0.5" strokeDasharray="3 3" />
              <text x={padding - 5} y={yPos + 3} fill="var(--color-muted)" fontSize="8.5" textAnchor="end">{val.toFixed(1)}</text>
            </g>
          );
        })}

        {/* Draw Bars */}
        {pinnedList.map((item, idx) => {
          const sgpaNum = parseFloat(item.sgpa) || 0;
          const barHeight = sgpaNum * yScale;
          const x = padding + idx * colWidth + (colWidth * 0.15);
          const barWidth = colWidth * 0.7;
          const y = height - padding - barHeight;

          // Color palette cycle for compared students
          const colors = ['var(--color-primary)', 'var(--color-accent)', '#10b981'];
          const barColor = colors[idx % colors.length];

          return (
            <g key={item.usn + item.semester}>
              <rect x={x} y={y} width={barWidth} height={barHeight} fill={barColor} opacity="0.85" rx="3" className="comparer-bar" />
              <text x={x + barWidth / 2} y={y - 8} fill="var(--color-text)" fontSize="9" fontWeight="700" textAnchor="middle">
                {sgpaNum.toFixed(2)}
              </text>
              <text x={x + barWidth / 2} y={height - padding + 15} fill="var(--color-muted)" fontSize="8.5" fontWeight="600" textAnchor="middle">
                {item.studentName.split(' ')[0]}
              </text>
            </g>
          );
        })}
      </svg>
    );
  };

  return (
    <div className="comparer card fade-in">
      <div className="comparer__header">
        <h3 className="comparer__title">⚔️ Student Comparisons Dashboard</h3>
        <span className="comparer__subtitle">Comparing {pinnedList.length} of max 3 students</span>
      </div>

      <div className="comparer__dashboard">
        {/* Metric Comparisons Table */}
        <div className="comparer__table-wrapper">
          <table className="comparer__table" aria-label="Student metrics comparison">
            <thead>
              <tr>
                <th scope="col">Student Info</th>
                {pinnedList.map((item) => (
                  <th key={item.usn + item.semester} scope="col">
                    <div className="comparer-th-card">
                      <span className="comparer-th-name">{item.studentName}</span>
                      <span className="comparer-th-usn mono">{item.usn}</span>
                      <button
                        type="button"
                        className="comparer-unpin-btn"
                        onClick={() => unpinResult(item.usn, item.semester)}
                        aria-label={`Unpin ${item.studentName}`}
                      >
                        ✕ Remove
                      </button>
                    </div>
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              <tr>
                <th scope="row">Semester</th>
                {pinnedList.map((item) => (
                  <td key={item.usn + item.semester}>{item.semester}</td>
                ))}
              </tr>
              <tr>
                <th scope="row">SGPA</th>
                {pinnedList.map((item) => (
                  <td key={item.usn + item.semester} className="comparer-sgpa font-bold">
                    {parseFloat(item.sgpa).toFixed(2)}
                  </td>
                ))}
              </tr>
              <tr>
                <th scope="row">CGPA</th>
                {pinnedList.map((item) => (
                  <td key={item.usn + item.semester} className="mono">{item.cgpa}</td>
                ))}
              </tr>
              <tr>
                <th scope="row">Result Status</th>
                {pinnedList.map((item) => (
                  <td key={item.usn + item.semester}>
                    <span className={`badge ${item.resultStatus.toLowerCase() === 'pass' ? 'badge--pass' : 'badge--fail'}`}>
                      {item.resultStatus}
                    </span>
                  </td>
                ))}
              </tr>
              <tr>
                <th scope="row">Subjects Enrolled</th>
                {pinnedList.map((item) => (
                  <td key={item.usn + item.semester}>{item.subjectsCount}</td>
                ))}
              </tr>
            </tbody>
          </table>
        </div>

        {/* SGPA comparison chart */}
        {pinnedList.length >= 2 && (
          <div className="comparer-chart">
            <h4 className="comparer-chart__title">🏆 SGPA Benchmark Comparison</h4>
            {drawSgpaChart()}
          </div>
        )}
      </div>
    </div>
  );
}
