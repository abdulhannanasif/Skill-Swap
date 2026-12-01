import { supabase } from '../lib/supabase'
import type { EntityId, ReportEntityType } from '../types/database'

export async function submitContactMessage(input: {
  name: string
  email: string
  subject: string
  message: string
}): Promise<void> {
  const { error } = await supabase.from('contact_messages').insert({
    name: input.name.trim(),
    email: input.email.trim(),
    subject: input.subject.trim(),
    message: input.message.trim(),
    status: 'open',
    admin_notes: '',
  })

  if (error) throw new Error(error.message)
}

export async function submitReport(input: {
  reporterId: string
  entityType: ReportEntityType
  entityId: EntityId
  reason: string
  description?: string
}): Promise<void> {
  const { error } = await supabase.from('reports').insert({
    reporter_id: input.reporterId,
    entity_type: input.entityType,
    entity_id: input.entityId,
    reason: input.reason.trim(),
    description: input.description?.trim() ?? '',
    status: 'pending',
  })

  if (error) throw new Error(error.message)
}
