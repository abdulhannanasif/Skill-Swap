import { supabase } from '../lib/supabase'
import type {
  AvailabilityOption,
  EntityId,
  ExchangeType,
  Skill,
  SkillCategory,
  SkillLevel,
  SkillStatus,
  TeachingMethod,
} from '../types/database'

export interface ExploreSkillsParams {
  search?: string
  categoryId?: string
  level?: SkillLevel | ''
  method?: TeachingMethod | ''
  university?: string
  availability?: AvailabilityOption | ''
  exchangeType?: ExchangeType | ''
  sort?: 'latest' | 'relevant'
  page?: number
  pageSize?: number
}

export interface ExploreSkillsResult {
  skills: Skill[]
  totalCount: number
}

export async function getCategories(): Promise<SkillCategory[]> {
  const { data, error } = await supabase
    .from('skill_categories')
    .select('*')
    .order('name', { ascending: true })

  if (error) throw new Error(error.message)
  return (data ?? []) as SkillCategory[]
}

export async function getFeaturedSkills(limit = 6): Promise<Skill[]> {
  const { data, error } = await supabase
    .from('skills')
    .select('*, profile:public_profiles(*), category:skill_categories(*)')
    .eq('status', 'published')
    .order('created_at', { ascending: false })
    .limit(limit)

  if (error) throw new Error(error.message)
  return (data ?? []) as Skill[]
}

export async function exploreSkills(
  params: ExploreSkillsParams = {}
): Promise<ExploreSkillsResult> {
  const {
    search = '',
    categoryId = '',
    level = '',
    method = '',
    university = '',
    availability = '',
    exchangeType = '',
    sort = 'latest',
    page = 1,
    pageSize = 9,
  } = params

  let query = supabase
    .from('skills')
    .select('*, profile:public_profiles!inner(*), category:skill_categories(*)', {
      count: 'exact',
    })
    .eq('status', 'published')

  if (categoryId) query = query.eq('category_id', categoryId)
  if (level) query = query.eq('skill_level', level)
  if (method) query = query.eq('teaching_method', method)
  if (availability) query = query.eq('availability', availability)
  if (exchangeType) query = query.eq('exchange_type', exchangeType)
  if (university.trim()) {
    query = query.ilike('profile.university', `%${university.trim()}%`)
  }

  // Note: PostgREST `.or()` across embedded tables is limited, so when `search`
  // includes teacher name we fetch matching profiles or filter cleanly on server/client
  const trimmedSearch = search.trim()
  if (trimmedSearch) {
    const { data: matchedProfiles } = await supabase
      .from('public_profiles')
      .select('id')
      .ilike('full_name', `%${trimmedSearch}%`)

    const profileIds = (matchedProfiles ?? []).map((p) => p.id)
    const escaped = trimmedSearch.replace(/[%_,()]/g, '')
    if (profileIds.length > 0) {
      query = query.or(
        `title.ilike.%${escaped}%,description.ilike.%${escaped}%,profile_id.in.(${profileIds.join(',')})`
      )
    } else {
      query = query.or(`title.ilike.%${escaped}%,description.ilike.%${escaped}%`)
    }
  }

  const from = (page - 1) * pageSize
  const to = from + pageSize - 1

  const { data, error, count } = await query
    .order('created_at', { ascending: false })
    .range(from, to)

  if (error) throw new Error(error.message)
  let skills = (data ?? []) as Skill[]

  if (sort === 'relevant' && trimmedSearch) {
    const q = trimmedSearch.toLowerCase()
    skills = [...skills].sort((a, b) => {
      const aTitle = a.title.toLowerCase().includes(q) ? 2 : 0
      const bTitle = b.title.toLowerCase().includes(q) ? 2 : 0
      const aTeacher = a.profile?.full_name.toLowerCase().includes(q) ? 1 : 0
      const bTeacher = b.profile?.full_name.toLowerCase().includes(q) ? 1 : 0
      return bTitle + bTeacher - (aTitle + aTeacher)
    })
  }

  return {
    skills,
    totalCount: count ?? skills.length,
  }
}

export async function getSkillById(skillId: EntityId): Promise<Skill | null> {
  const { data, error } = await supabase
    .from('skills')
    .select('*, profile:public_profiles(*), category:skill_categories(*)')
    .eq('id', skillId)
    .maybeSingle()

  if (error) throw new Error(error.message)
  return data as Skill | null
}

export async function getMySkills(userId: string): Promise<Skill[]> {
  const { data, error } = await supabase
    .from('skills')
    .select('*, profile:public_profiles(*), category:skill_categories(*)')
    .eq('user_id', userId)
    .neq('status', 'removed')
    .order('created_at', { ascending: false })

  if (error) throw new Error(error.message)
  return (data ?? []) as Skill[]
}

export async function getSkillsByProfileId(profileId: EntityId): Promise<Skill[]> {
  const { data, error } = await supabase
    .from('skills')
    .select('*, profile:public_profiles(*), category:skill_categories(*)')
    .eq('profile_id', profileId)
    .eq('status', 'published')
    .order('created_at', { ascending: false })

  if (error) throw new Error(error.message)
  return (data ?? []) as Skill[]
}

export interface UpsertSkillInput {
  category_id: EntityId
  title: string
  description: string
  skill_level: SkillLevel
  teaching_method: TeachingMethod
  availability: AvailabilityOption
  preferred_language: string
  session_duration: string
  exchange_type: ExchangeType
  max_learners: number | null
  additional_info: string
  image_url: string
  status: Extract<SkillStatus, 'draft' | 'published' | 'unpublished'>
}

export async function createSkill(
  userId: string,
  profileId: EntityId,
  input: UpsertSkillInput
): Promise<Skill> {
  const { data, error } = await supabase
    .from('skills')
    .insert({
      ...input,
      user_id: userId,
      profile_id: profileId,
    })
    .select('*, profile:public_profiles(*), category:skill_categories(*)')
    .single()

  if (error) throw new Error(error.message)
  return data as Skill
}

export async function updateSkill(
  skillId: EntityId,
  input: Partial<UpsertSkillInput>
): Promise<Skill> {
  const { data, error } = await supabase
    .from('skills')
    .update(input)
    .eq('id', skillId)
    .select('*, profile:public_profiles(*), category:skill_categories(*)')
    .single()

  if (error) throw new Error(error.message)
  return data as Skill
}

export async function deleteSkill(skillId: EntityId): Promise<void> {
  const { error } = await supabase.from('skills').delete().eq('id', skillId)
  if (error) throw new Error(error.message)
}

export async function getDistinctUniversities(): Promise<string[]> {
  const { data, error } = await supabase
    .from('public_profiles')
    .select('university')
    .eq('is_suspended', false)
    .neq('university', '')

  if (error) throw new Error(error.message)
  const set = new Set<string>()
  for (const row of data ?? []) {
    if (row.university) set.add(row.university)
  }
  return Array.from(set).sort()
}
