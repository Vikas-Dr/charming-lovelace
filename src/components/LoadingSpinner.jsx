import './LoadingSpinner.css';

export default function LoadingSpinner({ message = 'Fetching your results...' }) {
  return (
    <div className="loading-spinner" role="status" aria-live="polite" aria-label={message}>
      <div className="loading-spinner__ring" aria-hidden="true">
        <div className="loading-spinner__inner" />
      </div>
      <p className="loading-spinner__text">{message}</p>
      <p className="loading-spinner__sub">Connecting to VTU servers</p>
    </div>
  );
}
