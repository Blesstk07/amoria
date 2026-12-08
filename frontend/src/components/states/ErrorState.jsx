import './states.css'

function ErrorState({ message, details, onRetry, retryLabel = 'Réessayer' }) {
  return (
    <div className="state-error" role="alert">
      <div className="state-error__content">
        <p className="state-error__message">
          {message || 'Une erreur est survenue.'}
        </p>
        {details && <p className="state-error__details">{details}</p>}
      </div>

      {onRetry && (
        <button type="button" className="btn btn-secondary btn-sm" onClick={onRetry}>
          {retryLabel}
        </button>
      )}
    </div>
  )
}

export default ErrorState
