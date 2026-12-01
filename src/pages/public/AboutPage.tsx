import { Link } from 'react-router-dom'
import { GraduationCap, HeartHandshake, ShieldCheck, Sparkles } from 'lucide-react'
import { Badge } from '../../components/common/Badge'
import { Button } from '../../components/common/Button'

export function AboutPage() {
  return (
    <div className="mx-auto max-w-5xl px-4 py-14 sm:px-6 lg:px-8">
      <div className="text-center">
        <Badge variant="indigo">About SkillSwap Campus</Badge>
        <h1 className="mt-4 font-display text-4xl font-extrabold tracking-tight text-slate-900">
          Empowering university students to learn and teach together
        </h1>
        <p className="mx-auto mt-4 max-w-2xl text-base leading-relaxed text-slate-600">
          SkillSwap Campus was created for university communities where talented students sit one
          classroom away from someone eager to learn their exact skillset—yet lack a structured,
          trusted place to connect.
        </p>
      </div>

      <div className="mt-12 grid gap-6 md:grid-cols-2">
        {[
          {
            title: 'Every Student Is Both Teacher & Learner',
            body: 'We do not split accounts into rigid teacher or learner silos. A computer science sophomore can teach Python while learning Figma UI/UX or public speaking from a business major.',
            icon: HeartHandshake,
          },
          {
            title: 'Built for Real Campus Connections',
            body: 'Learning happens through verified requests, mutual acceptance, private realtime chat, and scheduled peer sessions—online or right on campus.',
            icon: GraduationCap,
          },
          {
            title: 'Knowledge Shared Openly',
            body: 'Through the Campus Community feed, students ask questions, share study templates, post hackathon projects, and celebrate peer milestones.',
            icon: Sparkles,
          },
          {
            title: 'Safe, Moderated & Privacy-First',
            body: 'Strict database row-level security ensures private chats stay between connected participants and personal student details remain protected.',
            icon: ShieldCheck,
          },
        ].map((item) => {
          const Icon = item.icon
          return (
            <div
              key={item.title}
              className="rounded-2xl border border-slate-200/80 bg-white p-7 shadow-xs"
            >
              <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600">
                <Icon className="h-5 w-5" />
              </div>
              <h2 className="mt-4 font-display text-xl font-bold text-slate-900">{item.title}</h2>
              <p className="mt-2 text-sm leading-relaxed text-slate-600">{item.body}</p>
            </div>
          )
        })}
      </div>

      <div className="mt-12 flex flex-wrap items-center justify-center gap-4 rounded-2xl border border-indigo-100 bg-indigo-50/60 p-8 text-center">
        <div className="w-full">
          <h3 className="font-display text-2xl font-bold text-slate-900">
            Ready to exchange your first skill?
          </h3>
          <p className="mt-1 text-sm text-slate-600">
            Explore active listings or publish a skill in under two minutes.
          </p>
        </div>
        <Link to="/explore">
          <Button>Explore Skills</Button>
        </Link>
        <Link to="/contact">
          <Button variant="outline">Contact Team</Button>
        </Link>
      </div>
    </div>
  )
}
