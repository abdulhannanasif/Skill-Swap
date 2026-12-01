import { supabase } from '../lib/supabase'
import type { ConversationMeta, EntityId, Message } from '../types/database'

export async function getMyConversations(): Promise<ConversationMeta[]> {
  const { data, error } = await supabase.rpc('get_my_conversations')
  if (error) throw new Error(error.message)
  return ((data ?? []) as ConversationMeta[]).map((item) => ({
    ...item,
    unread_count: Number(item.unread_count ?? 0),
  }))
}

export async function getMessages(conversationId: EntityId, limit = 100): Promise<Message[]> {
  const { data, error } = await supabase
    .from('messages')
    .select('*')
    .eq('conversation_id', conversationId)
    .order('created_at', { ascending: true })
    .limit(limit)

  if (error) throw new Error(error.message)
  return (data ?? []) as Message[]
}

export async function sendMessage(
  conversationId: EntityId,
  senderId: string,
  messageText: string
): Promise<Message> {
  const trimmed = messageText.trim()
  if (!trimmed) throw new Error('Message cannot be empty')

  const { data, error } = await supabase
    .from('messages')
    .insert({
      conversation_id: conversationId,
      sender_id: senderId,
      message_text: trimmed,
    })
    .select()
    .single()

  if (error) throw new Error(error.message)
  return data as Message
}

export async function markConversationRead(conversationId: EntityId): Promise<void> {
  const { error } = await supabase.rpc('mark_conversation_read', {
    p_conversation_id: conversationId,
  })
  if (error) throw new Error(error.message)
}
