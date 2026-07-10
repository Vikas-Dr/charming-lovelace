import { useState } from 'react';
import './MarksVisualizer.css';

export default function MarksVisualizer({ subjects = [] }) {
  const [activeTab, setActiveTab] = useState('bars');
  const [hoveredBar, setHoveredBar] = useState(null);
  const [hoveredSlice, setHoveredSlice] = useState(null);

  if (subjects.length === 0) return null;

  // --- Donut Chart Pre-processing ---
  const gradeCounts = {};
  subjects.forEach((sub) => {
    const grade = sub.grade || 'N/A';
    gradeCounts[grade] = (gradeCounts[grade] || 0) + 1;
  });

  const GRADE_COLORS = {
    'O': '#22c55e',   // Emerald
    'S': '#10b981',   // Emerald light
    'A+': '#3b82f6',  // Blue
    'A': '#60a5fa',   // Blue light
    'B+': '#8b5cf6',  // Violet
    'B': '#a78bfa',   // Violet light
    'C': '#f59e0b',   // Amber
    'P': '#fbbf24',   // Yellow
    'F': '#ef4444',   // Red
    'N/A': '#64748b'  // Slate
  };

  const totalSubjects = subjects.length;
  let accumulatedPercent = 0;
  const slices = Object.entries(gradeCounts).map(([grade, count]) => {
    const percent = (count / totalSubjects) * 100;
    const startPercent = accumulatedPercent;
    accumulatedPercent += percent;
    return {
      grade,
      count,
      percent,
      startPercent,
      color: GRADE_COLORS[grade] || '#94a3b8'
    };
  });

  return (
    <div className="marks-visualizer card fade-in-up">
      <div className="marks-visualizer__header">
        <div className="marks-visualizer__tabs" role="tablist">
          <button
            role="tab"
            aria-selected={activeTab === 'bars'}
            className={`marks-visualizer__tab ${activeTab === 'bars' ? 'active' : ''}`}
            onClick={() => setActiveTab('bars')}
          >
            IA vs SEE Scores
          </button>
          <button
            role="tab"
            aria-selected={activeTab === 'donut'}
            className={`marks-visualizer__tab ${activeTab === 'donut' ? 'active' : ''}`}
            onClick={() => setActiveTab('donut')}
          >
            Grades Distribution
          </button>
        </div>
      </div>

      <div className="marks-visualizer__content">
        {activeTab === 'bars' ? (
          <div className="marks-visualizer__chart-container">
            <svg className="marks-visualizer__bar-chart" viewBox="0 0 600 320" aria-label="Internal vs External scores bar chart">
              {/* Y-axis Grid Lines */}
              {[0, 25, 50, 75, 100].map((val) => {
                const yPos = 260 - (val * 2.2);
                return (
                  <g key={val} className="grid-line">
                    <line x1="45" y1={yPos} x2="570" y2={yPos} stroke="var(--color-border)" strokeWidth="1" strokeDasharray="4 4" />
                    <text x="35" y={yPos + 4} fill="var(--color-muted)" fontSize="10" textAnchor="end">{val}</text>
                  </g>
                );
              })}

              {/* X-axis Line */}
              <line x1="45" y1="260" x2="570" y2="260" stroke="var(--color-border)" strokeWidth="2" />

              {/* Draw Bars */}
              {subjects.map((sub, idx) => {
                const barGroupWidth = (525 / subjects.length);
                const xBase = 50 + (idx * barGroupWidth);
                const barWidth = Math.max(10, Math.min(22, barGroupWidth * 0.3));

                // Scale values
                const iaHeight = Math.min(100, sub.ia || 0) * 2.2;
                const seeHeight = Math.min(100, sub.see || 0) * 2.2;

                const iaY = 260 - iaHeight;
                const seeY = 260 - seeHeight;

                const isHovered = hoveredBar === idx;

                return (
                  <g key={sub.code} className="bar-group">
                    {/* IA Bar (Green) */}
                    <rect
                      x={xBase + (barGroupWidth * 0.1)}
                      y={iaY}
                      width={barWidth}
                      height={iaHeight}
                      fill="var(--color-pass)"
                      opacity={hoveredBar === null || isHovered ? 0.85 : 0.4}
                      rx="3"
                      className="chart-bar"
                      onMouseEnter={() => setHoveredBar(idx)}
                      onMouseLeave={() => setHoveredBar(null)}
                    />

                    {/* SEE Bar (Purple) */}
                    <rect
                      x={xBase + (barGroupWidth * 0.1) + barWidth + 4}
                      y={seeY}
                      width={barWidth}
                      height={seeHeight}
                      fill="var(--color-accent)"
                      opacity={hoveredBar === null || isHovered ? 0.85 : 0.4}
                      rx="3"
                      className="chart-bar"
                      onMouseEnter={() => setHoveredBar(idx)}
                      onMouseLeave={() => setHoveredBar(null)}
                    />

                    {/* X Labels */}
                    <text
                      x={xBase + (barGroupWidth * 0.15) + barWidth}
                      y="280"
                      fill="var(--color-text)"
                      fontSize="10"
                      fontWeight="600"
                      textAnchor="middle"
                      className="mono"
                    >
                      {sub.code}
                    </text>
                  </g>
                );
              })}

              {/* Tooltip Overlay */}
              {hoveredBar !== null && (
                <g className="chart-tooltip">
                  <rect
                    x="200"
                    y="5"
                    width="200"
                    height="60"
                    rx="6"
                    fill="var(--color-surface)"
                    stroke="var(--color-primary)"
                    strokeWidth="1.5"
                    className="tooltip-box"
                  />
                  <text x="300" y="22" textAnchor="middle" fill="var(--color-text)" fontSize="10.5" fontWeight="600">
                    {subjects[hoveredBar].name}
                  </text>
                  <text x="300" y="38" textAnchor="middle" fill="var(--color-pass)" fontSize="10" fontWeight="700">
                    IA: {subjects[hoveredBar].ia}
                  </text>
                  <text x="300" y="52" textAnchor="middle" fill="var(--color-accent)" fontSize="10" fontWeight="700">
                    SEE: {subjects[hoveredBar].see} (Total: {subjects[hoveredBar].total})
                  </text>
                </g>
              )}
            </svg>

            {/* Legend */}
            <div className="marks-visualizer__legend">
              <span className="legend-item"><span className="legend-dot color-ia" /> IA (Internals)</span>
              <span className="legend-item"><span className="legend-dot color-see" /> SEE (Externals)</span>
            </div>
          </div>
        ) : (
          <div className="marks-visualizer__donut-container">
            <svg className="marks-visualizer__donut" viewBox="0 0 200 200" aria-label="Grades distribution donut chart">
              {slices.map((slice, idx) => {
                // SVG circular stroke calculation
                const radius = 60;
                const circumference = 2 * Math.PI * radius;
                const strokeDasharray = `${circumference}`;
                const strokeDashoffset = circumference - (slice.percent / 100) * circumference;
                
                // Rotates segments sequentially
                const angle = (slice.startPercent / 100) * 360 - 90;
                
                const isHovered = hoveredSlice === idx;

                return (
                  <circle
                    key={slice.grade}
                    cx="100"
                    cy="100"
                    r={radius}
                    fill="transparent"
                    stroke={slice.color}
                    strokeWidth={isHovered ? 24 : 18}
                    strokeDasharray={strokeDasharray}
                    strokeDashoffset={strokeDashoffset}
                    transform={`rotate(${angle} 100 100)`}
                    opacity={hoveredSlice === null || isHovered ? 1 : 0.65}
                    className="donut-segment"
                    onMouseEnter={() => setHoveredSlice(idx)}
                    onMouseLeave={() => setHoveredSlice(null)}
                  />
                );
              })}

              {/* Center cutout detailing overall counts */}
              <circle cx="100" cy="100" r="45" fill="var(--color-bg)" />
              <text x="100" y="96" textAnchor="middle" fill="var(--color-text)" fontSize="14" fontWeight="800">
                {hoveredSlice !== null ? slices[hoveredSlice].grade : 'Grades'}
              </text>
              <text x="100" y="114" textAnchor="middle" fill="var(--color-muted)" fontSize="10" fontWeight="600">
                {hoveredSlice !== null 
                  ? `${slices[hoveredSlice].count} Subject(s) (${Math.round(slices[hoveredSlice].percent)}%)`
                  : `${totalSubjects} Subjects`}
              </text>
            </svg>

            {/* Grades Legend */}
            <div className="marks-visualizer__donut-legend">
              {slices.map((slice) => (
                <div key={slice.grade} className="donut-legend-item">
                  <span className="donut-legend-dot" style={{ backgroundColor: slice.color }} />
                  <span className="donut-legend-grade mono">{slice.grade}</span>
                  <span className="donut-legend-count">({slice.count})</span>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
