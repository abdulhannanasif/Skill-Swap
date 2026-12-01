import { supabase } from '../lib/supabase'
import type { Connection, EntityId, LearningRequest, TeachingMethod } from '../types/database'
import { getPublicProfilesByUserIds } from './profileService'

export async function createLearningRequest(input: {
  skillId: EntityId
  message: string
  preferredMethod: TeachingMethod
  preferredDatetime?: string
  additionalDetails?: string
}): Promise<EntityId> {
  const { data, error } = await supabase.rpc('create_learning_request', {
    p_skill_id: input.skillId,
    p_message: input.message,
    p_preferred_method: input.preferredMethod,
    p_preferred_datetime: input.preferredDatetime ?? '',
    p_additional_details: input.additionalDetails ?? '',
  })

  if (error) throw new Error(error.message)
  return data as EntityId
}

export async function respondToLearningRequest(
  requestId: EntityId,
  action: 'accept' | 'reject' | 'cancel' | 'complete'
): Promise<{ status: string; connection_id?: EntityId; conversation_id?: EntityId }> {
  const { data, error } = await supabase.rpc('respond_to_learning_request', {
    p_request_id: requestId,
    p_action: action,
  })

  if (error) throw new Error(error.message)
  return (data ?? { status: action }) as {
    status: string
    connection_id?: EntityId
    conversation_id?: EntityId
  }
}

export async function getActiveRequestForSkill(
  learnerId: string,
  skillId: EntityId
): Promise<LearningRequest | null> {
  const { data, error } = await supabase
    .from('learning_requests')
    .select('*')
    .eq('learner_id', learnerId)
    .eq('skill_id', skillId)
    .in('status', ['pending', 'accepted'])
    .maybeSingle()

  if (error) throw new Error(error.message)
  return data as LearningRequest | null
}

async function enrichRequests(rows: LearningRequest[]): Promise<LearningRequest[]> {
  if (rows.length === 0) return []
  const userIds = rows.flatMap((r) => [r.learner_id, r.teacher_id])
  const profileMap = await getPublicProfilesByUserIds(userIds)

  return rows.map((r) => ({
    ...r,
    learner_profile: profileMap.get(r.learner_id),
    teacher_profile: profileMap.get(r.teacher_id),
  }))
}

export async function getSentRequests(userId: string): Promise<LearningRequest[]> {
  const { data, error } = await supabase
    .from('learning_requests')
    .select('*, skill:skills(id, title, skill_level, teaching_method, exchange_type)')
    .eq('learner_id', userId)
    .order('created_at', { ascending: false })

  if (error) throw new Error(error.message)
  return enrichRequests((data ?? []) as LearningRequest[])
}

export async function getReceivedRequests(userId: string): Promise<LearningRequest[]> {
  const { data, error } = await supabase
    .from('learning_requests')
    .select('*, skill:skills(id, title, skill_level, teaching_method, exchange_type)')
    .eq('teacher_id', userId)
    .order('created_at', { ascending: false })

  if (error) throw new Error(error.message)
  return enrichRequests((data ?? []) as LearningRequest[])
}

export async function getMyConnections(userId: string): Promise<Connection[]> {
  const { data, error } = await supabase
    .from('connections')
    .select('*, skill:skills(id, title, teaching_method)')
    .or(`user_a.eq.${userId},user_b.eq.${userId}`)
    .neq('status', 'removed')
    .order('created_at', { ascending: false })

  if (error) throw new Error(error.message)
  const connections = (data ?? []) as Connection[]
  if (connections.length === 0) return []

  const otherIds = connections.map((c) => (c.user_a === userId ? c.user_b : c.user_a))
  const [profileMap, convRes] = await Promise.all([
    getPublicProfilesByUserIds(otherIds),
    supabase
      .from('conversations')
      .select('id, connection_id')
      .in(
        'connection_id',
        connections.map((c) => c.id)
      ),
  ])

  const convByConnId = new Map<string, EntityId>()
  for (const conv of convRes.data ?? []) {
    convByConnId.set(String(conv.connection_id), conv.id as EntityId)
  }

  return connections.map((conn) => {
    const otherId = conn.user_a === userId ? conn.user_b : conn.user_a
    return {
      ...conn,
      other_profile: profileMap.get(otherId),
      conversation_id: convByConnId.get(String(conn.id)) ?? null,
    }
  })
}

export async function getConnectionBetween(
  userId: string,
  otherUserId: string
): Promise<{ connectionId: EntityId; conversationId: EntityId | null } | null> {
  const { data, error } = await supabase
    .from('connections')
    .select('id')
    .eq('status', 'active')
    .or(
      `and(user_a.eq.${userId},user_b.eq.${otherUserId}),and(user_a.eq.${otherUserId},user_b.eq.${userId})`
    )
    .limit(1)
    .maybeSingle()

  if (error) throw new Error(error.message)
  if (!data) return null

  const { data: conv } = await supabase
    .from('conversations')
    .select('id')
    .eq('connection_id', data.id)
    .maybeSingle()

  return {
    connectionId: data.id as EntityId,
    conversationId: (conv?.id as EntityId | undefined) ?? null,
  }
}

export async function removeConnection(connectionId: EntityId): Promise<void> {
  const { error } = await supabase.rpc('remove_connection', {
    p_connection_id: connectionId,
  })
  if (error) throw new Error(error.message)
}
