-- ============================================================================
-- SkillSwap Campus — Demo & Category Seed Data
-- Note: Never inserts fake users directly into auth.users.
-- Showcase profiles use is_demo = TRUE (user_id = NULL) so the public catalog
-- and community feed look vibrant immediately after database setup.
-- Use the Signup page or scripts/seed-demo-accounts.mjs for real interactive accounts.
-- ============================================================================

-- 1. Seed 12 Core Skill Categories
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

-- 2. Seed Showcase Student Profiles (syncs automatically to public_profiles)
INSERT INTO public.profiles (
  id, user_id, full_name, email, university, department, semester, bio,
  avatar_url, preferred_language, availability, preferred_learning_method, is_demo, is_suspended
)
VALUES
  (
    '20000000-0000-4000-8000-000000000001',
    NULL,
    'Hamza Tariq',
    '',
    'NUST Islamabad',
    'Computer Science',
    '6th Semester',
    'CS junior passionate about backend architecture, Python automation, and peer mentoring.',
    '/avatars/demo-1.svg',
    'English / Urdu',
    'Weekends',
    'Both',
    TRUE,
    FALSE
  ),
  (
    '20000000-0000-4000-8000-000000000002',
    NULL,
    'Ayesha Malik',
    '',
    'LUMS Lahore',
    'Communication & Design',
    '5th Semester',
    'Design lead for campus media society. Love helping students build clean visual portfolios.',
    '/avatars/demo-2.svg',
    'English',
    'Flexible',
    'Online',
    TRUE,
    FALSE
  ),
  (
    '20000000-0000-4000-8000-000000000003',
    NULL,
    'Bilal Raza',
    '',
    'FAST-NUCES Karachi',
    'Software Engineering',
    '7th Semester',
    'Full-stack React & TypeScript builder and competitive programmer. Always open to skill swaps!',
    '/avatars/demo-3.svg',
    'English / Urdu',
    'Weekdays',
    'Both',
    TRUE,
    FALSE
  ),
  (
    '20000000-0000-4000-8000-000000000004',
    NULL,
    'Zainab Noor',
    '',
    'IBA Karachi',
    'BBA Entrepreneurship',
    '4th Semester',
    'Toastmasters club speaker and digital marketing intern helping peers sharpen pitches.',
    '/avatars/demo-4.svg',
    'English',
    'Flexible',
    'On Campus',
    TRUE,
    FALSE
  ),
  (
    '20000000-0000-4000-8000-000000000005',
    NULL,
    'Omar Khalid',
    '',
    'COMSATS Islamabad',
    'Electrical Engineering',
    '6th Semester',
    'Photography & video production enthusiast plus peer tutor for Calculus and Excel analytics.',
    '/avatars/demo-5.svg',
    'English / Urdu',
    'Weekends',
    'Both',
    TRUE,
    FALSE
  ),
  (
    '20000000-0000-4000-8000-000000000006',
    NULL,
    'Mahnoor Fatima',
    '',
    'UET Lahore',
    'Industrial & Product Design',
    '5th Semester',
    'Figma UI/UX mentor and English fluency coach for engineering students.',
    '/avatars/demo-6.svg',
    'English',
    'Weekdays',
    'Online',
    TRUE,
    FALSE
  )
ON CONFLICT (id) DO NOTHING;

-- 3. Seed 15 Realistic Showcase Skills across Categories
INSERT INTO public.skills (
  id, user_id, profile_id, category_id, title, description, skill_level,
  teaching_method, availability, preferred_language, session_duration,
  exchange_type, max_learners, additional_info, status
)
VALUES
  (
    '30000000-0000-4000-8000-000000000001',
    NULL,
    '20000000-0000-4000-8000-000000000001',
    '10000000-0000-4000-8000-000000000001',
    'Python Data Structures & Problem Solving',
    'Hands-on Python coaching covering lists, dictionaries, recursion, OOP, and coding interview patterns with live mini-projects.',
    'Intermediate',
    'Both',
    'Weekends',
    'English / Urdu',
    '60 mins',
    'Free',
    4,
    'Bring a laptop with Python 3.11+ or VS Code installed.',
    'published'
  ),
  (
    '30000000-0000-4000-8000-000000000002',
    NULL,
    '20000000-0000-4000-8000-000000000002',
    '10000000-0000-4000-8000-000000000002',
    'Canva Graphic Design for Campus Events',
    'Learn how to create eye-catching society posters, LinkedIn carousels, and pitch visuals using Canva grids, typography, and brand kits.',
    'Beginner',
    'Online',
    'Flexible',
    'English',
    '45 mins',
    'Skill Exchange',
    5,
    'Happy to swap for Python or Excel tips!',
    'published'
  ),
  (
    '30000000-0000-4000-8000-000000000003',
    NULL,
    '20000000-0000-4000-8000-000000000006',
    '10000000-0000-4000-8000-000000000004',
    'English Speaking Practice & Fluency',
    'Relaxed 1-on-1 conversation sessions focused on speaking confidence, academic vocabulary, interview answers, and natural pronunciation.',
    'Beginner',
    'Online',
    'Weekdays',
    'English',
    '45 mins',
    'Free',
    3,
    'Friendly zero-judgment practice space for all departments.',
    'published'
  ),
  (
    '30000000-0000-4000-8000-000000000004',
    NULL,
    '20000000-0000-4000-8000-000000000006',
    '10000000-0000-4000-8000-000000000003',
    'UI/UX Design Fundamentals with Figma',
    'Step-by-step introduction to auto-layout, components, design tokens, wireframing, and clickable startup prototypes in Figma.',
    'Beginner',
    'Both',
    'Flexible',
    'English',
    '60 mins',
    'Skill Exchange',
    4,
    'Free Figma Education account recommended.',
    'published'
  ),
  (
    '30000000-0000-4000-8000-000000000005',
    NULL,
    '20000000-0000-4000-8000-000000000005',
    '10000000-0000-4000-8000-000000000006',
    'Photography Basics: Composition & Lighting',
    'Master framing, rule of thirds, exposure triangle, and natural campus portrait lighting using either a DSLR or your smartphone camera.',
    'Beginner',
    'On Campus',
    'Weekends',
    'English / Urdu',
    '90 mins',
    'Free',
    6,
    'Includes a live 30-minute campus photo walk.',
    'published'
  ),
  (
    '30000000-0000-4000-8000-000000000006',
    NULL,
    '20000000-0000-4000-8000-000000000005',
    '10000000-0000-4000-8000-000000000008',
    'Excel and Data Analysis Dashboards',
    'Go beyond basic sheets: learn XLOOKUP, Pivot Tables, conditional formatting, and executive KPI charts for lab reports and internships.',
    'Intermediate',
    'Online',
    'Weekdays',
    'English',
    '60 mins',
    'Skill Exchange',
    5,
    'Practice workbook provided before each session.',
    'published'
  ),
  (
    '30000000-0000-4000-8000-000000000007',
    NULL,
    '20000000-0000-4000-8000-000000000002',
    '10000000-0000-4000-8000-000000000007',
    'Video Editing with CapCut for Reels & Projects',
    'Fast, clean editing workflow for university event recaps, YouTube explainers, captions, keyframe motion, and audio balancing.',
    'Beginner',
    'Online',
    'Flexible',
    'English / Urdu',
    '60 mins',
    'Free',
    5,
    'Sample raw footage clips shared during the session.',
    'published'
  ),
  (
    '30000000-0000-4000-8000-000000000008',
    NULL,
    '20000000-0000-4000-8000-000000000003',
    '10000000-0000-4000-8000-000000000001',
    'Modern Web Development with React & TypeScript',
    'Build responsive web apps from scratch using React hooks, Tailwind CSS, clean component architecture, and Git deployment.',
    'Intermediate',
    'Both',
    'Weekdays',
    'English / Urdu',
    '75 mins',
    'Skill Exchange',
    3,
    'Basic HTML/CSS/JS knowledge is helpful.',
    'published'
  ),
  (
    '30000000-0000-4000-8000-000000000009',
    NULL,
    '20000000-0000-4000-8000-000000000004',
    '10000000-0000-4000-8000-000000000005',
    'Presentation Skills & FYP Defense Coaching',
    'Structure clear technical and business presentations, design readable slides, and handle Q&A judges with calm confidence.',
    'Beginner',
    'On Campus',
    'Flexible',
    'English',
    '45 mins',
    'Free',
    4,
    'Bring your upcoming class or FYP slide deck for live feedback.',
    'published'
  ),
  (
    '30000000-0000-4000-8000-000000000010',
    NULL,
    '20000000-0000-4000-8000-000000000004',
    '10000000-0000-4000-8000-000000000009',
    'Social Media Marketing for Student Startups',
    'Learn content calendars, LinkedIn & Instagram growth funnels, storytelling hooks, and analytics tracking for student-led ventures.',
    'Beginner',
    'Online',
    'Weekends',
    'English',
    '60 mins',
    'Skill Exchange',
    4,
    'Great for entrepreneurship project teams.',
    'published'
  ),
  (
    '30000000-0000-4000-8000-000000000011',
    NULL,
    '20000000-0000-4000-8000-000000000003',
    '10000000-0000-4000-8000-000000000001',
    'C++ Programming & Object-Oriented Design',
    'Demystify pointers, classes, inheritance, STL containers, and debugging strategies for 1st and 2nd year CS/SE lab assignments.',
    'Beginner',
    'Both',
    'Weekdays',
    'English / Urdu',
    '60 mins',
    'Free',
    4,
    'Ideal before midterms and programming competitions.',
    'published'
  ),
  (
    '30000000-0000-4000-8000-000000000012',
    NULL,
    '20000000-0000-4000-8000-000000000004',
    '10000000-0000-4000-8000-000000000005',
    'Public Speaking & Stage Confidence',
    'Overcome stage fright using vocal pacing, body language drills, impromptu speaking frameworks, and live peer feedback.',
    'Intermediate',
    'On Campus',
    'Flexible',
    'English',
    '60 mins',
    'Free',
    6,
    'Weekly small-group practice circles.',
    'published'
  ),
  (
    '30000000-0000-4000-8000-000000000013',
    NULL,
    '20000000-0000-4000-8000-000000000004',
    '10000000-0000-4000-8000-000000000010',
    'Startup Pitch Deck & Business Model Canvas',
    'Turn your university entrepreneurship idea into an investor-ready 10-slide pitch deck with clear market sizing and unit economics.',
    'Intermediate',
    'Both',
    'Weekends',
    'English',
    '60 mins',
    'Skill Exchange',
    3,
    'Happy to review hackathon and Hult Prize pitches.',
    'published'
  ),
  (
    '30000000-0000-4000-8000-000000000014',
    NULL,
    '20000000-0000-4000-8000-000000000005',
    '10000000-0000-4000-8000-000000000011',
    'Calculus & Linear Algebra Peer Tutoring',
    'Intuitive visual explanations of derivatives, integrals, eigenvalues, and matrix transformations with step-by-step past paper walkthroughs.',
    'Beginner',
    'Both',
    'Flexible',
    'English / Urdu',
    '60 mins',
    'Free',
    5,
    'Send your syllabus topics ahead of the session.',
    'published'
  ),
  (
    '30000000-0000-4000-8000-000000000015',
    NULL,
    '20000000-0000-4000-8000-000000000001',
    '10000000-0000-4000-8000-000000000012',
    'Notion Second Brain & Semester Planner Setup',
    'Organize lecture notes, assignment deadlines, spaced repetition trackers, and group project wikis inside a clean Notion workspace.',
    'Beginner',
    'Online',
    'Weekends',
    'English',
    '45 mins',
    'Free',
    8,
    'Includes a free copy of my semester dashboard template.',
    'published'
  )
ON CONFLICT (id) DO NOTHING;

-- 4. Seed Realistic Showcase Community Posts
INSERT INTO public.posts (
  id, user_id, profile_id, content, post_type, related_skill_id
)
VALUES
  (
    '40000000-0000-4000-8000-000000000001',
    NULL,
    '20000000-0000-4000-8000-000000000001',
    'Wrapped up a 2-hour weekend Python study jam with three freshmen from Mechanical Engineering! Seeing them automate their lab CSV parsing in 20 lines of code made my week.',
    'Learning Experience',
    '30000000-0000-4000-8000-000000000001'
  ),
  (
    '40000000-0000-4000-8000-000000000002',
    NULL,
    '20000000-0000-4000-8000-000000000006',
    'Looking for a React/TypeScript partner who wants to swap coding mentorship for Figma UI/UX prototyping! Building a campus carpool app prototype this semester.',
    'Learning Partner Request',
    '30000000-0000-4000-8000-000000000004'
  ),
  (
    '40000000-0000-4000-8000-000000000003',
    NULL,
    '20000000-0000-4000-8000-000000000004',
    'Quick tip for anyone pitching at next week''s entrepreneurship showcase: lead with the concrete student pain point in the first 30 seconds before showing your tech stack!',
    'Resource',
    '30000000-0000-4000-8000-000000000013'
  ),
  (
    '40000000-0000-4000-8000-000000000004',
    NULL,
    '20000000-0000-4000-8000-000000000003',
    'Just shipped our open-source Campus Timetable Planner in React + Vite! Happy to walk through component state patterns or deployment workflows with anyone curious.',
    'Project',
    '30000000-0000-4000-8000-000000000008'
  ),
  (
    '40000000-0000-4000-8000-000000000005',
    NULL,
    '20000000-0000-4000-8000-000000000005',
    'What is the biggest hurdle students run into when building Excel dashboards for lab or internship projects — formulas like XLOOKUP or cleaning messy raw data?',
    'Question',
    '30000000-0000-4000-8000-000000000006'
  ),
  (
    '40000000-0000-4000-8000-000000000006',
    NULL,
    '20000000-0000-4000-8000-000000000002',
    'Huge shoutout to Zainab for two mock pitch coaching sessions — our design team won Best Visual Story at the Inter-University Media Fest!',
    'Achievement',
    '30000000-0000-4000-8000-000000000002'
  )
ON CONFLICT (id) DO NOTHING;
