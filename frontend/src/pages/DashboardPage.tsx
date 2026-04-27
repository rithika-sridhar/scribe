import { Topbar } from '../components/layout/Topbar'
import { Badge } from '../components/ui/Badge'
import { useAuthStore } from '../stores/authStore'
import { mockStats, mockProjects } from '../data/mockData'
import { formatDuration, formatRelativeTime, projectTypeLabel } from '../utils/format'
import { useNavigate } from 'react-router-dom'

interface StatCardProps {
  label: string
  value: string | number
  sub?: string
  color?: string
}

function StatCard({ label, value, sub, color = 'text-[#f1f2f5]' }: StatCardProps) {
  return (
    <div className="bg-[#111318] border border-[#1a1d24] rounded-xl p-5 hover:border-[#232730] transition-colors">
      <p className="text-xs text-[#555870] font-medium uppercase tracking-wider mb-3">{label}</p>
      <p className={`text-2xl font-bold ${color}`}>{value}</p>
      {sub && <p className="text-xs text-[#555870] mt-1">{sub}</p>}
    </div>
  )
}

const typeColor: Record<string, string> = {
  swe: 'accent',
  rlhf: 'info',
  multilingual: 'success',
  media: 'warning',
}

export default function DashboardPage() {
  const { user } = useAuthStore()
  const navigate = useNavigate()
  const completion = Math.round((mockStats.completedTasks / mockStats.totalTasks) * 100)

  return (
    <div>
      <Topbar title="Dashboard" subtitle={`Welcome back, ${user?.name}`} />

      <div className="p-6 space-y-6">
        {/* Stats */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          <StatCard label="Total Projects" value={mockStats.totalProjects} />
          <StatCard
            label="Tasks Completed"
            value={`${mockStats.completedTasks}/${mockStats.totalTasks}`}
            sub={`${completion}% complete`}
            color="text-green-400"
          />
          <StatCard label="Pending Tasks" value={mockStats.pendingTasks} color="text-amber-400" />
          <StatCard
            label="Time Tracked"
            value={formatDuration(mockStats.totalTimeTrackedSeconds)}
            sub="across all sessions"
            color="text-indigo-400"
          />
        </div>

        {/* Progress bar */}
        <div className="bg-[#111318] border border-[#1a1d24] rounded-xl p-5">
          <div className="flex items-center justify-between mb-3">
            <p className="text-sm font-medium text-[#f1f2f5]">Overall Progress</p>
            <span className="text-sm text-[#8b8fa8]">{completion}%</span>
          </div>
          <div className="h-2 bg-[#1a1d24] rounded-full overflow-hidden">
            <div
              className="h-full bg-gradient-to-r from-indigo-600 to-indigo-400 rounded-full transition-all duration-700"
              style={{ width: `${completion}%` }}
            />
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Projects */}
          <div className="lg:col-span-2 bg-[#111318] border border-[#1a1d24] rounded-xl">
            <div className="flex items-center justify-between px-5 py-4 border-b border-[#1a1d24]">
              <h2 className="text-sm font-semibold text-[#f1f2f5]">Active Projects</h2>
              <button
                onClick={() => navigate('/projects')}
                className="text-xs text-indigo-400 hover:text-indigo-300 transition-colors"
              >
                View all →
              </button>
            </div>
            <div className="divide-y divide-[#1a1d24]">
              {mockProjects.map((project) => (
                <div
                  key={project.id}
                  onClick={() => navigate(`/projects/${project.id}`)}
                  className="flex items-center gap-4 px-5 py-4 hover:bg-white/2 cursor-pointer transition-colors"
                >
                  <div className="w-9 h-9 rounded-lg bg-indigo-600/15 border border-indigo-500/20 flex items-center justify-center text-indigo-300 text-xs font-bold shrink-0">
                    {projectTypeLabel(project.type)}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-[#f1f2f5] truncate">{project.name}</p>
                    <p className="text-xs text-[#555870] truncate">{project.description}</p>
                  </div>
                  <Badge variant={typeColor[project.type] as 'accent' | 'info' | 'success' | 'warning'}>
                    {projectTypeLabel(project.type)}
                  </Badge>
                </div>
              ))}
            </div>
          </div>

          {/* Activity */}
          <div className="bg-[#111318] border border-[#1a1d24] rounded-xl">
            <div className="px-5 py-4 border-b border-[#1a1d24]">
              <h2 className="text-sm font-semibold text-[#f1f2f5]">Recent Activity</h2>
            </div>
            <div className="p-5 space-y-4">
              {mockStats.recentActivity.map((item, i) => (
                <div key={i} className="flex gap-3">
                  <div className="w-7 h-7 rounded-full bg-indigo-600/20 border border-indigo-500/20 flex items-center justify-center text-xs font-medium text-indigo-300 shrink-0">
                    {item.userName[0]}
                  </div>
                  <div className="min-w-0">
                    <p className="text-xs text-[#8b8fa8] leading-relaxed">
                      <span className="text-[#f1f2f5] font-medium">{item.userName}</span>{' '}
                      {item.action}{' '}
                      <span className="text-[#f1f2f5]">{item.target}</span>
                    </p>
                    <p className="text-[11px] text-[#555870] mt-0.5">
                      {formatRelativeTime(item.timestamp)}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Quick access */}
        <div className="bg-[#111318] border border-[#1a1d24] rounded-xl p-5">
          <h2 className="text-sm font-semibold text-[#f1f2f5] mb-4">Quick Access</h2>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
            {[
              { label: 'SWE Annotation', type: 'swe', to: '/annotate?type=swe', color: 'indigo' },
              { label: 'RLHF Preference', type: 'rlhf', to: '/annotate?type=rlhf', color: 'sky' },
              { label: 'Multilingual', type: 'multilingual', to: '/annotate?type=multilingual', color: 'green' },
              { label: 'Media Labels', type: 'media', to: '/annotate?type=media', color: 'amber' },
            ].map((item) => (
              <button
                key={item.type}
                onClick={() => navigate(item.to)}
                className="flex flex-col items-center gap-2 p-4 rounded-xl bg-[#0a0b0f] border border-[#1a1d24] hover:border-indigo-500/30 hover:bg-indigo-600/5 transition-all duration-150 cursor-pointer"
              >
                <span className="text-2xl">
                  {item.type === 'swe' && '💻'}
                  {item.type === 'rlhf' && '🤖'}
                  {item.type === 'multilingual' && '🌐'}
                  {item.type === 'media' && '🖼️'}
                </span>
                <span className="text-xs font-medium text-[#8b8fa8]">{item.label}</span>
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}
