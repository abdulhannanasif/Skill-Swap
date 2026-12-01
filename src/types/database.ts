export type EntityId = string | number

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
  id: EntityId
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
  id: EntityId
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
  id: EntityId
  name: string
  slug: string
  description: string
  icon: string
  created_at: string
}

export interface Skill {
  id: EntityId
  user_id: string | null
  profile_id: EntityId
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
  status: SkillStatus
  created_at: string
  updated_at: string
  profile?: PublicProfile
  category?: SkillCategory
}

export interface LearningSkill {
  id: EntityId
  user_id: string
  category_id: EntityId | null
  skill_name: string
  proficiency_target: SkillLevel
  created_at: string
  category?: SkillCategory | null
}

export interface LearningRequest {
  id: EntityId
  learner_id: string
  skill_id: EntityId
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
  id: EntityId
  user_a: string
  user_b: string
  skill_id: EntityId | null
  request_id: EntityId | null
  status: ConnectionStatus
  created_at: string
  skill?: Pick<Skill, 'id' | 'title' | 'teaching_method'> | null
  other_profile?: PublicProfile
  conversation_id?: EntityId | null
}

export interface LearningSession {
  id: EntityId
  connection_id: EntityId
  skill_id: EntityId | null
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
  id: EntityId
  connection_id: EntityId
  connection_status: ConnectionStatus
  skill_id: EntityId | null
  skill_title: string
  other_user_id: string
  other_profile_id: EntityId | null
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
  id: EntityId
  conversation_id: EntityId
  sender_id: string
  message_text: string
  read_at: string | null
  created_at: string
}

export interface Post {
  id: EntityId
  user_id: string | null
  profile_id: EntityId
  content: string
  image_url: string
  post_type: PostType
  related_skill_id: EntityId | null
  created_at: string
  updated_at: string
  profile?: PublicProfile
  related_skill?: Pick<Skill, 'id' | 'title'> | null
  like_count: number
  comment_count: number
  liked_by_me: boolean
}

export interface PostComment {
  id: EntityId
  post_id: EntityId
  user_id: string
  profile_id: EntityId
  parent_comment_id: EntityId | null
  content: string
  created_at: string
  updated_at: string
  profile?: PublicProfile
}

export interface NotificationItem {
  id: EntityId
  user_id: string
  actor_id: string | null
  type: NotificationType
  title: string
  message: string
  related_entity_id: EntityId | null
  related_route: string
  is_read: boolean
  created_at: string
}

export interface ContactMessage {
  id: EntityId
  name: string
  email: string
  subject: string
  message: string
  status: ContactStatus
  admin_notes: string
  created_at: string
}

export interface ContentReport {
  id: EntityId
  reporter_id: string
  entity_type: ReportEntityType
  entity_id: EntityId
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
