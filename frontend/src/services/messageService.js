import { apiRequest } from './apiClient'

function validateConversationId(conversationId) {
  if (!Number.isInteger(conversationId) || conversationId <= 0) {
    throw new Error('Identifiant de conversation invalide.')
  }
}

export async function getConversations() {
  return apiRequest('/messages/conversations')
}

export async function getConversation(conversationId) {
  validateConversationId(conversationId)
  return apiRequest(`/messages/conversation?id=${conversationId}`)
}

export async function sendMessage(conversationId, content) {
  validateConversationId(conversationId)

  const trimmed = String(content ?? '').trim()

  if (trimmed === '') {
    throw new Error('Le message ne peut pas être vide.')
  }

  if (trimmed.length > 1000) {
    throw new Error('Le message ne doit pas dépasser 1000 caractères.')
  }

  return apiRequest(`/messages/conversation?id=${conversationId}`, {
    method: 'POST',
    body: JSON.stringify({ content: trimmed }),
  })
}

export async function markConversationAsRead(conversationId) {
  validateConversationId(conversationId)
  return apiRequest(`/messages/conversation/read?id=${conversationId}`, {
    method: 'POST',
  })
}
