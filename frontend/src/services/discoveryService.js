import { apiRequest } from './apiClient'

export async function getDiscoverProfiles({
  limit = 12,
  after = null,
} = {}) {
  const query = new URLSearchParams({
    limit: String(limit),
  })

  if (after !== null) {
    query.set('after', String(after))
  }

  return apiRequest(`/discover?${query.toString()}`, {
    clearCsrfOnForbidden: true,
  })
}

export async function recordProfileView(profileId) {
  return apiRequest('/discover/view', {
    method: 'POST',
    body: JSON.stringify({
      profile_id: profileId,
    }),
    clearCsrfOnForbidden: true,
  })
}
