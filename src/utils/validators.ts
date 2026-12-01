import { z } from 'zod'

export const loginSchema = z.object({
  email: z.string().trim().email('Please enter a valid email address'),
  password: z.string().min(6, 'Password must be at least 6 characters'),
})

export const signupSchema = z
  .object({
    fullName: z.string().trim().min(2, 'Full name must be at least 2 characters').max(80),
    email: z.string().trim().email('Please enter a valid university or personal email'),
    password: z
      .string()
      .min(8, 'Password must be at least 8 characters')
      .regex(/[A-Za-z]/, 'Password must include at least one letter')
      .regex(/[0-9]/, 'Password must include at least one number'),
    confirmPassword: z.string().min(1, 'Please confirm your password'),
    university: z.string().trim().min(2, 'University name is required').max(120),
    department: z.string().trim().min(2, 'Department is required').max(100),
    semester: z.string().trim().min(1, 'Semester / Year is required').max(50),
    studentId: z.string().trim().max(50).optional().or(z.literal('')),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: 'Passwords do not match',
    path: ['confirmPassword'],
  })

export const forgotPasswordSchema = z.object({
  email: z.string().trim().email('Please enter a valid email address'),
})

export const resetPasswordSchema = z
  .object({
    password: z
      .string()
      .min(8, 'Password must be at least 8 characters')
      .regex(/[A-Za-z]/, 'Password must include at least one letter')
      .regex(/[0-9]/, 'Password must include at least one number'),
    confirmPassword: z.string().min(1, 'Please confirm your password'),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: 'Passwords do not match',
    path: ['confirmPassword'],
  })

export const profileEditSchema = z.object({
  full_name: z.string().trim().min(2, 'Full name is required').max(80),
  university: z.string().trim().min(2, 'University is required').max(120),
  department: z.string().trim().min(2, 'Department is required').max(100),
  semester: z.string().trim().min(1, 'Semester is required').max(50),
  student_id: z.string().trim().max(50).optional().or(z.literal('')),
  bio: z.string().trim().max(500, 'Bio cannot exceed 500 characters').optional().or(z.literal('')),
  preferred_language: z.string().trim().min(2, 'Preferred language is required').max(60),
  availability: z.string().trim().min(2, 'Availability is required').max(80),
  preferred_learning_method: z.enum(['Online', 'On Campus', 'Both']),
})

const entityIdString = (msg: string) =>
  z
    .string()
    .regex(/^([1-9]\d*|[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12})$/i, msg)

export const skillFormSchema = z.object({
  title: z.string().trim().min(3, 'Skill title must be at least 3 characters').max(100),
  category_id: entityIdString('Please choose a skill category'),
  description: z.string().trim().min(15, 'Description must be at least 15 characters').max(1500),
  skill_level: z.enum(['Beginner', 'Intermediate', 'Advanced']),
  teaching_method: z.enum(['Online', 'On Campus', 'Both']),
  availability: z.enum(['Weekdays', 'Weekends', 'Flexible', 'Specific Availability']),
  preferred_language: z.string().trim().min(2, 'Language is required').max(60),
  session_duration: z.string().trim().min(2, 'Session duration is required').max(50),
  exchange_type: z.enum(['Free', 'Skill Exchange']),
  max_learners: z
    .union([z.number().int().min(1).max(100), z.nan(), z.null()])
    .optional(),
  additional_info: z.string().trim().max(600).optional().or(z.literal('')),
  status: z.enum(['draft', 'published', 'unpublished']),
})

export const learningRequestSchema = z.object({
  message: z.string().trim().min(10, 'Tell the teacher what you want to learn (min 10 chars)').max(600),
  preferred_method: z.enum(['Online', 'On Campus', 'Both']),
  preferred_datetime: z.string().trim().max(120).optional().or(z.literal('')),
  additional_details: z.string().trim().max(400).optional().or(z.literal('')),
})

export const sessionSchema = z.object({
  connection_id: entityIdString('Select a connection'),
  scheduled_date: z.string().min(1, 'Pick a session date'),
  scheduled_time: z.string().trim().min(2, 'Specify a time (e.g., 4:00 PM)').max(40),
  notes: z.string().trim().max(500).optional().or(z.literal('')),
})

export const postSchema = z.object({
  content: z.string().trim().min(5, 'Post content must be at least 5 characters').max(2000),
  post_type: z.enum([
    'General',
    'Skill-related',
    'Question',
    'Project',
    'Learning Experience',
    'Resource',
    'Achievement',
    'Learning Partner Request',
  ]),
  related_skill_id: z.string().optional().or(z.literal('')),
})

export const commentSchema = z.object({
  content: z.string().trim().min(1, 'Comment cannot be empty').max(800),
})

export const contactSchema = z.object({
  name: z.string().trim().min(2, 'Name must be at least 2 characters').max(80),
  email: z.string().trim().email('Please enter a valid email address'),
  subject: z.string().trim().min(3, 'Subject must be at least 3 characters').max(120),
  message: z.string().trim().min(10, 'Message must be at least 10 characters').max(2000),
})

export const reportSchema = z.object({
  reason: z.string().trim().min(3, 'Please select or enter a reason').max(120),
  description: z.string().trim().max(500).optional().or(z.literal('')),
})

export const ALLOWED_IMAGE_TYPES = ['image/jpeg', 'image/png', 'image/webp']
export const MAX_AVATAR_BYTES = 3 * 1024 * 1024 // 3MB
export const MAX_IMAGE_BYTES = 5 * 1024 * 1024 // 5MB

export function validateImageFile(file: File, maxBytes = MAX_IMAGE_BYTES): string | null {
  if (!ALLOWED_IMAGE_TYPES.includes(file.type)) {
    return 'Only JPG, PNG, and WebP images are allowed.'
  }
  if (file.size > maxBytes) {
    const mb = Math.round(maxBytes / (1024 * 1024))
    return `Image size must be under ${mb}MB.`
  }
  return null
}
