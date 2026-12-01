import { Badge } from '../../components/common/Badge'

export function PrivacyPolicyPage() {
  return (
    <div className="mx-auto max-w-3xl px-4 py-14 sm:px-6 lg:px-8">
      <Badge variant="indigo">Privacy Policy</Badge>
      <h1 className="mt-3 font-display text-3xl font-extrabold text-slate-900">
        Your Privacy on SkillSwap Campus
      </h1>
      <div className="mt-6 space-y-5 rounded-2xl border border-slate-200 bg-white p-7 text-sm leading-relaxed text-slate-600 shadow-xs">
        <p>
          SkillSwap Campus collects only the profile information you choose to provide during
          registration—such as your full name, university, department, semester, bio, and optional
          avatar—to help fellow students discover peer mentors and collaborators.
        </p>
        <p>
          <strong className="text-slate-900">Sensitive Information Protection:</strong> Your email
          address and optional student ID are never displayed publicly on public skill listings or
          community feeds, and are protected by PostgreSQL Row Level Security (RLS).
        </p>
        <p>
          <strong className="text-slate-900">Private Chat Security:</strong> Direct messages are
          accessible exclusively to the two students in an accepted learning connection. No other
          student or public visitor can read your private conversations.
        </p>
        <p>
          <strong className="text-slate-900">Public vs. Authenticated Access:</strong> Public
          visitors may browse published skills and public community highlights, while sending
          learning requests, messaging peers, liking, and commenting require an authenticated student
          account.
        </p>
      </div>
    </div>
  )
}

export function TermsPage() {
  return (
    <div className="mx-auto max-w-3xl px-4 py-14 sm:px-6 lg:px-8">
      <Badge variant="indigo">Terms &amp; Conditions</Badge>
      <h1 className="mt-3 font-display text-3xl font-extrabold text-slate-900">
        Campus Community Guidelines &amp; Terms
      </h1>
      <div className="mt-6 space-y-5 rounded-2xl border border-slate-200 bg-white p-7 text-sm leading-relaxed text-slate-600 shadow-xs">
        <p>
          SkillSwap Campus is a peer-to-peer educational marketplace built for respectful,
          collaborative university learning. By using the platform, you agree to represent your
          skills honestly and treat fellow students with courtesy.
        </p>
        <p>
          <strong className="text-slate-900">Academic Integrity:</strong> SkillSwap Campus promotes
          mentorship, tutoring, and concept mastery—not plagiarism or completing graded exams on
          another student&rsquo;s behalf.
        </p>
        <p>
          <strong className="text-slate-900">Moderation &amp; Safety:</strong> Students can report
          inappropriate skills, posts, comments, or profiles. Campus administrators reserve the
          right to unpublish listings, remove violating content, or suspend accounts that breach
          campus safety policies.
        </p>
      </div>
    </div>
  )
}
