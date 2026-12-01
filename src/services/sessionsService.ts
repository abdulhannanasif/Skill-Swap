import { supabase } from '../lib/supabase'
import type { EntityId, LearningSession, SessionStatus } from '../types/database'

export async function getMySessions(): Promise<LearningSession[]> {
  const { data, error } = await supabase
    .from('sessions')
    .select('*, skill:skills(id, title)')
    .order('scheduled_date', { ascending: true })

  if (error) throw new Error(error.message)
  return (data ?? []) as LearningSession[]
}

export async function createSession(input: {
  connection_id: EntityId
  skill_id: EntityId | null
  created_by: string
  scheduled_date: string
  scheduled_time: string
  notes?: string
}): Promise<LearningSession> {
  const { data, error } = await supabase
    .from('sessions')
    .insert({
      connection_id: input.connection_id,
      skill_id: input.skill_id,
      created_by: input.created_by,
      scheduled_date: input.scheduled_date,
      scheduled_time: input.scheduled_time,
      notes: input.notes ?? '',
      status: 'scheduled',
    })
    .select('*, skill:skills(id, title)')
    .single()

  if (error) throw new Error(error.message)
  return data as LearningSession
}

export async function updateSessionStatus(
  sessionId: EntityId,
  status: SessionStatus
): Promise<LearningSession> {
  const { data, error } = await supabase
    .from('sessions')
    .update({ status })
    .eq('id', sessionId)
    .select('*, skill:skills(id, title)')
    .single()

  if (error) throw new Error(error.message)
  return data as LearningSession
}
