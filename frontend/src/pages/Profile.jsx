import { useCallback, useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { LoaderCircle } from 'lucide-react'

import DashboardLayout from '../layouts/DashboardLayout'
import LoadingState from '../components/states/LoadingState'
import ErrorState from '../components/states/ErrorState'
import ProfileForm from '../components/profile/ProfileForm'
import InterestsSelector from '../components/profile/InterestsSelector'
import PreferencesForm from '../components/profile/PreferencesForm'

import {
  getProfile,
  updateProfile,
  updatePreferences,
  getInterests,
} from '../services/profileService'

import './Profile.css'

function Profile() {
  const navigate = useNavigate()

  const [profile, setProfile] = useState(null)
  const [interests, setInterests] = useState([])
  const [preferences, setPreferences] = useState(null)

  const [loading, setLoading] = useState(true)
  const [savingProfile, setSavingProfile] = useState(false)
  const [savingPreferences, setSavingPreferences] = useState(false)

  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')
  const [formVersion, setFormVersion] = useState(0)

  const [interestsCatalog, setInterestsCatalog] = useState([])
  const [interestsLoading, setInterestsLoading] = useState(false)
  const [interestsError, setInterestsError] = useState('')

  const selectedIds = interests.map((interest) => interest.id)

  const loadProfile = useCallback(async () => {
    try {
      const data = await getProfile()

      setProfile(data.profile)
      setInterests(data.interests || [])
      setPreferences(data.preferences)

      setFormVersion((version) => version + 1)
    } catch (err) {
      if (err.message.includes('connecté')) {
        navigate('/login')
        return
      }

      setError(err.message || 'Impossible de charger votre profil.')
    } finally {
      setLoading(false)
    }
  }, [navigate])

  const loadInterestsCatalog = useCallback(async () => {
    setInterestsLoading(true)
    setInterestsError('')

    try {
      const data = await getInterests()
      setInterestsCatalog(Array.isArray(data) ? data : [])
    } catch (err) {
      setInterestsError(err.message || "Impossible de charger les centres d'intérêt.")
    } finally {
      setInterestsLoading(false)
    }
  }, [])

  useEffect(() => {
    const timeoutId = setTimeout(() => {
      loadProfile()
    }, 0)

    return () => clearTimeout(timeoutId)
  }, [loadProfile])

  useEffect(() => {
    const timeoutId = setTimeout(() => {
      loadInterestsCatalog()
    }, 0)

    return () => clearTimeout(timeoutId)
  }, [loadInterestsCatalog])
  useEffect(() => {
    if (!success) return

    const timer = setTimeout(() => setSuccess(''), 6000)
    return () => clearTimeout(timer)
  }, [success])

  const handleRetry = () => {
    setError('')
    setLoading(true)
    loadProfile()
  }

  const handleProfileSave = async (formData) => {
    setSavingProfile(true)
    setError('')
    setSuccess('')

    try {
      await updateProfile({
        ...formData,
        interests: selectedIds,
      })

      await loadProfile()
      setSuccess('Votre profil a été mis à jour avec succès.')
    } catch (err) {
      setError(err.message || 'Impossible de modifier votre profil.')
    } finally {
      setSavingProfile(false)
    }
  }

  const handleInterestsChange = (ids) => {
    setInterests(
      ids.map((id) => ({
        id,
        name:
          interestsCatalog.find((interest) => interest.id === id)?.name ||
          interests.find((interest) => interest.id === id)?.name ||
          'Centre d’intérêt',
      }))
    )
  }

  const handleInterestsSave = async () => {
    setSavingProfile(true)
    setError('')
    setSuccess('')

    try {
      await updateProfile({
        pseudonym: profile.pseudonym,
        gender: profile.gender,
        country: profile.country,
        city: profile.city,
        profession: profile.profession,
        biography: profile.biography,
        interests: selectedIds,
      })

      await loadProfile()
      setSuccess('Vos centres d’intérêt ont été enregistrés.')
    } catch (err) {
      setError(err.message || 'Impossible d’enregistrer vos centres d’intérêt.')
    } finally {
      setSavingProfile(false)
    }
  }

  const handlePreferencesSave = async (formData) => {
    setSavingPreferences(true)
    setError('')
    setSuccess('')

    try {
      await updatePreferences(formData)

      await loadProfile()
      setSuccess('Vos préférences ont été enregistrées.')
    } catch (err) {
      setError(err.message || 'Impossible d’enregistrer vos préférences.')
    } finally {
      setSavingPreferences(false)
    }
  }

  const ready = !loading && profile && preferences

  return (
    <DashboardLayout breadcrumb="Mon profil">
      <div className="profile-page">
        <header className="profile-page-header reveal">
          <h1>Mon profil</h1>
          <p>Faites découvrir votre personnalité sur Amoria.</p>
        </header>

        {loading && <LoadingState variant="section" message="Chargement de votre profil…" count={3} />}

        {!loading && (!profile || !preferences) && (
          <ErrorState
            message={error || 'Impossible de récupérer les informations du profil.'}
            onRetry={handleRetry}
          />
        )}

        {ready && (
          <>
            {(error || success) && (
              <div className="profile-messages">
                {error && (
                  <div className="alert alert-error" role="alert">
                    {error}
                  </div>
                )}

                {success && (
                  <div className="alert alert-success" role="status">
                    {success}
                  </div>
                )}
              </div>
            )}

            <div className="profile-content">
              <section
                className="card profile-card reveal"
                style={{ '--i': 1 }}
              >
                <ProfileForm
                  key={`profile-${formVersion}`}
                  profile={profile}
                  onSave={handleProfileSave}
                  saving={savingProfile}
                />
              </section>

              <section
                className="card profile-card reveal"
                style={{ '--i': 2 }}
              >
              <InterestsSelector
                interests={interestsCatalog}
                selectedIds={selectedIds}
                onChange={handleInterestsChange}
                loading={interestsLoading}
                error={interestsError}
                onRetry={loadInterestsCatalog}
              />

                <div className="profile-save-actions">
                  <button
                    type="button"
                    className="btn btn-primary"
                    onClick={handleInterestsSave}
                    disabled={savingProfile || selectedIds.length === 0}
                  >
                    {savingProfile ? (
                      <>
                        <LoaderCircle size={18} className="profile-spin" />
                        Enregistrement…
                      </>
                    ) : (
                      'Enregistrer mes centres d’intérêt'
                    )}
                  </button>
                </div>
              </section>

              <section
                className="card profile-card reveal"
                style={{ '--i': 3 }}
              >
                <PreferencesForm
                  key={`preferences-${formVersion}`}
                  preferences={preferences}
                  onSave={handlePreferencesSave}
                  saving={savingPreferences}
                />
              </section>
            </div>
          </>
        )}
      </div>
    </DashboardLayout>
  )
}

export default Profile