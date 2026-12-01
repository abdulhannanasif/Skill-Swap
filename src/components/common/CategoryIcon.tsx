import {
  Briefcase,
  Camera,
  Code2,
  FileSpreadsheet,
  GraduationCap,
  Languages,
  Layout,
  Megaphone,
  Mic,
  Palette,
  Sparkles,
  Video,
  type LucideIcon,
} from 'lucide-react'

const ICON_MAP: Record<string, LucideIcon> = {
  Code2,
  Palette,
  Layout,
  Languages,
  Mic,
  Camera,
  Video,
  FileSpreadsheet,
  Megaphone,
  Briefcase,
  GraduationCap,
  Sparkles,
}

export function CategoryIcon({
  name,
  className = 'h-5 w-5',
}: {
  name?: string | null
  className?: string
}) {
  const Icon = (name && ICON_MAP[name]) || Sparkles
  return <Icon className={className} />
}
