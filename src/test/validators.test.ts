import { describe, expect, it } from 'vitest'
import {
  contactSchema,
  learningRequestSchema,
  loginSchema,
  postSchema,
  signupSchema,
  skillFormSchema,
  validateImageFile,
} from '../utils/validators'

describe('Zod Form Validators', () => {
  it('validates signup form and enforces matching strong passwords', () => {
    const valid = signupSchema.safeParse({
      fullName: 'Ahmed Hassan',
      email: 'ahmed@nust.edu.pk',
      password: 'Password123',
      confirmPassword: 'Password123',
      university: 'NUST',
      department: 'Computer Science',
      semester: '6th Semester',
      studentId: '2024-CS-101',
    })
    expect(valid.success).toBe(true)

    const mismatched = signupSchema.safeParse({
      fullName: 'Ahmed Hassan',
      email: 'ahmed@nust.edu.pk',
      password: 'Password123',
      confirmPassword: 'Password999',
      university: 'NUST',
      department: 'Computer Science',
      semester: '6th Semester',
    })
    expect(mismatched.success).toBe(false)
  })

  it('rejects invalid login email and short password', () => {
    const invalid = loginSchema.safeParse({
      email: 'not-an-email',
      password: '123',
    })
    expect(invalid.success).toBe(false)
  })

  it('validates skill creation payload with sequential or legacy category IDs', () => {
    const valid = skillFormSchema.safeParse({
      title: 'Python Programming for Beginners',
      category_id: '1',
      description: 'Learn variables, functions, OOP, and real automation scripts step by step.',
      skill_level: 'Beginner',
      teaching_method: 'Both',
      availability: 'Weekends',
      preferred_language: 'English',
      session_duration: '60 mins',
      exchange_type: 'Free',
      status: 'published',
    })
    expect(valid.success).toBe(true)

    const invalidCat = skillFormSchema.safeParse({
      title: 'Python Programming for Beginners',
      category_id: '0',
      description: 'Learn variables, functions, OOP, and real automation scripts step by step.',
      skill_level: 'Beginner',
      teaching_method: 'Both',
      availability: 'Weekends',
      preferred_language: 'English',
      session_duration: '60 mins',
      exchange_type: 'Free',
      status: 'published',
    })
    expect(invalidCat.success).toBe(false)
  })

  it('validates learning request, post, and contact schemas', () => {
    expect(
      learningRequestSchema.safeParse({
        message: 'Hi Ahmed, I would love to learn Python loops and lists this weekend!',
        preferred_method: 'Online',
      }).success
    ).toBe(true)

    expect(
      postSchema.safeParse({
        content: 'Just finished a peer React study session!',
        post_type: 'Learning Experience',
      }).success
    ).toBe(true)

    expect(
      contactSchema.safeParse({
        name: 'Sara',
        email: 'sara@campus.edu',
        subject: 'Partnership',
        message: 'We would love to host a campus skill swap day.',
      }).success
    ).toBe(true)
  })

  it('enforces allowed image mime types and max file size', () => {
    const validPng = new File(['abc'], 'avatar.png', { type: 'image/png' })
    expect(validateImageFile(validPng)).toBeNull()

    const invalidPdf = new File(['abc'], 'doc.pdf', { type: 'application/pdf' })
    expect(validateImageFile(invalidPdf)).toMatch(/JPG, PNG, and WebP/)

    const hugeFile = new File([new Uint8Array(6 * 1024 * 1024)], 'big.jpg', {
      type: 'image/jpeg',
    })
    expect(validateImageFile(hugeFile)).toMatch(/under 5MB/)
  })
})
