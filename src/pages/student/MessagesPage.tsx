import { useEffect, useRef, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { useQuery, useQueryClient } from '@tanstack/react-query'
import { ArrowLeft, CheckCheck, MessageSquare, Send } from 'lucide-react'
import { useAuth } from '../../context/AuthContext'
import { useToast } from '../../context/ToastContext'
import { isSupabaseConfigured, supabase } from '../../lib/supabase'
import {
  getMessages,
  getMyConversations,
  markConversationRead,
  sendMessage,
} from '../../services/chatService'
import type { Message } from '../../types/database'
import { cn } from '../../lib/cn'
import { formatRelativeTime, formatTime, getErrorMessage, sameId } from '../../utils/format'
import { Avatar } from '../../components/common/Avatar'
import { Badge } from '../../components/common/Badge'
import { Button } from '../../components/common/Button'
import { EmptyState, ErrorBanner } from '../../components/common/Feedback'

export function MessagesPage() {
  const { conversationId } = useParams<{ conversationId?: string }>()
  const { user } = useAuth()
  const toast = useToast()
  const navigate = useNavigate()
  const queryClient = useQueryClient()

  const [draft, setDraft] = useState('')
  const [sending, setSending] = useState(false)
  const messagesEndRef = useRef<HTMLDivElement>(null)

  const {
    data: conversations = [],
    isLoading: loadingConvs,
    error: convsError,
    refetch: refetchConvs,
  } = useQuery({
    queryKey: ['conversations', user?.id],
    queryFn: getMyConversations,
    enabled: Boolean(user?.id) && isSupabaseConfigured,
  })

  const activeConversation = conversations.find((c) => sameId(c.id, conversationId)) ?? null

  const {
    data: messages = [],
    isLoading: loadingMsgs,
    error: msgsError,
  } = useQuery({
    queryKey: ['chat-messages', conversationId],
    queryFn: () => getMessages(conversationId!),
    enabled: Boolean(conversationId && activeConversation),
  })

  // Mark messages read when entering or receiving in active conversation
  useEffect(() => {
    if (!conversationId || !activeConversation || !user?.id) return
    markConversationRead(conversationId)
      .then(() => {
        queryClient.invalidateQueries({ queryKey: ['conversations', user.id] })
        queryClient.invalidateQueries({ queryKey: ['unread-notifications-count', user.id] })
      })
      .catch(() => {})
  }, [conversationId, activeConversation, messages.length, user?.id, queryClient])

  // Auto-scroll to latest message
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages.length, conversationId])

  // Realtime subscription scoped ONLY to the active conversation (Free-tier optimized)
  useEffect(() => {
    if (!conversationId || !user?.id || !isSupabaseConfigured) return

    const channel = supabase
      .channel(`chat-room-${conversationId}-${crypto.randomUUID().slice(0, 8)}`)
      .on(
        'postgres_changes',
        {
          event: 'INSERT',
          schema: 'public',
          table: 'messages',
          filter: `conversation_id=eq.${conversationId}`,
        },
        (payload) => {
          const incoming = payload.new as Message
          queryClient.setQueryData<Message[]>(['chat-messages', conversationId], (prev = []) => {
            if (prev.some((m) => sameId(m.id, incoming.id))) return prev
            return [...prev, incoming]
          })
          queryClient.invalidateQueries({ queryKey: ['conversations', user.id] })
          if (incoming.sender_id !== user.id) {
            markConversationRead(conversationId).catch(() => {})
          }
        }
      )
      .on(
        'postgres_changes',
        {
          event: 'UPDATE',
          schema: 'public',
          table: 'messages',
          filter: `conversation_id=eq.${conversationId}`,
        },
        (payload) => {
          const updated = payload.new as Message
          queryClient.setQueryData<Message[]>(['chat-messages', conversationId], (prev = []) =>
            prev.map((m) => (sameId(m.id, updated.id) ? updated : m))
          )
        }
      )
      .subscribe()

    return () => {
      supabase.removeChannel(channel)
    }
  }, [conversationId, user?.id, queryClient])

  // Lightweight realtime listener for conversation list updates
  useEffect(() => {
    if (!user?.id || !isSupabaseConfigured) return
    const channel = supabase
      .channel(`conversations-sync-${user.id}-${crypto.randomUUID().slice(0, 8)}`)
      .on(
        'postgres_changes',
        {
          event: 'UPDATE',
          schema: 'public',
          table: 'conversations',
        },
        () => {
          queryClient.invalidateQueries({ queryKey: ['conversations', user.id] })
        }
      )
      .subscribe()

    return () => {
      supabase.removeChannel(channel)
    }
  }, [user?.id, queryClient])

  async function handleSend(e: React.FormEvent) {
    e.preventDefault()
    if (!user?.id || !conversationId || !draft.trim()) return

    const textToSend = draft.trim()
    setDraft('')
    setSending(true)
    try {
      const created = await sendMessage(conversationId, user.id, textToSend)
      queryClient.setQueryData<Message[]>(['chat-messages', conversationId], (prev = []) => {
        if (prev.some((m) => sameId(m.id, created.id))) return prev
        return [...prev, created]
      })
      queryClient.invalidateQueries({ queryKey: ['conversations', user.id] })
    } catch (err) {
      setDraft(textToSend)
      toast.error('Failed to send message', getErrorMessage(err))
    } finally {
      setSending(false)
    }
  }

  return (
    <div className="space-y-4">
      <div className={cn(conversationId ? 'hidden md:block' : 'block')}>
        <h1 className="font-display text-2xl font-extrabold text-slate-900">Messages</h1>
        <p className="mt-1 text-sm text-slate-500">
          Private realtime chat available exclusively with your accepted learning connections.
        </p>
      </div>

      {convsError && <ErrorBanner message={getErrorMessage(convsError)} onRetry={() => refetchConvs()} />}

      <div className="grid h-[calc(100vh-13rem)] min-h-[480px] overflow-hidden rounded-3xl border border-slate-200/90 bg-white shadow-xs md:grid-cols-12">
        {/* Left Panel: Conversations List */}
        <aside
          className={cn(
            'flex flex-col border-r border-slate-200/80 md:col-span-4',
            conversationId ? 'hidden md:flex' : 'flex'
          )}
        >
          <div className="border-b border-slate-100 px-5 py-4">
            <h2 className="text-sm font-bold text-slate-900">
              Conversations ({conversations.length})
            </h2>
          </div>

          <div className="flex-1 divide-y divide-slate-100 overflow-y-auto scrollbar-thin">
            {loadingConvs ? (
              <div className="space-y-3 p-4">
                {Array.from({ length: 4 }).map((_, i) => (
                  <div key={i} className="h-14 animate-pulse rounded-xl bg-slate-100" />
                ))}
              </div>
            ) : conversations.length === 0 ? (
              <div className="p-6 text-center">
                <MessageSquare className="mx-auto h-8 w-8 text-slate-300" />
                <p className="mt-2 text-sm font-semibold text-slate-700">No active chats yet</p>
                <p className="mt-1 text-xs text-slate-500">
                  Chats open automatically once a learning request is accepted.
                </p>
                <Link to="/explore" className="mt-4 inline-block">
                  <Button size="sm">Explore Skills</Button>
                </Link>
              </div>
            ) : (
              conversations.map((conv) => {
                const isActive = sameId(conv.id, conversationId)
                return (
                  <button
                    key={conv.id}
                    type="button"
                    onClick={() => navigate(`/messages/${conv.id}`)}
                    className={cn(
                      'flex w-full cursor-pointer items-center gap-3 px-4 py-3.5 text-left transition hover:bg-slate-50',
                      isActive && 'bg-indigo-50/70'
                    )}
                  >
                    <Avatar
                      src={conv.other_avatar_url}
                      name={conv.other_full_name}
                      size="md"
                    />
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center justify-between gap-2">
                        <p className="truncate text-sm font-bold text-slate-900">
                          {conv.other_full_name}
                        </p>
                        {conv.last_message_at && (
                          <span className="shrink-0 text-[11px] text-slate-400">
                            {formatRelativeTime(conv.last_message_at)}
                          </span>
                        )}
                      </div>
                      <p className="truncate text-[11px] font-medium text-indigo-600">
                        {conv.skill_title}
                      </p>
                      <div className="mt-0.5 flex items-center justify-between gap-2">
                        <p className="truncate text-xs text-slate-500">
                          {conv.last_message_text || 'Say hello to schedule your session!'}
                        </p>
                        {conv.unread_count > 0 && (
                          <span className="flex h-5 min-w-5 shrink-0 items-center justify-center rounded-full bg-indigo-600 px-1.5 text-[10px] font-bold text-white">
                            {conv.unread_count}
                          </span>
                        )}
                      </div>
                    </div>
                  </button>
                )
              })
            )}
          </div>
        </aside>

        {/* Right Panel: Active Chat Window */}
        <section
          className={cn(
            'flex flex-col md:col-span-8',
            conversationId ? 'flex' : 'hidden md:flex'
          )}
        >
          {!conversationId || !activeConversation ? (
            <div className="flex flex-1 items-center justify-center p-8">
              <EmptyState
                icon={<MessageSquare className="h-6 w-6" />}
                title="Select a conversation"
                description="Choose a student connection from the left panel to view message history and chat in realtime."
              />
            </div>
          ) : (
            <>
              {/* Chat Header */}
              <div className="flex items-center justify-between gap-3 border-b border-slate-100 px-4 py-3.5 sm:px-6">
                <div className="flex min-w-0 items-center gap-3">
                  <button
                    type="button"
                    onClick={() => navigate('/messages')}
                    aria-label="Back to conversations"
                    className="rounded-xl p-1.5 text-slate-600 hover:bg-slate-100 md:hidden"
                  >
                    <ArrowLeft className="h-5 w-5" />
                  </button>
                  <Avatar
                    src={activeConversation.other_avatar_url}
                    name={activeConversation.other_full_name}
                    size="sm"
                  />
                  <div className="min-w-0">
                    <Link
                      to={
                        activeConversation.other_profile_id
                          ? `/students/${activeConversation.other_profile_id}`
                          : '#'
                      }
                      className="truncate text-sm font-bold text-slate-900 hover:text-indigo-600"
                    >
                      {activeConversation.other_full_name}
                    </Link>
                    <p className="truncate text-xs text-slate-500">
                      {activeConversation.skill_title} &middot;{' '}
                      {activeConversation.other_university || 'Campus'}
                    </p>
                  </div>
                </div>

                <Badge variant="emerald">Realtime Active</Badge>
              </div>

              {/* Messages Feed */}
              <div className="flex-1 space-y-3 overflow-y-auto bg-slate-50/50 p-4 scrollbar-thin sm:p-6">
                {msgsError ? (
                  <ErrorBanner message={getErrorMessage(msgsError)} />
                ) : loadingMsgs ? (
                  <div className="space-y-3">
                    <div className="h-10 w-56 animate-pulse rounded-2xl bg-slate-200" />
                    <div className="ml-auto h-10 w-64 animate-pulse rounded-2xl bg-indigo-100" />
                  </div>
                ) : messages.length === 0 ? (
                  <div className="py-12 text-center text-xs text-slate-500">
                    No messages yet. Introduce yourself and agree on a learning time!
                  </div>
                ) : (
                  messages.map((msg) => {
                    const isMine = msg.sender_id === user?.id
                    return (
                      <div
                        key={msg.id}
                        className={cn('flex flex-col', isMine ? 'items-end' : 'items-start')}
                      >
                        <div
                          className={cn(
                            'max-w-[82%] rounded-2xl px-4 py-2.5 text-sm shadow-xs sm:max-w-[70%]',
                            isMine
                              ? 'rounded-br-md bg-indigo-600 text-white'
                              : 'rounded-bl-md border border-slate-200 bg-white text-slate-800'
                          )}
                        >
                          <p className="whitespace-pre-wrap break-words">{msg.message_text}</p>
                        </div>
                        <div className="mt-1 flex items-center gap-1 text-[10px] text-slate-400">
                          <span>{formatTime(msg.created_at)}</span>
                          {isMine && msg.read_at && (
                            <CheckCheck className="h-3 w-3 text-indigo-500" />
                          )}
                        </div>
                      </div>
                    )
                  })
                )}
                <div ref={messagesEndRef} />
              </div>

              {/* Message Input */}
              {activeConversation.connection_status === 'active' ? (
                <form
                  onSubmit={handleSend}
                  className="flex items-center gap-2 border-t border-slate-100 bg-white p-3 sm:p-4"
                >
                  <input
                    type="text"
                    value={draft}
                    onChange={(e) => setDraft(e.target.value)}
                    placeholder="Type a message..."
                    className="flex-1 rounded-xl border border-slate-200 px-4 py-2.5 text-sm focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20 focus:outline-none"
                  />
                  <Button type="submit" disabled={!draft.trim()} loading={sending}>
                    <Send className="h-4 w-4" />
                    <span className="hidden sm:inline">Send</span>
                  </Button>
                </form>
              ) : (
                <div className="border-t border-slate-100 bg-slate-50 p-3 text-center text-xs text-slate-500">
                  This learning connection is marked as {activeConversation.connection_status}.
                </div>
              )}
            </>
          )}
        </section>
      </div>
    </div>
  )
}
