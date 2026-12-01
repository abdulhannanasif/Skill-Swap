import { supabase } from '../lib/supabase'
import type { EntityId, Post, PostComment, PostType } from '../types/database'

export interface FetchPostsParams {
  search?: string
  postType?: PostType | ''
  page?: number
  pageSize?: number
  currentUserId?: string
}

export interface FetchPostsResult {
  posts: Post[]
  totalCount: number
}

interface RawPostRow {
  id: EntityId
  user_id: string | null
  profile_id: EntityId
  content: string
  image_url: string
  post_type: PostType
  related_skill_id: EntityId | null
  created_at: string
  updated_at: string
  profile?: Post['profile']
  related_skill?: Post['related_skill']
}

async function hydratePosts(rawPosts: RawPostRow[], currentUserId?: string): Promise<Post[]> {
  if (rawPosts.length === 0) return []
  const postIds = rawPosts.map((p) => p.id)

  const [likesRes, commentsRes] = await Promise.all([
    supabase.from('post_likes').select('post_id, user_id').in('post_id', postIds),
    supabase.from('post_comments').select('post_id').in('post_id', postIds),
  ])

  if (likesRes.error) throw new Error(likesRes.error.message)
  if (commentsRes.error) throw new Error(commentsRes.error.message)

  const likeCountMap = new Map<string, number>()
  const likedByMeSet = new Set<string>()
  for (const like of likesRes.data ?? []) {
    const key = String(like.post_id)
    likeCountMap.set(key, (likeCountMap.get(key) ?? 0) + 1)
    if (currentUserId && like.user_id === currentUserId) {
      likedByMeSet.add(key)
    }
  }

  const commentCountMap = new Map<string, number>()
  for (const comment of commentsRes.data ?? []) {
    const key = String(comment.post_id)
    commentCountMap.set(key, (commentCountMap.get(key) ?? 0) + 1)
  }

  return rawPosts.map((p) => {
    const key = String(p.id)
    return {
      ...p,
      like_count: likeCountMap.get(key) ?? 0,
      comment_count: commentCountMap.get(key) ?? 0,
      liked_by_me: likedByMeSet.has(key),
    }
  })
}

export async function getPosts(params: FetchPostsParams = {}): Promise<FetchPostsResult> {
  const { search = '', postType = '', page = 1, pageSize = 10, currentUserId } = params

  let query = supabase
    .from('posts')
    .select(
      '*, profile:public_profiles!inner(*), related_skill:skills(id, title)',
      { count: 'exact' }
    )

  if (postType) query = query.eq('post_type', postType)
  const trimmed = search.trim()
  if (trimmed) {
    const escaped = trimmed.replace(/[%_,()]/g, '')
    query = query.ilike('content', `%${escaped}%`)
  }

  const from = (page - 1) * pageSize
  const to = from + pageSize - 1

  const { data, error, count } = await query
    .order('created_at', { ascending: false })
    .range(from, to)

  if (error) throw new Error(error.message)

  const posts = await hydratePosts((data ?? []) as RawPostRow[], currentUserId)
  return {
    posts,
    totalCount: count ?? posts.length,
  }
}

export async function getRecentPosts(limit = 3, currentUserId?: string): Promise<Post[]> {
  const { data, error } = await supabase
    .from('posts')
    .select('*, profile:public_profiles!inner(*), related_skill:skills(id, title)')
    .order('created_at', { ascending: false })
    .limit(limit)

  if (error) throw new Error(error.message)
  return hydratePosts((data ?? []) as RawPostRow[], currentUserId)
}

export async function getPostsByUserId(userId: string, currentUserId?: string): Promise<Post[]> {
  const { data, error } = await supabase
    .from('posts')
    .select('*, profile:public_profiles!inner(*), related_skill:skills(id, title)')
    .eq('user_id', userId)
    .order('created_at', { ascending: false })
    .limit(10)

  if (error) throw new Error(error.message)
  return hydratePosts((data ?? []) as RawPostRow[], currentUserId)
}

export async function createPost(input: {
  userId: string
  profileId: EntityId
  content: string
  postType: PostType
  imageUrl?: string
  relatedSkillId?: EntityId | null
}): Promise<Post> {
  const { data, error } = await supabase
    .from('posts')
    .insert({
      user_id: input.userId,
      profile_id: input.profileId,
      content: input.content.trim(),
      post_type: input.postType,
      image_url: input.imageUrl ?? '',
      related_skill_id: input.relatedSkillId || null,
    })
    .select('*, profile:public_profiles(*), related_skill:skills(id, title)')
    .single()

  if (error) throw new Error(error.message)
  return {
    ...(data as RawPostRow),
    like_count: 0,
    comment_count: 0,
    liked_by_me: false,
  }
}

export async function updatePost(
  postId: EntityId,
  updates: {
    content: string
    post_type: PostType
    related_skill_id?: EntityId | null
  }
): Promise<void> {
  const { error } = await supabase
    .from('posts')
    .update({
      content: updates.content.trim(),
      post_type: updates.post_type,
      related_skill_id: updates.related_skill_id || null,
    })
    .eq('id', postId)

  if (error) throw new Error(error.message)
}

export async function deletePost(postId: EntityId): Promise<void> {
  const { error } = await supabase.from('posts').delete().eq('id', postId)
  if (error) throw new Error(error.message)
}

export async function togglePostLike(
  postId: EntityId,
  userId: string,
  currentlyLiked: boolean
): Promise<boolean> {
  if (currentlyLiked) {
    const { error } = await supabase
      .from('post_likes')
      .delete()
      .eq('post_id', postId)
      .eq('user_id', userId)
    if (error) throw new Error(error.message)
    return false
  } else {
    const { error } = await supabase
      .from('post_likes')
      .insert({ post_id: postId, user_id: userId })
    if (error && !error.message.includes('duplicate')) {
      throw new Error(error.message)
    }
    return true
  }
}

export async function getComments(postId: EntityId): Promise<PostComment[]> {
  const { data, error } = await supabase
    .from('post_comments')
    .select('*, profile:public_profiles(*)')
    .eq('post_id', postId)
    .order('created_at', { ascending: true })

  if (error) throw new Error(error.message)
  return (data ?? []) as PostComment[]
}

export async function addComment(input: {
  postId: EntityId
  userId: string
  profileId: EntityId
  content: string
  parentCommentId?: EntityId | null
}): Promise<PostComment> {
  const { data, error } = await supabase
    .from('post_comments')
    .insert({
      post_id: input.postId,
      user_id: input.userId,
      profile_id: input.profileId,
      content: input.content.trim(),
      parent_comment_id: input.parentCommentId ?? null,
    })
    .select('*, profile:public_profiles(*)')
    .single()

  if (error) throw new Error(error.message)
  return data as PostComment
}

export async function updateComment(commentId: EntityId, content: string): Promise<void> {
  const { error } = await supabase
    .from('post_comments')
    .update({ content: content.trim() })
    .eq('id', commentId)
  if (error) throw new Error(error.message)
}

export async function deleteComment(commentId: EntityId): Promise<void> {
  const { error } = await supabase.from('post_comments').delete().eq('id', commentId)
  if (error) throw new Error(error.message)
}

export async function getCommunityOverviewStats(): Promise<{
  totalPosts: number
  totalComments: number
  totalStudents: number
}> {
  const [postsRes, commentsRes, profilesRes] = await Promise.all([
    supabase.from('posts').select('id', { count: 'exact', head: true }),
    supabase.from('post_comments').select('id', { count: 'exact', head: true }),
    supabase
      .from('public_profiles')
      .select('id', { count: 'exact', head: true })
      .eq('is_suspended', false),
  ])

  return {
    totalPosts: postsRes.count ?? 0,
    totalComments: commentsRes.count ?? 0,
    totalStudents: profilesRes.count ?? 0,
  }
}
