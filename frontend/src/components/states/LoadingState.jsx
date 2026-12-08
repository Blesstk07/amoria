import { useEffect, useState } from 'react'
import './states.css'

function LoadingState({ message, variant = 'section', count = 3 }) {
  const [reduceMotion, setReduceMotion] = useState(
    () => window.matchMedia('(prefers-reduced-motion: reduce)').matches
  )

  useEffect(() => {
    const mediaQuery = window.matchMedia('(prefers-reduced-motion: reduce)')

    const handler = (event) => setReduceMotion(event.matches)
    mediaQuery.addEventListener('change', handler)
    return () => mediaQuery.removeEventListener('change', handler)
  }, [])

  if (variant === 'inline') {
    return (
      <div className="state-loading state-loading--inline" role="status" aria-live="polite">
        <span
          className={`state-spinner${reduceMotion ? ' state-spinner--static' : ''}`}
          aria-hidden="true"
        />
        {message && <span className="state-loading__message">{message}</span>}
      </div>
    )
  }

  return (
    <div
      className={`state-loading state-loading--${variant}`}
      aria-busy="true"
      aria-live="polite"
    >
      {message && (
        <span className="sr-only" role="status">
          {message}
        </span>
      )}
      <div className="state-skeleton-group">
        {Array.from({ length: count }, (_, index) => (
          <div key={index} className="state-skeleton" />
        ))}
      </div>
    </div>
  )
}

export default LoadingState
