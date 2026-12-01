-- ============================================================================
-- SkillSwap Campus — Category Seed Data
-- Seeds the 12 core skill categories required for publishing and exploring skills.
-- ============================================================================

INSERT INTO public.skill_categories (id, name, slug, description, icon)
VALUES
  ('10000000-0000-4000-8000-000000000001', 'Programming & Technology', 'programming-technology', 'Python, Web Development, C++, algorithms, Git, and software engineering.', 'Code2'),
  ('10000000-0000-4000-8000-000000000002', 'Graphic Design', 'graphic-design', 'Canva, Illustrator, branding kits, posters, and social media visuals.', 'Palette'),
  ('10000000-0000-4000-8000-000000000003', 'UI/UX Design', 'ui-ux-design', 'Figma wireframing, prototyping, design systems, and user research.', 'Layout'),
  ('10000000-0000-4000-8000-000000000004', 'English Speaking', 'english-speaking', 'Conversational fluency, IELTS preparation, pronunciation, and academic writing.', 'Languages'),
  ('10000000-0000-4000-8000-000000000005', 'Communication Skills', 'communication-skills', 'Public speaking, presentation confidence, debate, and interview skills.', 'Mic'),
  ('10000000-0000-4000-8000-000000000006', 'Photography', 'photography', 'DSLR framing, mobile photography, lighting, and Lightroom color grading.', 'Camera'),
  ('10000000-0000-4000-8000-000000000007', 'Video Editing', 'video-editing', 'CapCut, Premiere Pro, storytelling cuts, reels, and motion titles.', 'Video'),
  ('10000000-0000-4000-8000-000000000008', 'Microsoft Office', 'microsoft-office', 'Excel formulas, pivot tables, PowerPoint decks, and Word formatting.', 'FileSpreadsheet'),
  ('10000000-0000-4000-8000-000000000009', 'Marketing', 'marketing', 'Social media growth, content strategy, SEO basics, and campaign analytics.', 'Megaphone'),
  ('10000000-0000-4000-8000-000000000010', 'Business & Entrepreneurship', 'business-entrepreneurship', 'Startup pitch decks, business model canvas, finance basics, and leadership.', 'Briefcase'),
  ('10000000-0000-4000-8000-000000000011', 'Academic Tutoring', 'academic-tutoring', 'Calculus, linear algebra, physics, statistics, and exam prep.', 'GraduationCap'),
  ('10000000-0000-4000-8000-000000000012', 'Other Skills', 'other-skills', 'Productivity systems, Notion workflows, languages, music, and hobbies.', 'Sparkles')
ON CONFLICT (slug) DO UPDATE SET
  name = EXCLUDED.name,
  description = EXCLUDED.description,
  icon = EXCLUDED.icon;
