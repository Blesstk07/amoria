import { useCallback, useEffect, useRef, useState } from 'react'
import { Send } from 'lucide-react'

import DashboardLayout from '../layouts/DashboardLayout'
import LoadingState from '../components/states/LoadingState'
import ErrorState from '../components/states/ErrorState'
import EmptyState from '../components/states/EmptyState'
import { getConversations, getConversation, sendMessage, markConversationAsRead } from '../services/messageService'

import './Messages.css'

function formatLocation(profile) {
  return [profile?.city, profile?.country === 'CD' ? 'RD Congo' : profile?.country].filter(Boolean).join(', ')
}

function Messages() {
  const [conversations, setConversations] = useState([])
  const [convLoading, setConvLoading] = useState(true)
  const [convError, setConvError] = useState('')

  const [selectedId, setSelectedId] = useState(null)
  const [selectedConv, setSelectedConv] = useState(null)
  const [messages, setMessages] = useState([])
  const [msgLoading, setMsgLoading] = useState(false)
  const [msgError, setMsgError] = useState('')

  const [content, setContent] = useState('')
  const [sending, setSending] = useState(false)
  const [sendError, setSendError] = useState('')

  const [mobileShowChat, setMobileShowChat] = useState(false)

  const requestIdRef = useRef(0)
  const convInFlightRef = useRef(false)
  const msgInFlightRef = useRef(false)
  const sendingRef = useRef(false)
  const messagesContainerRef = useRef(null)

  const loadConversations = useCallback(async () => {
    setConvLoading(true)
    setConvError('')
    try {
      const data = await getConversations()
      setConversations(Array.isArray(data?.conversations) ? data.conversations : [])
    } catch (err) {
      setConvError(err.message || 'Impossible de charger les conversations.')
    } finally {
      setConvLoading(false)
    }
  }, [])

  useEffect(() => {
    sendingRef.current = sending
  }, [sending])

  useEffect(() => {
    const timeoutId = setTimeout(() => loadConversations(), 0)
    return () => clearTimeout(timeoutId)
  }, [loadConversations])

  const openConversation = useCallback(async (conversationId) => {
    const requestId = ++requestIdRef.current
    setSelectedId(conversationId)
    setMobileShowChat(true)
    setMsgLoading(true)
    setMsgError('')
    setMessages([])
    setSelectedConv(null)

    try {
      const data = await getConversation(conversationId)
      if (requestId !== requestIdRef.current) return
      setSelectedConv(data?.conversation ?? null)
      setMessages(Array.isArray(data?.messages) ? data.messages : [])
      setTimeout(() => {
        const el = messagesContainerRef.current
        if (el) el.scrollTop = el.scrollHeight
      }, 0)

      // Marquer comme lu
      try {
        await markConversationAsRead(conversationId)
        setConversations((current) =>
          current.map((c) =>
            c.conversation_id === conversationId ? { ...c, unread_count: 0 } : c
          )
        )
      } catch {
        // Silencieux
      }
    } catch (err) {
      if (requestId !== requestIdRef.current) return
      setMsgError(err.message || 'Impossible de charger les messages.')
    } finally {
      if (requestId === requestIdRef.current) {
        setMsgLoading(false)
      }
    }
  }, [])

  const handleSend = async (event) => {
    event.preventDefault()
    if (!selectedId || sending) return

    const trimmed = content.trim()
    if (trimmed === '') return
    if (trimmed.length > 1000) {
      setSendError('Le message ne doit pas dépasser 1000 caractères.')
      return
    }

    setSending(true)
    setSendError('')
    try {
      const data = await sendMessage(selectedId, trimmed)
      const newMessage = {
        id: data?.id ?? Date.now(),
        sender_id: data?.sender_id,
        content: data?.content ?? trimmed,
        sent_at: new Date().toISOString(),
        is_mine: true,
      }
      setMessages((current) => [...current, newMessage])
      setContent('')
      setTimeout(() => {
        const e = messagesContainerRef.current
        if (e) e.scrollTop = e.scrollHeight
      }, 0)
      setConversations((current) =>
        current.map((c) =>
          c.conversation_id === selectedId
            ? { ...c, last_message: trimmed, last_message_at: newMessage.sent_at, unread_count: 0 }
            : c
        )
      )
    } catch (err) {
      setSendError(err.message || 'Impossible d\'envoyer le message.')
    } finally {
      setSending(false)
    }
  }

  // Polling
  useEffect(() => {
    let intervalId = null

    const pollConversations = async () => {
      if (convInFlightRef.current) return
      if (document.visibilityState === 'hidden') return
      convInFlightRef.current = true
      try {
        const data = await getConversations()
        setConversations(Array.isArray(data?.conversations) ? data.conversations : [])
      } catch {
        // Silencieux pour le polling
      } finally {
        convInFlightRef.current = false
      }
    }

    const pollMessages = async () => {
      if (!selectedId || msgInFlightRef.current || sendingRef.current) return
      if (document.visibilityState === 'hidden') return
      const requestId = requestIdRef.current
      msgInFlightRef.current = true
      try {
        const data = await getConversation(selectedId)
        if (requestId !== requestIdRef.current) return
        const newMessages = Array.isArray(data?.messages) ? data.messages : []
        const el = messagesContainerRef.current
        const wasNearBottom = el ? el.scrollHeight - el.scrollTop - el.clientHeight < 80 : true
        setMessages((current) => {
          if (current.length === 0) return newMessages
          const lastCurrentId = current[current.length - 1]?.id
          const lastNewId = newMessages[newMessages.length - 1]?.id
          if (lastCurrentId === lastNewId && current.length === newMessages.length) {
            return current
          }
          return newMessages
        })
        if (wasNearBottom) {
          setTimeout(() => {
            const e = messagesContainerRef.current
            if (e) e.scrollTop = e.scrollHeight
          }, 0)
        }
      } catch {
        // Silencieux pour le polling
      } finally {
        msgInFlightRef.current = false
      }
    }

    const startPolling = () => {
      if (intervalId) return
      intervalId = setInterval(() => {
        pollConversations()
        pollMessages()
      }, 5000)
    }

    const stopPolling = () => {
      if (intervalId) {
        clearInterval(intervalId)
        intervalId = null
      }
    }

    const handleVisibility = () => {
      if (document.visibilityState === 'visible') {
        pollConversations()
        pollMessages()
        startPolling()
      } else {
        stopPolling()
      }
    }

    document.addEventListener('visibilitychange', handleVisibility)
    startPolling()

    return () => {
      stopPolling()
      document.removeEventListener('visibilitychange', handleVisibility)
    }
  }, [selectedId])

  const selectedConversation = conversations.find((c) => c.conversation_id === selectedId)

  return (
    <DashboardLayout breadcrumb="Messages">
      <div className="messages-page">
        <div className={`messages-sidebar ${mobileShowChat ? 'hidden-mobile' : ''}`}>
          <header className="messages-sidebar-header">
            <h1>Messages</h1>
            <button
              type="button"
              className="btn btn-secondary btn-sm"
              onClick={loadConversations}
              disabled={convLoading}
            >
              Actualiser
            </button>
          </header>

          {convLoading && <LoadingState variant="section" message="Chargement des conversations…" count={4} />}

          {!convLoading && convError && (
            <ErrorState message="Impossible de charger les conversations" details={convError} onRetry={loadConversations} />
          )}

          {!convLoading && !convError && conversations.length === 0 && (
            <EmptyState
              icon={<span>💬</span>}
              title="Aucune conversation"
              description="Les conversations apparaissent ici lorsqu'un match est créé."
            />
          )}

          {!convLoading && !convError && conversations.length > 0 && (
            <ul className="messages-conversation-list">
              {conversations.map((conv) => (
                <li key={conv.conversation_id}>
                  <button
                    type="button"
                    className={`messages-conversation-item ${selectedId === conv.conversation_id ? 'active' : ''}`}
                    onClick={() => openConversation(conv.conversation_id)}
                  >
                    <div className="messages-avatar">
                      {conv.pseudonym?.charAt(0).toUpperCase() || '?'}
                    </div>
                    <div className="messages-conversation-info">
                      <div className="messages-conversation-top">
                        <strong>{conv.pseudonym}</strong>
                        {conv.unread_count > 0 && (
                          <span className="messages-unread-badge">{conv.unread_count}</span>
                        )}
                      </div>
                      <p className="messages-conversation-preview">
                        {conv.last_message || 'Aucun message'}
                      </p>
                      {conv.last_message_at && (
                        <span className="messages-conversation-date">
                          {new Date(conv.last_message_at).toLocaleDateString('fr-FR')}
                        </span>
                      )}
                    </div>
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>

        <div className={`messages-chat ${mobileShowChat ? '' : 'hidden-mobile'}`}>
          {!selectedId && (
            <div className="messages-chat-empty">
              <EmptyState
                title="Sélectionnez une conversation"
                description="Choisissez un contact dans la liste pour commencer à échanger."
              />
            </div>
          )}

          {selectedId && (
            <>
              <header className="messages-chat-header">
                <button
                  type="button"
                  className="messages-back-btn"
                  onClick={() => setMobileShowChat(false)}
                >
                  ← Retour
                </button>
                <div>
                  <h2>{selectedConv?.pseudonym || selectedConversation?.pseudonym || 'Conversation'}</h2>
                  <p>{formatLocation(selectedConv || selectedConversation)}</p>
                </div>
              </header>

              <div className="messages-chat-body" ref={messagesContainerRef}>
                {msgLoading && <LoadingState variant="section" message="Chargement des messages…" count={4} />}

                {!msgLoading && msgError && (
                  <ErrorState message="Impossible de charger les messages" details={msgError} onRetry={() => openConversation(selectedId)} />
                )}

                {!msgLoading && !msgError && messages.length === 0 && (
                  <EmptyState
                    title="Aucun message"
                    description="Envoyez le premier message pour démarrer la conversation."
                  />
                )}

                {!msgLoading && !msgError && messages.length > 0 && (
                  <div className="messages-list">
                    {messages.map((msg) => (
                      <div
                        key={msg.id}
                        className={`messages-bubble ${msg.is_mine ? 'mine' : 'theirs'}`}
                      >
                        <p>{msg.content}</p>
                        <span className="messages-bubble-time">
                          {msg.sent_at ? new Date(msg.sent_at).toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' }) : ''}
                        </span>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              <form className="messages-input-bar" onSubmit={handleSend}>
                {sendError && (
                  <div className="alert alert-error" style={{ marginBottom: '0.5rem' }}>
                    {sendError}
                  </div>
                )}
                <div className="messages-input-row">
                  <textarea
                    className="messages-input"
                    value={content}
                    onChange={(e) => setContent(e.target.value)}
                    placeholder="Écrivez un message…"
                    maxLength={1000}
                    rows={1}
                    disabled={sending}
                  />
                  <button type="submit" className="btn btn-primary" disabled={sending || content.trim() === ''}>
                    {sending ? '…' : <Send size={18} />}
                  </button>
                </div>
                <span className="messages-char-count">{content.length}/1000</span>
              </form>
            </>
          )}
        </div>
      </div>
    </DashboardLayout>
  )
}

export default Messages
