import { supabase } from '../lib/supabase'
import type {
  AdminStats,
  ContactMessage,
  ContactStatus,
  ContentReport,
  EntityId,
  LearningRequest,
  Post,
  PostComment,
  Profile,
  ReportStatus,
  Skill,
  SkillStatus,
} from '../types/database'
import { getPublicProfilesByUserIds } from './profileService'

export async function getAdminStats(): Promise<AdminStats> {
  const { data, error } = await supabase.rpc('admin_get_dashboard_stats')
  if (error) throw new Error(error.message)
  return data as AdminStats
}

export async function getAllStudentsAdmin(search = ''): Promise<Profile[]> {
  let query = supabase
    .from('profiles')
    .select('*')
    .eq('is_demo', false)
    .order('created_at', { ascending: false })

  const trimmed = search.trim()
  if (trimmed) {
    const escaped = trimmed.replace(/[%_,()]/g, '')
    query = query.or(
      `full_name.ilike.%${escaped}%,email.ilike.%${escaped}%,university.ilike.%${escaped}%`
    )
  }

  const { data, error } = await query.limit(100)
  if (error) throw new Error(error.message)
  return (data ?? []) as Profile[]
}

export async function toggleUserSuspension(userId: string, suspend: boolean): Promise<void> {
  const { error } = await supabase.rpc('admin_toggle_suspension', {
    p_target_user_id: userId,
    p_suspend: suspend,
  })
  if (error) throw new Error(error.message)
}

export async function getAllSkillsAdmin(search = '', status = ''): Promise<Skill[]> {
  let query = supabase
    .from('skills')
    .select('*, profile:public_profiles(*), category:skill_categories(*)')
    .order('created_at', { ascending: false })

  if (status) query = query.eq('status', status)
  const trimmed = search.trim()
  if (trimmed) {
    const escaped = trimmed.replace(/[%_,()]/g, '')
    query = query.ilike('title', `%${escaped}%`)
  }

  const { data, error } = await query.limit(100)
  if (error) throw new Error(error.message)
  return (data ?? []) as Skill[]
}

export async function adminUpdateSkillStatus(skillId: EntityId, status: SkillStatus): Promise<void> {
  const { error } = await supabase.from('skills').update({ status }).eq('id', skillId)
  if (error) throw new Error(error.message)
}

export async function adminDeleteSkill(skillId: EntityId): Promise<void> {
  const { error } = await supabase.from('skills').delete().eq('id', skillId)
  if (error) throw new Error(error.message)
}

export async function getAllRequestsAdmin(status = ''): Promise<LearningRequest[]> {
  let query = supabase
    .from('learning_requests')
    .select('*, skill:skills(id, title, skill_level, teaching_method, exchange_type)')
    .order('created_at', { ascending: false })

  if (status) query = query.eq('status', status)

  const { data, error } = await query.limit(100)
  if (error) throw new Error(error.message)
  const rows = (data ?? []) as LearningRequest[]
  if (rows.length === 0) return []

  const userIds = rows.flatMap((r) => [r.learner_id, r.teacher_id])
  const profileMap = await getPublicProfilesByUserIds(userIds)

  return rows.map((r) => ({
    ...r,
    learner_profile: profileMap.get(r.learner_id),
    teacher_profile: profileMap.get(r.teacher_id),
  }))
}

export async function getAllPostsAdmin(): Promise<
  Array<Pick<Post, 'id' | 'user_id' | 'content' | 'post_type' | 'created_at' | 'profile'>>
> {
  const { data, error } = await supabase
    .from('posts')
    .select('id, user_id, content, post_type, created_at, profile:public_profiles(*)')
    .order('created_at', { ascending: false })
    .limit(100)

  if (error) throw new Error(error.message)
  return (data ?? []) as unknown as Array<
    Pick<Post, 'id' | 'user_id' | 'content' | 'post_type' | 'created_at' | 'profile'>
  >
}

export async function getAllCommentsAdmin(): Promise<PostComment[]> {
  const { data, error } = await supabase
    .from('post_comments')
    .select('*, profile:public_profiles(*)')
    .order('created_at', { ascending: false })
    .limit(100)

  if (error) throw new Error(error.message)
  return (data ?? []) as PostComment[]
}

export async function adminDeletePost(postId: EntityId): Promise<void> {
  const { error } = await supabase.from('posts').delete().eq('id', postId)
  if (error) throw new Error(error.message)
}

export async function adminDeleteComment(commentId: EntityId): Promise<void> {
  const { error } = await supabase.from('post_comments').delete().eq('id', commentId)
  if (error) throw new Error(error.message)
}

export async function getAllReports(status = ''): Promise<ContentReport[]> {
  let query = supabase
    .from('reports')
    .select('*')
    .order('created_at', { ascending: false })

  if (status) query = query.eq('status', status)
  const { data, error } = await query.limit(100)
  if (error) throw new Error(error.message)
  return (data ?? []) as ContentReport[]
}

export async function updateReportStatus(
  reportId: EntityId,
  status: ReportStatus,
  resolutionNotes = ''
): Promise<void> {
  const { error } = await supabase
    .from('reports')
    .update({ status, resolution_notes: resolutionNotes })
    .eq('id', reportId)
  if (error) throw new Error(error.message)
}

export async function getAllContactMessages(status = ''): Promise<ContactMessage[]> {
  let query = supabase
    .from('contact_messages')
    .select('*')
    .order('created_at', { ascending: false })

  if (status) query = query.eq('status', status)
  const { data, error } = await query.limit(100)
  if (error) throw new Error(error.message)
  return (data ?? []) as ContactMessage[]
}

export async function updateContactMessageStatus(
  id: EntityId,
  status: ContactStatus,
  adminNotes = ''
): Promise<void> {
  const { error } = await supabase
    .from('contact_messages')
    .update({ status, admin_notes: adminNotes })
    .eq('id', id)
  if (error) throw new Error(error.message)
}
