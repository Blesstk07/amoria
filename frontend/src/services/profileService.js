import { apiRequest } from './apiClient'

export async function getProfile() {
  return apiRequest('/profile')
}

export async function updateProfile(profileData) {
  return apiRequest('/profile', {
    method: 'PUT',
    body: JSON.stringify(profileData),
  })
}

export async function updatePreferences(preferences) {
  return apiRequest('/profile/preferences', {
    method: 'PUT',
    body: JSON.stringify(preferences),
  })
}

export async function getInterests() {
  return apiRequest('/interests')
}
