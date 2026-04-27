import { cn } from '../../utils/cn'

type Variant = 'default' | 'success' | 'warning' | 'danger' | 'info' | 'accent'

const variants: Record<Variant, string> = {
  default: 'bg-white/5 text-[#8b8fa8] border-white/8',
  success: 'bg-green-500/10 text-green-400 border-green-500/20',
  warning: 'bg-amber-500/10 text-amber-400 border-amber-500/20',
  danger: 'bg-red-500/10 text-red-400 border-red-500/20',
  info: 'bg-sky-500/10 text-sky-400 border-sky-500/20',
  accent: 'bg-indigo-500/15 text-indigo-300 border-indigo-500/25',
}

interface BadgeProps {
  variant?: Variant
  children: React.ReactNode
  className?: string
}

export function Badge({ variant = 'default', children, className }: BadgeProps) {
  return (
    <span
      className={cn(
        'inline-flex items-center px-2 py-0.5 rounded text-xs font-medium border',
        variants[variant],
        className
      )}
    >
      {children}
    </span>
  )
}
