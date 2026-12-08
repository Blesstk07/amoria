const API_BASE_URL = '/api'

export async function getCsrfToken() {
  let csrfToken = sessionStorage.getItem('csrfToken')

  if (csrfToken) {
    return csrfToken
  }

  const response = await fetch(`${API_BASE_URL}/csrf-token`, {
    method: 'GET',
    credentials: 'include',
    headers: {
      Accept: 'application/json',
    },
  })

  const result = await parseResponse(response)

  if (!response.ok || !result.success) {
    throw new Error(
      result.message || 'Impossible de récupérer le jeton de sécurité.'
    )
  }

  csrfToken = result.data?.csrfToken || result.csrfToken

  if (!csrfToken) {
    throw new Error('Jeton de sécurité introuvable.')
  }

  sessionStorage.setItem('csrfToken', csrfToken)

  return csrfToken
}

export async function parseResponse(response) {
  const text = await response.text()

  if (!text) {
    throw new Error(
      'Le serveur a renvoyé une réponse vide. Vérifiez les journaux PHP.'
    )
  }

  try {
    return JSON.parse(text)
  } catch {
    throw new Error(
      'Le serveur a renvoyé une réponse invalide. Vérifiez les journaux PHP.'
    )
  }
}

export async function apiRequest(endpoint, options = {}) {
  const {
    clearCsrfOnForbidden = false,
    ...fetchOptions
  } = options

  const method = fetchOptions.method || 'GET'

  const headers = {
    Accept: 'application/json',
    ...fetchOptions.headers,
  }

  if (method !== 'GET') {
    headers['Content-Type'] = 'application/json'
    headers['X-CSRF-Token'] = await getCsrfToken()
  }

  const response = await fetch(`${API_BASE_URL}${endpoint}`, {
    ...fetchOptions,
    method,
    credentials: 'include',
    headers,
  })

  const result = await parseResponse(response)

  if (!response.ok || !result.success) {
    if (response.status === 401) {
      sessionStorage.removeItem('csrfToken')
    } else if (response.status === 403 && clearCsrfOnForbidden) {
      sessionStorage.removeItem('csrfToken')
    }

    throw new Error(
      result.message || 'Une erreur est survenue lors de la communication avec le serveur.'
    )
  }

  return result.data
}
