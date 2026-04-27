import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Topbar } from '../components/layout/Topbar'
import { Badge } from '../components/ui/Badge'
import { Button } from '../components/ui/Button'
import { mockProjects } from '../data/mockData'
import { formatDate, projectTypeLabel } from '../utils/format'
import { useAuthStore } from '../stores/authStore'
import type { Project } from '../../../shared/types'
import { CreateProjectModal } from '../components/projects/CreateProjectModal'

const typeColor: Record<string, 'accent' | 'info' | 'success' | 'warning'> = {
  swe: 'accent',
  rlhf: 'info',
  multilingual: 'success',
  media: 'warning',
}

function ProjectCard({ project, onClick }: { project: Project; onClick: () => void }) {
  return (
    <div
      onClick={onClick}
      className="bg-[#111318] border border-[#1a1d24] rounded-xl p-5 hover:border-[#2a2d38] hover:bg-[#13161c] cursor-pointer transition-all duration-150 group"
    >
      <div className="flex items-start justify-between mb-3">
        <Badge variant={typeColor[project.type]}>{projectTypeLabel(project.type)}</Badge>
        {project.workflows.requiresReview && (
          <Badge variant="default">Review Queue</Badge>
        )}
      </div>
      <h3 className="text-sm font-semibold text-[#f1f2f5] mb-1 group-hover:text-indigo-300 transition-colors">
        {project.name}
      </h3>
      <p className="text-xs text-[#555870] mb-4 line-clamp-2">{project.description}</p>
      <div className="flex items-center justify-between text-[11px] text-[#555870]">
        <span>{project.users.length} member{project.users.length !== 1 ? 's' : ''}</span>
        <span>{formatDate(project.createdAt)}</span>
      </div>
    </div>
  )
}

export default function ProjectsPage() {
  const navigate = useNavigate()
  const { user } = useAuthStore()
  const [showCreate, setShowCreate] = useState(false)
  const [search, setSearch] = useState('')
  const [typeFilter, setTypeFilter] = useState<string>('all')

  const filtered = mockProjects.filter((p) => {
    const matchSearch = p.name.toLowerCase().includes(search.toLowerCase())
    const matchType = typeFilter === 'all' || p.type === typeFilter
    return matchSearch && matchType
  })

  return (
    <div>
      <Topbar title="Projects" subtitle={`${mockProjects.length} projects`} />

      <div className="p-6 space-y-5">
        {/* Toolbar */}
        <div className="flex items-center gap-3">
          <div className="flex-1 relative">
            <svg className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[#555870]" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
            </svg>
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search projects..."
              className="w-full bg-[#111318] border border-[#1a1d24] rounded-lg pl-9 pr-4 py-2 text-sm text-[#f1f2f5] placeholder-[#555870] focus:outline-none focus:border-indigo-500/50 transition-colors"
            />
          </div>

          <div className="flex gap-1 bg-[#111318] border border-[#1a1d24] rounded-lg p-1">
            {['all', 'swe', 'rlhf', 'multilingual', 'media'].map((t) => (
              <button
                key={t}
                onClick={() => setTypeFilter(t)}
                className={`px-3 py-1.5 rounded text-xs font-medium transition-all ${
                  typeFilter === t
                    ? 'bg-indigo-600 text-white'
                    : 'text-[#8b8fa8] hover:text-[#f1f2f5]'
                }`}
              >
                {t === 'all' ? 'All' : projectTypeLabel(t)}
              </button>
            ))}
          </div>

          {user?.role === 'admin' && (
            <Button onClick={() => setShowCreate(true)} size="sm">
              <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M12 4v16m8-8H4" />
              </svg>
              New Project
            </Button>
          )}
        </div>

        {/* Grid */}
        {filtered.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {filtered.map((project) => (
              <ProjectCard
                key={project.id}
                project={project}
                onClick={() => navigate(`/projects/${project.id}`)}
              />
            ))}
          </div>
        ) : (
          <div className="text-center py-16 text-[#555870]">
            <p className="text-lg">No projects found</p>
            <p className="text-sm mt-1">Try adjusting your search or filters</p>
          </div>
        )}
      </div>

      {showCreate && <CreateProjectModal onClose={() => setShowCreate(false)} />}
    </div>
  )
}
