import { describe, expect, it, vi } from 'vitest'
import { render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter } from 'react-router-dom'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { ToastProvider } from '../context/ToastContext'
import { SkillCard } from '../components/skills/SkillCard'
import { ConfirmDialog } from '../components/common/ConfirmDialog'
import { ContactPage } from '../pages/public/ContactPage'
import type { Skill } from '../types/database'
import * as contactService from '../services/contactAndReportsService'

const sampleSkill: Skill = {
  id: '30000000-0000-0000-0000-000000000001',
  user_id: 'user-1',
  profile_id: 'prof-1',
  category_id: 'cat-1',
  title: 'Python Programming for Beginners',
  description: 'Learn variables, loops, and functions with practical exercises.',
  skill_level: 'Beginner',
  teaching_method: 'Both',
  availability: 'Weekends',
  preferred_language: 'English',
  session_duration: '60 mins',
  exchange_type: 'Free',
  max_learners: 5,
  additional_info: '',
  image_url: '',
  status: 'published',
  created_at: new Date().toISOString(),
  updated_at: new Date().toISOString(),
  category: {
    id: 'cat-1',
    name: 'Programming & Technology',
    slug: 'programming-technology',
    description: '',
    icon: 'Code2',
    created_at: new Date().toISOString(),
  },
  profile: {
    id: 'prof-1',
    user_id: 'user-1',
    full_name: 'Ahmed Hassan',
    university: 'NUST Islamabad',
    department: 'Computer Science',
    semester: '6th Semester',
    bio: '',
    avatar_url: '',
    preferred_language: 'English',
    availability: 'Weekends',
    preferred_learning_method: 'Both',
    is_demo: false,
    is_suspended: false,
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
  },
}

describe('Core UI Components & Forms', () => {
  it('renders SkillCard with teacher, category, badges, and View Details link', () => {
    render(
      <MemoryRouter>
        <SkillCard skill={sampleSkill} />
      </MemoryRouter>
    )

    expect(screen.getByText('Python Programming for Beginners')).toBeInTheDocument()
    expect(screen.getByText('Programming & Technology')).toBeInTheDocument()
    expect(screen.getByText('Ahmed Hassan')).toBeInTheDocument()
    expect(screen.getByText('NUST Islamabad')).toBeInTheDocument()
    expect(screen.getByRole('link', { name: /View Details/i })).toHaveAttribute(
      'href',
      `/skills/${sampleSkill.id}`
    )
  })

  it('invokes ConfirmDialog callbacks properly', async () => {
    const user = userEvent.setup()
    const onConfirm = vi.fn()
    const onCancel = vi.fn()

    render(
      <ConfirmDialog
        open
        title="Delete Skill"
        description="Confirm deletion"
        confirmLabel="Delete"
        onConfirm={onConfirm}
        onCancel={onCancel}
      />
    )

    await user.click(screen.getByRole('button', { name: 'Delete' }))
    expect(onConfirm).toHaveBeenCalledTimes(1)

    await user.click(screen.getByRole('button', { name: 'Cancel' }))
    expect(onCancel).toHaveBeenCalledTimes(1)
  })

  it('validates and submits ContactPage form through contact service', async () => {
    const user = userEvent.setup()
    const spy = vi
      .spyOn(contactService, 'submitContactMessage')
      .mockResolvedValueOnce(undefined)

    const qc = new QueryClient()
    render(
      <QueryClientProvider client={qc}>
        <ToastProvider>
          <MemoryRouter>
            <ContactPage />
          </MemoryRouter>
        </ToastProvider>
      </QueryClientProvider>
    )

    await user.type(screen.getByPlaceholderText('Ahmed Hassan'), 'Sara Naveed')
    await user.type(screen.getByPlaceholderText('you@university.edu'), 'sara@campus.edu')
    await user.type(
      screen.getByPlaceholderText('Question about campus onboarding'),
      'Campus Club Collaboration'
    )
    await user.type(
      screen.getByPlaceholderText('Write your message here...'),
      'Hello! Our student club wants to onboard 50 mentors.'
    )

    await user.click(screen.getByRole('button', { name: /Send Message/i }))

    await waitFor(() => {
      expect(spy).toHaveBeenCalledWith({
        name: 'Sara Naveed',
        email: 'sara@campus.edu',
        subject: 'Campus Club Collaboration',
        message: 'Hello! Our student club wants to onboard 50 mentors.',
      })
    })

    expect(await screen.findByText(/Message Received!/i)).toBeInTheDocument()
  })
})
