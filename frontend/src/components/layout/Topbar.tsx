import { useSessionStore } from '../../stores/sessionStore'
import { formatDuration } from '../../utils/format'

interface TopbarProps {
  title: string
  subtitle?: string
}

export function Topbar({ title, subtitle }: TopbarProps) {
  const { elapsed, isRunning } = useSessionStore()

  return (
    <header className="h-14 flex items-center justify-between px-6 border-b border-[#1a1d24] bg-[#0d0e12]/80 backdrop-blur sticky top-0 z-10">
      <div>
        <h1 className="text-sm font-semibold text-[#f1f2f5]">{title}</h1>
        {subtitle && <p className="text-xs text-[#555870]">{subtitle}</p>}
      </div>
      {isRunning && (
        <div className="flex items-center gap-2 px-3 py-1.5 rounded-md bg-indigo-500/10 border border-indigo-500/20 text-indigo-300">
          <span className="w-1.5 h-1.5 rounded-full bg-indigo-400 animate-pulse" />
          <span className="text-xs font-mono font-medium">{formatDuration(elapsed)}</span>
        </div>
      )}
    </header>
  )
}
