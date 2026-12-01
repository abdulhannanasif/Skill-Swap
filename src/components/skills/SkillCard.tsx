import { Link } from 'react-router-dom'
import { ArrowRight, Calendar, Globe, MapPin, Repeat, Sparkles } from 'lucide-react'
import type { Skill } from '../../types/database'
import { Avatar } from '../common/Avatar'
import { Badge } from '../common/Badge'

export function SkillCard({ skill }: { skill: Skill }) {
  const teacherName = skill.profile?.full_name ?? 'Campus Student'
  const university = skill.profile?.university || 'University Campus'
  const categoryName = skill.category?.name ?? 'Skill'

  return (
    <article className="group flex flex-col justify-between rounded-2xl border border-slate-200/80 bg-white p-6 shadow-xs transition-all duration-200 hover:-translate-y-0.5 hover:border-indigo-200 hover:shadow-md">
      <div>
        {skill.image_url && (
          <div className="mb-4 overflow-hidden rounded-xl border border-slate-100">
            <img
              src={skill.image_url}
              alt={skill.title}
              loading="lazy"
              className="h-40 w-full object-cover transition duration-300 group-hover:scale-[1.02]"
            />
          </div>
        )}

        <div className="flex flex-wrap items-center justify-between gap-2">
          <Badge variant="indigo">{categoryName}</Badge>
          <div className="flex items-center gap-1.5">
            {skill.profile?.is_demo && (
              <Badge variant="slate" className="text-[11px]">
                <Sparkles className="h-3 w-3" />
                Showcase
              </Badge>
            )}
            <Badge variant={skill.exchange_type === 'Free' ? 'emerald' : 'cyan'}>
              {skill.exchange_type === 'Skill Exchange' && <Repeat className="h-3 w-3" />}
              {skill.exchange_type}
            </Badge>
          </div>
        </div>

        <h3 className="mt-3.5 line-clamp-2 font-display text-lg font-bold text-slate-900 transition-colors group-hover:text-indigo-600">
          <Link to={`/skills/${skill.id}`}>{skill.title}</Link>
        </h3>

        <p className="mt-2 line-clamp-2 text-sm leading-relaxed text-slate-600">
          {skill.description}
        </p>

        <div className="mt-4 flex flex-wrap gap-2 text-xs text-slate-600">
          <span className="inline-flex items-center gap-1 rounded-lg bg-slate-50 px-2.5 py-1 font-medium ring-1 ring-slate-200/70">
            {skill.skill_level}
          </span>
          <span className="inline-flex items-center gap-1 rounded-lg bg-slate-50 px-2.5 py-1 font-medium ring-1 ring-slate-200/70">
            {skill.teaching_method === 'Online' ? (
              <Globe className="h-3.5 w-3.5 text-blue-600" />
            ) : (
              <MapPin className="h-3.5 w-3.5 text-indigo-600" />
            )}
            {skill.teaching_method}
          </span>
          <span className="inline-flex items-center gap-1 rounded-lg bg-slate-50 px-2.5 py-1 font-medium ring-1 ring-slate-200/70">
            <Calendar className="h-3.5 w-3.5 text-cyan-600" />
            {skill.availability}
          </span>
        </div>
      </div>

      <div className="mt-5 flex items-center justify-between gap-3 border-t border-slate-100 pt-4">
        <Link
          to={skill.profile?.id ? `/students/${skill.profile.id}` : `/skills/${skill.id}`}
          className="flex min-w-0 items-center gap-2.5 hover:opacity-85"
        >
          <Avatar src={skill.profile?.avatar_url} name={teacherName} size="sm" />
          <div className="min-w-0">
            <p className="truncate text-sm font-semibold text-slate-900">{teacherName}</p>
            <p className="truncate text-xs text-slate-500">{university}</p>
          </div>
        </Link>

        <Link
          to={`/skills/${skill.id}`}
          className="inline-flex shrink-0 items-center gap-1 rounded-xl bg-indigo-50 px-3 py-2 text-xs font-semibold text-indigo-700 transition hover:bg-indigo-600 hover:text-white"
        >
          View Details
          <ArrowRight className="h-3.5 w-3.5" />
        </Link>
      </div>
    </article>
  )
}
