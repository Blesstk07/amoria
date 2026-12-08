import { apiRequest } from './apiClient'

const ALLOWED_ACTIONS = ['LIKE', 'PASS']

export async function sendAction(profileId, action) {
  if (!Number.isInteger(profileId) || profileId <= 0) {
    throw new Error('Identifiant de profil invalide.')
  }

  const normalizedAction = String(action || '').toUpperCase().trim()

  if (!ALLOWED_ACTIONS.includes(normalizedAction)) {
    throw new Error('Action invalide. Utilisez LIKE ou PASS.')
  }

  return apiRequest('/interactions/action', {
    method: 'POST',
    body: JSON.stringify({
      profile_id: profileId,
      action: normalizedAction,
    }),
  })
}

export async function getLikes() {
  return apiRequest('/interactions/likes')
}

export async function getMatches() {
  return apiRequest('/interactions/matches')
}

export async function endMatch(matchId) {
  if (!Number.isInteger(matchId) || matchId <= 0) {
    throw new Error('Identifiant de Match invalide.')
  }

  return apiRequest('/interactions/matches/end', {
    method: 'POST',
    body: JSON.stringify({
      match_id: matchId,
    }),
  })
}
