import { Link } from 'react-router-dom'
import './states.css'

function EmptyState({ icon, title, description, actionLabel, onAction, actionTo }) {
  const hasAction = Boolean(actionLabel && (onAction || actionTo))

  return (
    <section className="state-empty">
      {icon && <div className="state-empty__icon" aria-hidden="true">{icon}</div>}
      {title && <h2 className="state-empty__title">{title}</h2>}
      {description && <p className="state-empty__description">{description}</p>}

      {hasAction && actionTo && (
        <Link to={actionTo} className="btn btn-primary">
          {actionLabel}
        </Link>
      )}

      {hasAction && !actionTo && onAction && (
        <button type="button" className="btn btn-primary" onClick={onAction}>
          {actionLabel}
        </button>
      )}
    </section>
  )
}

export default EmptyState
