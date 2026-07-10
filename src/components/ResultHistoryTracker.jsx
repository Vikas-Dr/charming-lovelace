import { useState, useEffect } from 'react';
import './ResultHistoryTracker.css';

// Helper to save a result search to history
export function saveToHistory({ usn, name, semester, sgpa, cycle }) {
  if (!usn || !name || !semester) return;
  
  try {
    const history = JSON.parse(localStorage.getItem('vtu_result_history') || '[]');
    
    // Filter out duplicates for the same USN and Semester
    const cleanHistory = history.filter(
      (item) => !(item.usn.toUpperCase() === usn.toUpperCase() && String(item.semester) === String(semester))
    );
    
    const newItem = {
      usn: usn.trim().toUpperCase(),
      name,
      semester: String(semester),
      sgpa: String(sgpa || '0.00'),
      cycle: cycle || 'MJ26cbcs',
      timestamp: Date.now()
    };
    
    // Limit history size to 30 items
    const updatedHistory = [newItem, ...cleanHistory].slice(0, 30);
    localStorage.setItem('vtu_result_history', JSON.stringify(updatedHistory));
  } catch (err) {
    console.error('Error saving history:', err);
  }
}

export default function ResultHistoryTracker() {
  const [history, setHistory] = useState([]);
  const [activeUsnGroup, setActiveUsnGroup] = useState(null);

  useEffect(() => {
    const loadHistory = () => {
      try {
        const stored = JSON.parse(localStorage.getItem('vtu_result_history') || '[]');
        setHistory(stored);
      } catch (err) {
        console.error(err);
      }
    };
    loadHistory();
    
    // Listen for custom storage events (or interval reload)
    window.addEventListener('storage', loadHistory);
    return () => window.removeEventListener('storage', loadHistory);
  }, []);

  const clearHistory = () => {
    localStorage.removeItem('vtu_result_history');
    setHistory([]);
    setActiveUsnGroup(null);
  };

  if (history.length === 0) return null;

  // Group history items by USN to detect students with multiple semesters
  const usnGroups = {};
  history.forEach((item) => {
    if (!usnGroups[item.usn]) {
      usnGroups[item.usn] = {
        name: item.name,
        usn: item.usn,
        semesters: []
      };
    }
    // Avoid double counting
    if (!usnGroups[item.usn].semesters.some(s => s.semester === item.semester)) {
      usnGroups[item.usn].semesters.push({
        semester: item.semester,
        sgpa: parseFloat(item.sgpa) || 0,
        cycle: item.cycle
      });
    }
  });

  // Sort semesters in ascending order (Sem 1, Sem 2...)
  Object.values(usnGroups).forEach((group) => {
    group.semesters.sort((a, b) => parseInt(a.semester, 10) - parseInt(b.semester, 10));
  });

  // Filter groups that have 2 or more semesters queried to show dynamic progress trend charts
  const trendGroups = Object.values(usnGroups).filter(g => g.semesters.length >= 2);

  // SVG Line Chart Drawer
  const renderTrendChart = (group) => {
    const sems = group.semesters;
    const width = 360;
    const height = 150;
    const padding = 30;
    
    const xScale = (width - padding * 2) / Math.max(1, sems.length - 1);
    
    // Find min and max SGPA to auto-scale y axis
    const sgpas = sems.map(s => s.sgpa);
    const minSgpa = Math.max(0, Math.min(...sgpas) - 1);
    const maxSgpa = Math.min(10, Math.max(...sgpas) + 1);
    const yScale = (height - padding * 2) / (maxSgpa - minSgpa);

    // Calculate coordinates for points
    const points = sems.map((s, idx) => {
      const x = padding + idx * xScale;
      const y = height - padding - (s.sgpa - minSgpa) * yScale;
      return { x, y, semester: s.semester, sgpa: s.sgpa };
    });

    // Construct line path string
    let pathD = '';
    points.forEach((p, idx) => {
      if (idx === 0) pathD = `M ${p.x} ${p.y}`;
      else pathD += ` L ${p.x} ${p.y}`;
    });

    return (
      <div className="history-trend">
        <h4 className="history-trend__title">📈 Academic Trend Line: {group.name} ({group.usn})</h4>
        <svg className="history-trend__svg" viewBox={`0 0 ${width} ${height}`} aria-label="SGPA trend line chart">
          {/* Y Axis Guide Lines */}
          {[minSgpa, (minSgpa + maxSgpa) / 2, maxSgpa].map((val, idx) => {
            const yPos = height - padding - (val - minSgpa) * yScale;
            return (
              <g key={idx} className="trend-grid">
                <line x1={padding} y1={yPos} x2={width - padding} y2={yPos} stroke="var(--color-border)" strokeWidth="0.5" strokeDasharray="3 3" />
                <text x={padding - 5} y={yPos + 3} fill="var(--color-muted)" fontSize="8.5" textAnchor="end">{val.toFixed(1)}</text>
              </g>
            );
          })}

          {/* Line Path */}
          {points.length > 1 && (
            <path d={pathD} fill="none" stroke="var(--color-primary)" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
          )}

          {/* Points circles and labels */}
          {points.map((p, idx) => (
            <g key={idx}>
              <circle cx={p.x} cy={p.y} r="4.5" fill="var(--color-accent)" stroke="var(--color-text)" strokeWidth="1.5" className="trend-point" />
              <text x={p.x} y={p.y - 10} fill="var(--color-text)" fontSize="8.5" fontWeight="700" textAnchor="middle">{p.sgpa.toFixed(2)}</text>
              <text x={p.x} y={height - padding + 14} fill="var(--color-muted)" fontSize="8.5" fontWeight="600" textAnchor="middle">Sem {p.semester}</text>
            </g>
          ))}
        </svg>
      </div>
    );
  };

  return (
    <div className="history card fade-in">
      <div className="history__header">
        <h3 className="history__title">🕒 Recent Lookups</h3>
        <button type="button" className="btn btn-secondary btn-sm" onClick={clearHistory}>
          Clear History
        </button>
      </div>

      <div className="history__list" role="navigation" aria-label="Checked results history">
        {history.map((item, idx) => (
          <a
            key={idx}
            href={`/result?usn=${encodeURIComponent(item.usn)}&sem=${encodeURIComponent(item.semester)}&cycle=${encodeURIComponent(item.cycle)}`}
            className="history-item"
          >
            <div className="history-item__info">
              <span className="history-item__name">{item.name}</span>
              <span className="history-item__usn mono">{item.usn}</span>
            </div>
            <div className="history-item__badge-group">
              <span className="history-item__sem">Sem {item.semester}</span>
              <span className={`history-item__sgpa ${parseFloat(item.sgpa) >= 7 ? 'good' : 'average'}`}>
                {parseFloat(item.sgpa).toFixed(2)} SGPA
              </span>
            </div>
          </a>
        ))}
      </div>

      {trendGroups.length > 0 && (
        <div className="history__trends">
          <div className="history__trend-tabs">
            {trendGroups.map((g) => (
              <button
                key={g.usn}
                type="button"
                className={`history__trend-tab btn-sm ${activeUsnGroup === g.usn ? 'active' : ''}`}
                onClick={() => setActiveUsnGroup(activeUsnGroup === g.usn ? null : g.usn)}
              >
                📊 {g.name.split(' ')[0]} Trends
              </button>
            ))}
          </div>

          {activeUsnGroup && (
            <div className="history__trend-display">
              {renderTrendChart(trendGroups.find(g => g.usn === activeUsnGroup))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
