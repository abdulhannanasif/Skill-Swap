export type UserRole = 'student' | 'admin'
export type SkillLevel = 'Beginner' | 'Intermediate' | 'Advanced'
export type TeachingMethod = 'Online' | 'On Campus' | 'Both'
export type AvailabilityOption = 'Weekdays' | 'Weekends' | 'Flexible' | 'Specific Availability'
export type ExchangeType = 'Free' | 'Skill Exchange'
export type SkillStatus = 'draft' | 'published' | 'unpublished' | 'removed'
export type RequestStatus = 'pending' | 'accepted' | 'rejected' | 'cancelled' | 'completed'
export type ConnectionStatus = 'active' | 'completed' | 'removed'
export type SessionStatus = 'scheduled' | 'completed' | 'cancelled'
export type PostType =
  | 'General'
  | 'Skill-related'
  | 'Question'
  | 'Project'
  | 'Learning Experience'
  | 'Resource'
  | 'Achievement'
  | 'Learning Partner Request'
export type NotificationType =
  | 'learning_request'
  | 'request_accepted'
  | 'request_rejected'
  | 'new_message'
  | 'post_like'
  | 'post_comment'
  | 'comment_reply'
  | 'connection_created'
  | 'system'
export type ContactStatus = 'open' | 'in_review' | 'resolved'
export type ReportEntityType = 'post' | 'comment' | 'profile' | 'skill'
export type ReportStatus = 'pending' | 'reviewed' | 'resolved' | 'dismissed'

export const SKILL_LEVELS: readonly SkillLevel[] = ['Beginner', 'Intermediate', 'Advanced']
export const TEACHING_METHODS: readonly TeachingMethod[] = ['Online', 'On Campus', 'Both']
export const AVAILABILITY_OPTIONS: readonly AvailabilityOption[] = [
  'Weekdays',
  'Weekends',
  'Flexible',
  'Specific Availability',
]
export const EXCHANGE_TYPES: readonly ExchangeType[] = ['Free', 'Skill Exchange']
export const POST_TYPES: readonly PostType[] = [
  'General',
  'Skill-related',
  'Question',
  'Project',
  'Learning Experience',
  'Resource',
  'Achievement',
  'Learning Partner Request',
]

export interface Profile {
  id: string
  user_id: string | null
  full_name: string
  email?: string
  university: string
  department: string
  semester: string
  student_id?: string
  bio: string
  avatar_url: string
  preferred_language: string
  availability: string
  preferred_learning_method: TeachingMethod
  is_demo: boolean
  is_suspended: boolean
  created_at: string
  updated_at: string
}

export interface PublicProfile {
  id: string
  user_id: string | null
  full_name: string
  university: string
  department: string
  semester: string
  bio: string
  avatar_url: string
  preferred_language: string
  availability: string
  preferred_learning_method: TeachingMethod
  is_demo: boolean
  is_suspended: boolean
  created_at: string
  updated_at: string
}

export interface SkillCategory {
  id: string
  name: string
  slug: string
  description: string
  icon: string
  created_at: string
}

export interface Skill {
  id: string
  user_id: string | null
  profile_id: string
  category_id: string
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
  status: SkillStatus
  created_at: string
  updated_at: string
  profile?: PublicProfile
  category?: SkillCategory
}

export interface LearningSkill {
  id: string
  user_id: string
  category_id: string | null
  skill_name: string
  proficiency_target: SkillLevel
  created_at: string
  category?: SkillCategory | null
}

export interface LearningRequest {
  id: string
  learner_id: string
  skill_id: string
  teacher_id: string
  message: string
  preferred_method: TeachingMethod
  preferred_datetime: string
  additional_details: string
  status: RequestStatus
  created_at: string
  updated_at: string
  skill?: Pick<Skill, 'id' | 'title' | 'skill_level' | 'teaching_method' | 'exchange_type'>
  learner_profile?: PublicProfile
  teacher_profile?: PublicProfile
}

export interface Connection {
  id: string
  user_a: string
  user_b: string
  skill_id: string | null
  request_id: string | null
  status: ConnectionStatus
  created_at: string
  skill?: Pick<Skill, 'id' | 'title' | 'teaching_method'> | null
  other_profile?: PublicProfile
  conversation_id?: string | null
}

export interface LearningSession {
  id: string
  connection_id: string
  skill_id: string | null
  created_by: string
  scheduled_date: string
  scheduled_time: string
  status: SessionStatus
  notes: string
  created_at: string
  updated_at: string
  skill?: Pick<Skill, 'id' | 'title'> | null
  connection?: Connection
}

export interface ConversationMeta {
  id: string
  connection_id: string
  connection_status: ConnectionStatus
  skill_id: string | null
  skill_title: string
  other_user_id: string
  other_profile_id: string | null
  other_full_name: string
  other_avatar_url: string
  other_university: string
  other_department: string
  last_message_text: string | null
  last_message_sender_id: string | null
  last_message_at: string | null
  unread_count: number
  created_at: string
}

export interface Message {
  id: string
  conversation_id: string
  sender_id: string
  message_text: string
  read_at: string | null
  created_at: string
}

export interface Post {
  id: string
  user_id: string | null
  profile_id: string
  content: string
  image_url: string
  post_type: PostType
  related_skill_id: string | null
  created_at: string
  updated_at: string
  profile?: PublicProfile
  related_skill?: Pick<Skill, 'id' | 'title'> | null
  like_count: number
  comment_count: number
  liked_by_me: boolean
}

export interface PostComment {
  id: string
  post_id: string
  user_id: string
  profile_id: string
  parent_comment_id: string | null
  content: string
  created_at: string
  updated_at: string
  profile?: PublicProfile
}

export interface NotificationItem {
  id: string
  user_id: string
  actor_id: string | null
  type: NotificationType
  title: string
  message: string
  related_entity_id: string | null
  related_route: string
  is_read: boolean
  created_at: string
}

export interface ContactMessage {
  id: string
  name: string
  email: string
  subject: string
  message: string
  status: ContactStatus
  admin_notes: string
  created_at: string
}

export interface ContentReport {
  id: string
  reporter_id: string
  entity_type: ReportEntityType
  entity_id: string
  reason: string
  description: string
  status: ReportStatus
  resolution_notes: string
  created_at: string
}

export interface AdminStats {
  total_students: number
  total_skills: number
  active_skills: number
  learning_requests: number
  connections: number
  community_posts: number
  contact_messages: number
  open_reports: number
}
