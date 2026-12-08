import { Check } from 'lucide-react'
import LoadingState from '../states/LoadingState'
import ErrorState from '../states/ErrorState'
import EmptyState from '../states/EmptyState'

function InterestsSelector({
  interests = [],
  selectedIds = [],
  onChange,
  loading = false,
  error = '',
  onRetry,
}) {
  const toggleInterest = (id) => {
    const updated = selectedIds.includes(id)
      ? selectedIds.filter((item) => item !== id)
      : [...selectedIds, id]

    if (updated.length > 20) return

    if (onChange) {
      onChange(updated)
    }
  }

  if (loading) {
    return (
      <section className="interests-selector">
        <div className="profile-form-heading">
          <h2>Mes centres d'intérêt</h2>
          <p>Sélectionnez les activités et passions qui vous ressemblent.</p>
        </div>
        <LoadingState variant="section" message="Chargement des centres d'intérêt…" count={4} />
      </section>
    )
  }

  if (error) {
    return (
      <section className="interests-selector">
        <div className="profile-form-heading">
          <h2>Mes centres d'intérêt</h2>
          <p>Sélectionnez les activités et passions qui vous ressemblent.</p>
        </div>
        <ErrorState
          message="Impossible de charger les centres d'intérêt"
          details={error}
          onRetry={onRetry}
        />
      </section>
    )
  }

  if (!interests || interests.length === 0) {
    return (
      <section className="interests-selector">
        <div className="profile-form-heading">
          <h2>Mes centres d'intérêt</h2>
          <p>Sélectionnez les activités et passions qui vous ressemblent.</p>
        </div>
        <EmptyState
          title="Aucun centre d'intérêt disponible"
          description="Le catalogue n'est pas encore disponible."
        />
      </section>
    )
  }

  return (
    <section className="interests-selector">
      <div className="profile-form-heading">
        <h2>Mes centres d'intérêt</h2>
        <p>Sélectionnez les activités et passions qui vous ressemblent.</p>
      </div>

      <div className="interests-grid">
        {interests.map((interest) => {
          const isSelected = selectedIds.includes(interest.id)

          return (
            <button
              key={interest.id}
              type="button"
              className={`interest-option ${isSelected ? 'selected' : ''}`}
              onClick={() => toggleInterest(interest.id)}
              aria-pressed={isSelected}
            >
              <span>{interest.name}</span>

              {isSelected && (
                <span className="interest-check">
                  <Check size={14} />
                </span>
              )}
            </button>
          )
        })}
      </div>

      <p className="interests-counter">
        {selectedIds.length} centre(s) sélectionné(s)
      </p>

      {selectedIds.length === 0 && (
        <p className="interests-warning">
          Sélectionnez au moins un centre d'intérêt.
        </p>
      )}
    </section>
  )
}

export default InterestsSelector
