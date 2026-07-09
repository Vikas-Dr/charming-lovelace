import './ErrorMessage.css';

export default function ErrorMessage({ message, onRetry }) {
  return (
    <div className="error-message card" role="alert" aria-live="assertive">
      <div className="error-message__icon" aria-hidden="true">⚠️</div>
      <h3 className="error-message__title">Something went wrong</h3>
      <p className="error-message__text">{message}</p>
      {onRetry && (
        <button
          id="retry-btn"
          className="btn btn-secondary"
          onClick={onRetry}
          type="button"
        >
          Try Again
        </button>
      )}
    </div>
  );
}
