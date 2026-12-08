import { useCallback, useEffect, useState } from 'react'
import { Briefcase, Heart, MapPin, RefreshCw } from 'lucide-react'

import DashboardLayout from '../layouts/DashboardLayout'
import LoadingState from '../components/states/LoadingState'
import ErrorState from '../components/states/ErrorState'
import EmptyState from '../components/states/EmptyState'
import { getLikes, getMatches, endMatch } from '../services/interactionService'

import './Discover.css'

function formatLocation(profile) {
  const country = profile.country === 'CD' ? 'RD Congo' : profile.country
  return [profile.city, country].filter(Boolean).join(', ') || 'Ville non renseignée'
}

function Likes() {
  const [activeTab, setActiveTab] = useState('likes')

  // Likes
  const [likes, setLikes] = useState([])
  const [likesTotal, setLikesTotal] = useState(0)
  const [likesLoading, setLikesLoading] = useState(true)
  const [likesError, setLikesError] = useState('')

  // Matches
  const [matches, setMatches] = useState([])
  const [matchesTotal, setMatchesTotal] = useState(0)
  const [matchesLoading, setMatchesLoading] = useState(false)
  const [matchesError, setMatchesError] = useState('')
  const [matchesLoaded, setMatchesLoaded] = useState(false)
  const [endingId, setEndingId] = useState(null)
  const [actionMessage, setActionMessage] = useState('')

  const loadLikes = useCallback(async () => {
    setLikesLoading(true)
    setLikesError('')
    try {
      const data = await getLikes()
      setLikes(Array.isArray(data?.likes) ? data.likes : [])
      setLikesTotal(typeof data?.total === 'number' ? data.total : 0)
    } catch (err) {
      setLikesError(err.message || 'Impossible de récupérer les Likes reçus.')
    } finally {
      setLikesLoading(false)
    }
  }, [])

  const loadMatches = useCallback(async () => {
    setMatchesLoading(true)
    setMatchesError('')
    try {
      const data = await getMatches()
      setMatches(Array.isArray(data?.matches) ? data.matches : [])
      setMatchesTotal(typeof data?.total === 'number' ? data.total : 0)
      setMatchesLoaded(true)
    } catch (err) {
      setMatchesError(err.message || 'Impossible de récupérer les Matchs.')
    } finally {
      setMatchesLoading(false)
    }
  }, [])

  useEffect(() => {
    const timeoutId = setTimeout(() => {
      loadLikes()
    }, 0)
    return () => clearTimeout(timeoutId)
  }, [loadLikes])

  useEffect(() => {
    if (activeTab === 'matches' && !matchesLoaded) {
      const timeoutId = setTimeout(() => {
        loadMatches()
      }, 0)
      return () => clearTimeout(timeoutId)
    }
  }, [activeTab, matchesLoaded, loadMatches])

  const handleRefreshLikes = async () => {
    await loadLikes()
  }

  const handleRefreshMatches = async () => {
    await loadMatches()
  }

  const handleEndMatch = async (matchId) => {
    if (!window.confirm('Voulez-vous vraiment terminer ce Match ?')) return
    if (endingId !== null) return

    setEndingId(matchId)
    setActionMessage('')
    try {
      await endMatch(matchId)
      setMatches((current) => current.filter((m) => m.match_id !== matchId))
      setMatchesTotal((t) => Math.max(0, t - 1))
      setActionMessage('Match terminé.')
      setTimeout(() => setActionMessage(''), 4000)
    } catch (err) {
      setActionMessage(err.message || 'Impossible de terminer ce Match.')
    } finally {
      setEndingId(null)
    }
  }

  return (
    <DashboardLayout breadcrumb="Mes likes">
      <div className="discover-page">
        <header className="discover-header reveal">
          <span className="discover-eyebrow">
            <Heart size={15} />
            MES LIKES
          </span>
          <h1>Likes et matchs</h1>
          <p>Consultez les personnes qui vous ont liké et vos matchs actifs.</p>
        </header>

        <div style={{ display: 'flex', gap: '0.5rem', marginBottom: '1rem' }}>
          <button
            type="button"
            className={`btn ${activeTab === 'likes' ? 'btn-primary' : 'btn-secondary'} btn-sm`}
            onClick={() => setActiveTab('likes')}
          >
            Likes reçus ({likesTotal})
          </button>
          <button
            type="button"
            className={`btn ${activeTab === 'matches' ? 'btn-primary' : 'btn-secondary'} btn-sm`}
            onClick={() => setActiveTab('matches')}
          >
            Mes matchs ({matchesTotal})
          </button>
        </div>

        {actionMessage && (
          <div className="alert alert-success" role="status" style={{ marginBottom: '1rem' }}>
            {actionMessage}
          </div>
        )}

        {activeTab === 'likes' && (
          <>
            <div style={{ display: 'flex', justifyContent: 'flex-end', marginBottom: '1rem' }}>
              <button
                type="button"
                className="btn btn-secondary btn-sm"
                onClick={handleRefreshLikes}
                disabled={likesLoading}
              >
                <RefreshCw size={16} />
                Actualiser
              </button>
            </div>

            {likesLoading && <LoadingState variant="section" message="Chargement des likes…" count={4} />}

            {!likesLoading && likesError && (
              <ErrorState message="Impossible de charger les likes" details={likesError} onRetry={loadLikes} />
            )}

            {!likesLoading && !likesError && likes.length === 0 && (
              <EmptyState
                icon={<Heart size={34} />}
                title="Aucun like pour le moment"
                description="Lorsqu'une personne vous likera, elle apparaîtra ici."
              />
            )}

            {!likesLoading && !likesError && likes.length > 0 && (
              <>
                <section className="discover-grid" aria-label="Likes reçus">
                  {likes.map((like, index) => (
                    <article
                      className="card card-interactive discover-card reveal"
                      key={like.profile_id}
                      style={{ '--i': index % 6 }}
                    >
                      <div className="discover-card-banner" aria-hidden="true" />
                      <div className="discover-card-body">
                        <div className="discover-avatar" aria-hidden="true">
                          {like.pseudonym?.charAt(0).toUpperCase() || '?'}
                        </div>

                        <h2 className="discover-card-name">
                          {like.pseudonym}
                          {like.age && <span className="discover-card-age">, {like.age}</span>}
                        </h2>

                        <p className="discover-card-meta">
                          <MapPin size={15} />
                          <span>{formatLocation(like)}</span>
                        </p>

                        {like.profession && (
                          <p className="discover-card-meta discover-card-job">
                            <Briefcase size={15} />
                            <span>{like.profession}</span>
                          </p>
                        )}

                        {like.biography && (
                          <p className="discover-card-bio">{like.biography}</p>
                        )}

                        {like.is_matched && (
                          <span className="badge" style={{ marginTop: '0.5rem' }}>
                            Match
                          </span>
                        )}

                        {like.updated_at && (
                          <p style={{ fontSize: '0.8rem', color: 'var(--color-muted)', marginTop: '0.5rem' }}>
                            Liké le {new Date(like.updated_at).toLocaleDateString('fr-FR')}
                          </p>
                        )}
                      </div>
                    </article>
                  ))}
                </section>

                <p style={{ textAlign: 'center', color: 'var(--color-muted)', fontSize: '0.85rem', marginTop: '1rem' }}>
                  Liste limitée aux 50 derniers likes.
                </p>
              </>
            )}
          </>
        )}

        {activeTab === 'matches' && (
          <>
            <div style={{ display: 'flex', justifyContent: 'flex-end', marginBottom: '1rem' }}>
              <button
                type="button"
                className="btn btn-secondary btn-sm"
                onClick={handleRefreshMatches}
                disabled={matchesLoading}
              >
                <RefreshCw size={16} />
                Actualiser
              </button>
            </div>

            {matchesLoading && <LoadingState variant="section" message="Chargement des matchs…" count={4} />}

            {!matchesLoading && matchesError && (
              <ErrorState message="Impossible de charger les matchs" details={matchesError} onRetry={loadMatches} />
            )}

            {!matchesLoading && !matchesError && matches.length === 0 && (
              <EmptyState
                icon={<Heart size={34} />}
                title="Aucun match pour le moment"
                description="Lorsque deux personnes se likent mutuellement, le match apparaît ici."
              />
            )}

            {!matchesLoading && !matchesError && matches.length > 0 && (
              <section className="discover-grid" aria-label="Matchs actifs">
                {matches.map((match, index) => (
                  <article
                    className="card card-interactive discover-card reveal"
                    key={match.match_id}
                    style={{ '--i': index % 6 }}
                  >
                    <div className="discover-card-banner" aria-hidden="true" />
                    <div className="discover-card-body">
                      <div className="discover-avatar" aria-hidden="true">
                        {match.pseudonym?.charAt(0).toUpperCase() || '?'}
                      </div>

                      <h2 className="discover-card-name">{match.pseudonym}</h2>

                      <p className="discover-card-meta">
                        <MapPin size={15} />
                        <span>
                          {match.city}
                          {match.country === 'CD' ? ', RD Congo' : match.country ? `, ${match.country}` : ''}
                        </span>
                      </p>

                      {match.gender && (
                        <p className="discover-card-meta">
                          {match.gender === 'MAN' ? 'Homme' : match.gender === 'WOMAN' ? 'Femme' : match.gender}
                        </p>
                      )}

                      {match.matched_at && (
                        <p style={{ fontSize: '0.8rem', color: 'var(--color-muted)', marginTop: '0.5rem' }}>
                          Matché le {new Date(match.matched_at).toLocaleDateString('fr-FR')}
                        </p>
                      )}

                      <div style={{ marginTop: '0.75rem' }}>
                        <button
                          type="button"
                          className="btn btn-secondary btn-sm"
                          disabled={endingId === match.match_id}
                          onClick={() => handleEndMatch(match.match_id)}
                        >
                          {endingId === match.match_id ? '…' : 'Terminer le match'}
                        </button>
                      </div>
                    </div>
                  </article>
                ))}
              </section>
            )}
          </>
        )}
      </div>
    </DashboardLayout>
  )
}

export default Likes
