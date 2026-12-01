-- ============================================================================
-- SkillSwap Campus — Category Seed Data
-- Seeds the 12 core skill categories required for publishing and exploring skills.
-- ============================================================================

INSERT INTO public.skill_categories (id, name, slug, description, icon)
VALUES
  (1, 'Programming & Technology', 'programming-technology', 'Python, Web Development, C++, algorithms, Git, and software engineering.', 'Code2'),
  (2, 'Graphic Design', 'graphic-design', 'Canva, Illustrator, branding kits, posters, and social media visuals.', 'Palette'),
  (3, 'UI/UX Design', 'ui-ux-design', 'Figma wireframing, prototyping, design systems, and user research.', 'Layout'),
  (4, 'English Speaking', 'english-speaking', 'Conversational fluency, IELTS preparation, pronunciation, and academic writing.', 'Languages'),
  (5, 'Communication Skills', 'communication-skills', 'Public speaking, presentation confidence, debate, and interview skills.', 'Mic'),
  (6, 'Photography', 'photography', 'DSLR framing, mobile photography, lighting, and Lightroom color grading.', 'Camera'),
  (7, 'Video Editing', 'video-editing', 'CapCut, Premiere Pro, storytelling cuts, reels, and motion titles.', 'Video'),
  (8, 'Microsoft Office', 'microsoft-office', 'Excel formulas, pivot tables, PowerPoint decks, and Word formatting.', 'FileSpreadsheet'),
  (9, 'Marketing', 'marketing', 'Social media growth, content strategy, SEO basics, and campaign analytics.', 'Megaphone'),
  (10, 'Business & Entrepreneurship', 'business-entrepreneurship', 'Startup pitch decks, business model canvas, finance basics, and leadership.', 'Briefcase'),
  (11, 'Academic Tutoring', 'academic-tutoring', 'Calculus, linear algebra, physics, statistics, and exam prep.', 'GraduationCap'),
  (12, 'Other Skills', 'other-skills', 'Productivity systems, Notion workflows, languages, music, and hobbies.', 'Sparkles')
ON CONFLICT (slug) DO UPDATE SET
  name = EXCLUDED.name,
  description = EXCLUDED.description,
  icon = EXCLUDED.icon;

SELECT setval(
  pg_get_serial_sequence('public.skill_categories', 'id'),
  COALESCE((SELECT MAX(id) FROM public.skill_categories), 1),
  TRUE
);
