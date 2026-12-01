/**
 * Optional Demo Accounts Provisioner for SkillSwap Campus
 *
 * Uses Supabase Auth standard `signUp()` with the public anon key
 * (NO service_role key required and NO direct writes to auth.users).
 *
 * Prerequisites:
 *   1. Ensure VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY are in your .env file.
 *   2. In Supabase Dashboard -> Authentication -> Providers -> Email,
 *      temporarily disable "Confirm email" if you want immediate instant login
 *      without verifying emails during local university demos.
 *
 * Run:
 *   node scripts/seed-demo-accounts.mjs
 */

import { createClient } from '@supabase/supabase-js'
import { readFileSync, existsSync } from 'node:fs'
import { resolve } from 'node:path'

function loadEnv() {
  const envPath = resolve(process.cwd(), '.env')
  if (!existsSync(envPath)) return
  const lines = readFileSync(envPath, 'utf8').split(/\r?\n/)
  for (const line of lines) {
    const trimmed = line.trim()
    if (!trimmed || trimmed.startsWith('#')) continue
    const idx = trimmed.indexOf('=')
    if (idx === -1) continue
    const key = trimmed.slice(0, idx).trim()
    const value = trimmed.slice(idx + 1).trim().replace(/^["']|["']$/g, '')
    if (!process.env[key]) {
      process.env[key] = value
    }
  }
}

loadEnv()

const supabaseUrl = process.env.VITE_SUPABASE_URL
const supabaseAnonKey = process.env.VITE_SUPABASE_ANON_KEY

if (!supabaseUrl || !supabaseAnonKey) {
  console.error('Missing VITE_SUPABASE_URL or VITE_SUPABASE_ANON_KEY in environment or .env')
  process.exit(1)
}

const supabase = createClient(supabaseUrl, supabaseAnonKey)

const DEMO_USERS = [
  {
    email: 'ahmed.demo@campus.edu',
    password: 'CampusDemo!2026',
    metadata: {
      full_name: 'Ahmed Hassan',
      university: 'NUST Islamabad',
      department: 'Computer Science',
      semester: '6th Semester',
      preferred_language: 'English / Urdu',
      availability: 'Weekends',
      preferred_learning_method: 'Both',
    },
    skill: {
      categorySlug: 'programming-technology',
      title: 'Python Programming for Beginners',
      description:
        'Start from zero in Python: variables, loops, functions, files, and building your first practical automation script together.',
      skill_level: 'Beginner',
      teaching_method: 'Both',
      availability: 'Weekends',
      preferred_language: 'English / Urdu',
      session_duration: '60 mins',
      exchange_type: 'Free',
      max_learners: 5,
    },
  },
  {
    email: 'sara.demo@campus.edu',
    password: 'CampusDemo!2026',
    metadata: {
      full_name: 'Sara Naveed',
      university: 'NUST Islamabad',
      department: 'Industrial Design',
      semester: '4th Semester',
      preferred_language: 'English',
      availability: 'Flexible',
      preferred_learning_method: 'Both',
    },
    skill: {
      categorySlug: 'ui-ux-design',
      title: 'Mobile App Wireframing in Figma',
      description:
        'Design clean user flows, component libraries, and interactive mobile prototypes for hackathons and class projects.',
      skill_level: 'Intermediate',
      teaching_method: 'Online',
      availability: 'Flexible',
      preferred_language: 'English',
      session_duration: '45 mins',
      exchange_type: 'Skill Exchange',
      max_learners: 4,
    },
  },
]

async function main() {
  const { data: categories, error: catErr } = await supabase
    .from('skill_categories')
    .select('id, slug')

  if (catErr) {
    console.error('Could not load skill_categories:', catErr.message)
    process.exit(1)
  }

  const categoryBySlug = new Map((categories ?? []).map((c) => [c.slug, c.id]))

  for (const demo of DEMO_USERS) {
    console.log(`Creating/signing in demo account: ${demo.email}...`)
    let session = null

    const { data: signUpData, error: signUpError } = await supabase.auth.signUp({
      email: demo.email,
      password: demo.password,
      options: { data: demo.metadata },
    })

    if (signUpError) {
      const { data: signInData, error: signInError } = await supabase.auth.signInWithPassword({
        email: demo.email,
        password: demo.password,
      })
      if (signInError) {
        console.warn(`  Skipped ${demo.email}: ${signInError.message}`)
        continue
      }
      session = signInData.session
    } else {
      session = signUpData.session
    }

    if (!session) {
      console.warn(`  Account ${demo.email} created, awaiting email confirmation before skill insert.`)
      continue
    }

    const userId = session.user.id
    const categoryId = categoryBySlug.get(demo.skill.categorySlug)
    if (!categoryId) continue

    const { data: existingSkills } = await supabase
      .from('skills')
      .select('id')
      .eq('user_id', userId)
      .eq('title', demo.skill.title)

    if (!existingSkills || existingSkills.length === 0) {
      const { data: profile } = await supabase
        .from('public_profiles')
        .select('id')
        .eq('user_id', userId)
        .single()

      if (profile) {
        const { error: skillErr } = await supabase.from('skills').insert({
          user_id: userId,
          profile_id: profile.id,
          category_id: categoryId,
          title: demo.skill.title,
          description: demo.skill.description,
          skill_level: demo.skill.skill_level,
          teaching_method: demo.skill.teaching_method,
          availability: demo.skill.availability,
          preferred_language: demo.skill.preferred_language,
          session_duration: demo.skill.session_duration,
          exchange_type: demo.skill.exchange_type,
          max_learners: demo.skill.max_learners,
          status: 'published',
        })
        if (skillErr) {
          console.warn(`  Could not seed skill for ${demo.email}: ${skillErr.message}`)
        } else {
          console.log(`  Published skill "${demo.skill.title}" for ${demo.metadata.full_name}`)
        }
      }
    }

    await supabase.auth.signOut()
  }

  console.log('Demo account setup complete.')
}

main()
