import { useCallback, useEffect, useRef, useState } from 'react'
import {
  Briefcase,
  Compass,
  LoaderCircle,
  MapPin,
} from 'lucide-react'

import DashboardLayout from '../layouts/DashboardLayout'
import LoadingState from '../components/states/LoadingState'
import ErrorState from '../components/states/ErrorState'
import EmptyState from '../components/states/EmptyState'
import { getDiscoverProfiles, recordProfileView } from '../services/discoveryService'
import { sendAction } from '../services/interactionService'

import './Discover.css'

const MAX_VISIBLE_INTERESTS = 4

function formatLocation(profile) {
  const country = profile.country === 'CD' ? 'RD Congo' : profile.country

  return (
    [profile.city, country].filter(Boolean).join(', ') ||
    'Ville non renseignée'
  )
}

function Discover() {
  const [profiles, setProfiles] = useState([])
  const [isLoading, setIsLoading] = useState(true)
  const [isLoadingMore, setIsLoadingMore] = useState(false)
  const [error, setError] = useState('')
  const [hasMore, setHasMore] = useState(false)
  const [nextCursor, setNextCursor] = useState(null)

  const [actioningId, setActioningId] = useState(null)
  const [actionError, setActionError] = useState('')
  const [matchMessage, setMatchMessage] = useState('')

  const recordedViews = useRef(new Set())

  // Charger les profils depuis le backend
  const loadProfiles = useCallback(
    async ({ loadMore = false, cursor = null } = {}) => {
      if (loadMore) {
        setIsLoadingMore(true)
      } else {
        setIsLoading(true)
        setError('')
      }

      try {
        const result = await getDiscoverProfiles({
          limit: 12,
          after: loadMore ? cursor : null,
        })

        const newProfiles = result.profiles || []

        setProfiles((currentProfiles) => {
          if (!loadMore) {
            return newProfiles
          }

          const existingIds = new Set(
            currentProfiles.map((profile) => profile.profile_id)
          )

          return [
            ...currentProfiles,
            ...newProfiles.filter(
              (profile) => !existingIds.has(profile.profile_id)
            ),
          ]
        })

        setHasMore(Boolean(result.has_more))
        setNextCursor(result.next_cursor ?? null)
      } catch (err) {
        setError(err.message || 'Impossible de charger les profils.')
      } finally {
        setIsLoading(false)
        setIsLoadingMore(false)
      }
    },
    []
  )

  // Chargement initial
  useEffect(() => {
    const timeoutId = setTimeout(() => {
      loadProfiles()
    }, 0)

    return () => clearTimeout(timeoutId)
  }, [loadProfiles])

  // Enregistrer les consultations des profils
  useEffect(() => {
    profiles.forEach((profile) => {
      const profileId = profile.profile_id

      if (!recordedViews.current.has(profileId)) {
        recordedViews.current.add(profileId)

        recordProfileView(profileId).catch((err) => {
          console.warn(
            `Impossible d'enregistrer la consultation du profil ${profileId}:`,
            err.message
          )
        })
      }
    })
  }, [profiles])

  // Charger la page suivante
  const handleLoadMore = () => {
    if (!isLoadingMore && hasMore && nextCursor !== null) {
      loadProfiles({
        loadMore: true,
        cursor: nextCursor,
      })
    }
  }

  return (
    <DashboardLayout breadcrumb="Découvrir">
      <div className="discover-page">
        <header className="discover-header reveal">
          <span className="discover-eyebrow">
            <Compass size={15} />
            DÉCOUVERTE
          </span>

          <h1>Et si une belle rencontre commençait ici ?</h1>

          <p>
            Découvrez des personnes qui partagent vos envies et vos centres
            d’intérêt. Prenez le temps de faire connaissance.
          </p>
        </header>

        {matchMessage && (
          <div className="alert alert-success" role="status">
            {matchMessage}
          </div>
        )}

        {actionError && (
          <ErrorState message={actionError} />
        )}

        {isLoading && <LoadingState variant="section" message="Nous recherchons des profils…" count={6} />}

        {!isLoading && error && (
          <ErrorState
            message="Impossible de charger les profils"
            details={error}
            onRetry={loadProfiles}
          />
        )}

        {!isLoading && !error && profiles.length === 0 && (
          <EmptyState
            icon={<Compass size={34} />}
            title="Aucun profil pour le moment"
            description="Nous n’avons pas encore trouvé de profil correspondant à vos préférences. Vous pouvez les modifier depuis votre profil."
            actionLabel="Modifier mes préférences"
            actionTo="/profile"
          />
        )}

        {!isLoading && !error && profiles.length > 0 && (
          <>
            <section
              className="discover-grid"
              aria-label="Profils compatibles"
            >
              {profiles.map((profile, index) => {
                const visibleInterests = (profile.interests || []).slice(
                  0,
                  MAX_VISIBLE_INTERESTS
                )
                const hiddenCount =
                  (profile.interests?.length || 0) - visibleInterests.length

  // Envoyer une action Like ou Pass
  const handleAction = async (profileId, action) => {
    if (actioningId !== null) return

    setActioningId(profileId)
    setActionError('')
    setMatchMessage('')

    try {
      const result = await sendAction(profileId, action)
      setProfiles((current) => current.filter((p) => p.profile_id !== profileId))

      if (result?.matched) {
        setMatchMessage('C’est un Match ! Vous vous êtes mutuellement aimés.')
        setTimeout(() => setMatchMessage(''), 6000)
      }
    } catch (err) {
      setActionError(err.message || 'Impossible d’enregistrer cette interaction.')
    } finally {
      setActioningId(null)
    }
  }

  return (
                  <article
                    className="card card-interactive discover-card reveal"
                    key={profile.profile_id}
                    style={{ '--i': index % 6 }}
                  >
                    <div className="discover-card-banner" aria-hidden="true" />

                    <div className="discover-card-body">
                      <div className="discover-avatar" aria-hidden="true">
                        {profile.pseudonym?.charAt(0).toUpperCase() || '?'}
                      </div>

                      <h2 className="discover-card-name">
                        {profile.pseudonym}
                        <span className="discover-card-age">
                          , {profile.age}
                        </span>
                      </h2>

                      <p className="discover-card-meta">
                        <MapPin size={15} />
                        <span>{formatLocation(profile)}</span>
                      </p>

                      {profile.profession && (
                        <p className="discover-card-meta discover-card-job">
                          <Briefcase size={15} />
                          <span>{profile.profession}</span>
                        </p>
                      )}

                      <p className="discover-card-bio">
                        {profile.biography ||
                          'Cette personne n’a pas encore ajouté de présentation.'}
                      </p>

                      {visibleInterests.length > 0 && (
                        <ul className="discover-interests">
                          {visibleInterests.map((interest) => (
                            <li
                              className="discover-interest"
                              key={interest.id}
                            >
                              {interest.name}
                            </li>
                          ))}

                          {hiddenCount > 0 && (
                            <li className="discover-interest discover-interest-more">
                              +{hiddenCount}
                            </li>
                          )}
                        </ul>
                      )}

                      <div className="discover-actions">
                        <button
                          type="button"
                          className="btn btn-secondary btn-sm"
                          disabled={actioningId === profile.profile_id}
                          onClick={() => handleAction(profile.profile_id, 'PASS')}
                        >
                          {actioningId === profile.profile_id ? '…' : 'Passer'}
                        </button>
                        <button
                          type="button"
                          className="btn btn-primary btn-sm"
                          disabled={actioningId === profile.profile_id}
                          onClick={() => handleAction(profile.profile_id, 'LIKE')}
                        >
                          {actioningId === profile.profile_id ? '…' : '❤ Like'}
                        </button>
                      </div>
                    </div>
                  </article>
                )
              })}
            </section>

            {hasMore && (
              <div className="discover-load-more">
                <button
                  type="button"
                  className="btn btn-secondary"
                  onClick={handleLoadMore}
                  disabled={isLoadingMore}
                >
                  {isLoadingMore ? (
                    <>
                      <LoaderCircle size={18} className="discover-spin" />
                      Chargement…
                    </>
                  ) : (
                    'Voir plus de profils'
                  )}
                </button>
              </div>
            )}
          </>
        )}
      </div>
    </DashboardLayout>
  )
}

export default Discover