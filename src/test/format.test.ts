import { describe, expect, it } from 'vitest'
import {
  calculateProfileCompletion,
  getErrorMessage,
  getInitials,
  sameId,
} from '../utils/format'

describe('Formatting & Profile Helpers', () => {
  it('compares entity IDs safely across numbers and strings', () => {
    expect(sameId(1, '1')).toBe(true)
    expect(sameId('42', 42)).toBe(true)
    expect(sameId(1, 2)).toBe(false)
    expect(sameId(null, '1')).toBe(false)
    expect(sameId(1, undefined)).toBe(false)
  })

  it('computes clean student initials', () => {
    expect(getInitials('Ahmed Hassan')).toBe('AH')
    expect(getInitials('Sara')).toBe('SA')
    expect(getInitials('   ')).toBe('SS')
  })

  it('calculates profile completion percentage accurately', () => {
    expect(
      calculateProfileCompletion({
        full_name: 'Ahmed',
        university: 'NUST',
        department: 'CS',
        semester: '6th',
        bio: 'I love teaching Python',
        avatar_url: 'https://example.com/a.png',
        preferred_language: 'English',
        availability: 'Weekends',
      })
    ).toBe(100)

    expect(
      calculateProfileCompletion({
        full_name: 'Sara',
        university: 'NUST',
        department: '',
        semester: '',
      })
    ).toBe(25)
  })

  it('extracts friendly error messages', () => {
    expect(getErrorMessage(new Error('Network offline'))).toBe('Network offline')
    expect(getErrorMessage({ message: 'RLS violation' })).toBe('RLS violation')
    expect(getErrorMessage(null, 'Fallback')).toBe('Fallback')
  })
})
