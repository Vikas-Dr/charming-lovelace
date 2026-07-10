import './SkeletonLoader.css';

function SkeletonBlock({ className, style }) {
  return <div className={`skeleton-block ${className || ''}`} style={style} />;
}

export function SkeletonResultCard() {
  return (
    <div className="skeleton-card card" aria-hidden="true">
      <div className="skeleton-card__header">
        <div className="skeleton-card__info">
          <SkeletonBlock className="skeleton-text--name" />
          <SkeletonBlock className="skeleton-text--usn" />
          <SkeletonBlock className="skeleton-text--sem" />
        </div>
        <SkeletonBlock className="skeleton-badge" />
      </div>
      <div className="skeleton-card__scores">
        <SkeletonBlock className="skeleton-score-box" />
        <SkeletonBlock className="skeleton-score-box" />
        <SkeletonBlock className="skeleton-score-box" />
      </div>
    </div>
  );
}

export function SkeletonMarksTable() {
  return (
    <div className="skeleton-table card" aria-hidden="true">
      <SkeletonBlock className="skeleton-table__caption" />
      <div className="skeleton-table__header">
        {[1, 2, 3, 4, 5, 6, 7, 8].map((i) => (
          <SkeletonBlock key={i} className={`skeleton-table__th skeleton-table__th--${i}`} />
        ))}
      </div>
      {[1, 2, 3, 4, 5, 6].map((row) => (
        <div key={row} className="skeleton-table__row">
          {[1, 2, 3, 4, 5, 6, 7, 8].map((col) => (
            <SkeletonBlock key={col} className={`skeleton-table__td skeleton-table__td--r${row}c${col}`} />
          ))}
        </div>
      ))}
      <div className="skeleton-table__legend">
        <SkeletonBlock className="skeleton-text--legend" />
        <SkeletonBlock className="skeleton-text--legend" />
        <SkeletonBlock className="skeleton-text--legend" />
      </div>
    </div>
  );
}

export function SkeletonMarksVisualizer() {
  return (
    <div className="skeleton-chart card" aria-hidden="true">
      <div className="skeleton-chart__tabs">
        <SkeletonBlock className="skeleton-chart__tab" />
        <SkeletonBlock className="skeleton-chart__tab" />
      </div>
      <div className="skeleton-chart__area">
        <div className="skeleton-chart__bars">
          {[1, 2, 3, 4, 5, 6].map((i) => (
            <div key={i} className="skeleton-chart__bar-group">
              <SkeletonBlock className="skeleton-chart__bar skeleton-chart__bar--ia" />
              <SkeletonBlock className="skeleton-chart__bar skeleton-chart__bar--see" />
            </div>
          ))}
        </div>
        <div className="skeleton-chart__legend-row">
          <SkeletonBlock className="skeleton-chart__legend-dot" />
          <SkeletonBlock className="skeleton-text--legend-sm" />
          <SkeletonBlock className="skeleton-chart__legend-dot" />
          <SkeletonBlock className="skeleton-text--legend-sm" />
        </div>
      </div>
    </div>
  );
}
