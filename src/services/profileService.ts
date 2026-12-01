import { supabase } from '../lib/supabase'
import type { EntityId, LearningSkill, Profile, PublicProfile, SkillLevel } from '../types/database'

export async function getMyProfile(userId: string): Promise<Profile | null> {
  const { data, error } = await supabase
    .from('profiles')
    .select('*')
    .eq('user_id', userId)
    .maybeSingle()

  if (error) throw new Error(error.message)
  return data as Profile | null
}

export async function getPublicProfileById(profileId: EntityId): Promise<PublicProfile | null> {
  const { data, error } = await supabase
    .from('public_profiles')
    .select('*')
    .eq('id', profileId)
    .maybeSingle()

  if (error) throw new Error(error.message)
  return data as PublicProfile | null
}

export async function getPublicProfileByUserId(userId: string): Promise<PublicProfile | null> {
  const { data, error } = await supabase
    .from('public_profiles')
    .select('*')
    .eq('user_id', userId)
    .maybeSingle()

  if (error) throw new Error(error.message)
  return data as PublicProfile | null
}

export async function getPublicProfilesByUserIds(
  userIds: string[]
): Promise<Map<string, PublicProfile>> {
  const uniqueIds = Array.from(new Set(userIds.filter(Boolean)))
  if (uniqueIds.length === 0) return new Map()

  const { data, error } = await supabase
    .from('public_profiles')
    .select('*')
    .in('user_id', uniqueIds)

  if (error) throw new Error(error.message)
  const map = new Map<string, PublicProfile>()
  for (const row of (data ?? []) as PublicProfile[]) {
    if (row.user_id) map.set(row.user_id, row)
  }
  return map
}

export async function updateMyProfile(
  userId: string,
  updates: Partial<
    Pick<
      Profile,
      | 'full_name'
      | 'university'
      | 'department'
      | 'semester'
      | 'student_id'
      | 'bio'
      | 'avatar_url'
      | 'preferred_language'
      | 'availability'
      | 'preferred_learning_method'
    >
  >
): Promise<Profile> {
  const { data, error } = await supabase
    .from('profiles')
    .update(updates)
    .eq('user_id', userId)
    .select()
    .single()

  if (error) throw new Error(error.message)
  return data as Profile
}

export async function getLearningSkills(userId: string): Promise<LearningSkill[]> {
  const { data, error } = await supabase
    .from('learning_skills')
    .select('*, category:skill_categories(*)')
    .eq('user_id', userId)
    .order('created_at', { ascending: false })

  if (error) throw new Error(error.message)
  return (data ?? []) as LearningSkill[]
}

export async function addLearningSkill(payload: {
  user_id: string
  category_id: EntityId | null
  skill_name: string
  proficiency_target: SkillLevel
}): Promise<LearningSkill> {
  const { data, error } = await supabase
    .from('learning_skills')
    .insert(payload)
    .select('*, category:skill_categories(*)')
    .single()

  if (error) throw new Error(error.message)
  return data as LearningSkill
}

export async function deleteLearningSkill(id: EntityId): Promise<void> {
  const { error } = await supabase.from('learning_skills').delete().eq('id', id)
  if (error) throw new Error(error.message)
}

export async function getSuggestedStudents(
  excludeUserId?: string,
  limit = 5
): Promise<PublicProfile[]> {
  let query = supabase
    .from('public_profiles')
    .select('*')
    .eq('is_suspended', false)
    .order('is_demo', { ascending: true })
    .order('created_at', { ascending: false })
    .limit(limit + 1)

  if (excludeUserId) {
    query = query.or(`user_id.is.null,user_id.neq.${excludeUserId}`)
  }

  const { data, error } = await query
  if (error) throw new Error(error.message)
  return ((data ?? []) as PublicProfile[]).slice(0, limit)
}
