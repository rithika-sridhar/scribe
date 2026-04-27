import { useParams, useNavigate } from 'react-router-dom'
import { Topbar } from '../components/layout/Topbar'
import { Badge } from '../components/ui/Badge'
import { Button } from '../components/ui/Button'
import { mockProjects, mockTasks } from '../data/mockData'
import { formatDate, projectTypeLabel, statusVariant } from '../utils/format'

export default function ProjectDetailPage() {
  const { id } = useParams<{ id: string }>()
  const navigate = useNavigate()
  const project = mockProjects.find((p) => p.id === id)
  const tasks = mockTasks.filter((t) => t.projectId === id)

  if (!project) {
    return (
      <div className="flex items-center justify-center h-full text-[#555870]">
        <p>Project not found</p>
      </div>
    )
  }

  const typeColorMap: Record<string, 'accent' | 'info' | 'success' | 'warning'> = {
    swe: 'accent', rlhf: 'info', multilingual: 'success', media: 'warning',
  }

  return (
    <div>
      <Topbar title={project.name} subtitle={project.description} />

      <div className="p-6 space-y-6">
        {/* Meta */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {[
            { label: 'Type', value: <Badge variant={typeColorMap[project.type]}>{projectTypeLabel(project.type)}</Badge> },
            { label: 'Members', value: project.users.length },
            { label: 'Tasks', value: tasks.length },
            { label: 'Created', value: formatDate(project.createdAt) },
          ].map(({ label, value }) => (
            <div key={label} className="bg-[#111318] border border-[#1a1d24] rounded-xl p-4">
              <p className="text-xs text-[#555870] uppercase tracking-wider mb-2">{label}</p>
              <div className="text-sm font-semibold text-[#f1f2f5]">{value}</div>
            </div>
          ))}
        </div>

        {/* Workflow config */}
        <div className="bg-[#111318] border border-[#1a1d24] rounded-xl p-5">
          <h3 className="text-sm font-semibold text-[#f1f2f5] mb-3">Workflow</h3>
          <div className="flex items-center gap-3">
            <div className="flex items-center gap-2 px-3 py-2 bg-[#0a0b0f] border border-[#1a1d24] rounded-lg">
              <div className="w-5 h-5 rounded bg-indigo-600/20 border border-indigo-500/30 flex items-center justify-center text-[10px] text-indigo-300 font-bold">L0</div>
              <span className="text-xs text-[#8b8fa8]">Initial Annotation</span>
            </div>
            {project.workflows.requiresReview && (
              <>
                <svg className="w-4 h-4 text-[#555870]" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M17 8l4 4m0 0l-4 4m4-4H3" />
                </svg>
                <div className="flex items-center gap-2 px-3 py-2 bg-[#0a0b0f] border border-[#1a1d24] rounded-lg">
                  <div className="w-5 h-5 rounded bg-amber-600/20 border border-amber-500/30 flex items-center justify-center text-[10px] text-amber-300 font-bold">L1</div>
                  <span className="text-xs text-[#8b8fa8]">Review Stage</span>
                </div>
              </>
            )}
          </div>
        </div>

        {/* Tasks */}
        <div className="bg-[#111318] border border-[#1a1d24] rounded-xl">
          <div className="flex items-center justify-between px-5 py-4 border-b border-[#1a1d24]">
            <h3 className="text-sm font-semibold text-[#f1f2f5]">Tasks</h3>
            <Button size="sm" onClick={() => navigate(`/annotate?type=${project.type}`)}>
              Start Annotating
            </Button>
          </div>

          {tasks.length > 0 ? (
            <div className="divide-y divide-[#1a1d24]">
              {tasks.map((task) => (
                <div key={task.id} className="flex items-center gap-4 px-5 py-3.5 hover:bg-white/2 transition-colors">
                  <div className="w-8 h-8 rounded-lg bg-[#0a0b0f] border border-[#1a1d24] flex items-center justify-center text-[10px] font-bold text-[#555870]">
                    {task.queue}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm text-[#f1f2f5] truncate">
                      {task.type === 'swe' && (task.data as { prTitle: string }).prTitle}
                      {task.type === 'rlhf' && 'RLHF Preference Task'}
                      {task.type === 'multilingual' && 'Translation Quality'}
                      {task.type === 'media' && 'Media Annotation'}
                    </p>
                    <p className="text-[11px] text-[#555870]">{formatDate(task.createdAt)}</p>
                  </div>
                  <Badge variant={statusVariant(task.status)}>{task.status}</Badge>
                </div>
              ))}
            </div>
          ) : (
            <div className="py-12 text-center text-[#555870]">
              <p className="text-sm">No tasks yet</p>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
