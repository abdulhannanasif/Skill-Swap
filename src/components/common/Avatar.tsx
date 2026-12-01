import { useState } from 'react'
import { cn } from '../../lib/cn'
import { getInitials } from '../../utils/format'

interface AvatarProps {
  src?: string | null
  name: string
  size?: 'xs' | 'sm' | 'md' | 'lg' | 'xl'
  className?: string
}

const sizeMap = {
  xs: 'h-7 w-7 text-[11px]',
  sm: 'h-9 w-9 text-xs',
  md: 'h-11 w-11 text-sm',
  lg: 'h-16 w-16 text-lg',
  xl: 'h-24 w-24 text-2xl',
}

export function Avatar({ src, name, size = 'md', className }: AvatarProps) {
  const [imgError, setImgError] = useState(false)

  if (src && !imgError) {
    return (
      <img
        src={src}
        alt={name}
        onError={() => setImgError(true)}
        className={cn(
          'shrink-0 rounded-full border border-slate-200 bg-slate-100 object-cover',
          sizeMap[size],
          className
        )}
      />
    )
  }

  return (
    <div
      aria-label={name}
      className={cn(
        'flex shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-indigo-600 to-blue-600 font-semibold text-white shadow-xs',
        sizeMap[size],
        className
      )}
    >
      {getInitials(name)}
    </div>
  )
}
