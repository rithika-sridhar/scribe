import { useState } from 'react'
import { Topbar } from '../components/layout/Topbar'
import { Badge } from '../components/ui/Badge'
import { Button } from '../components/ui/Button'
import { mockTasks } from '../data/mockData'
import { formatDate, projectTypeLabel } from '../utils/format'

// Mock completed tasks awaiting review
const reviewTasks = mockTasks.map((t) => ({ ...t, status: 'review' as const }))

export default function ReviewPage() {
  const [selected, setSelected] = useState(reviewTasks[0])
  const [feedback, setFeedback] = useState('')
  const [score, setScore] = useState(0)
  const [submitting, setSubmitting] = useState(false)
  const [submitted, setSubmitted] = useState<string[]>([])

  const handleDecision = async (decision: 'approved' | 'rejected') => {
    setSubmitting(true)
    await new Promise((r) => setTimeout(r, 600))
    console.log('Review decision:', { taskId: selected.id, decision, score, feedback })
    setSubmitted((prev) => [...prev, selected.id])
    setFeedback('')
    setScore(0)
    setSubmitting(false)
  }

  const pending = reviewTasks.filter((t) => !submitted.includes(t.id))

  return (
    <div>
      <Topbar title="Review Queue" subtitle="L1 — Validate annotator submissions" />

      <div className="flex h-[calc(100vh-3.5rem)]">
        {/* Task list */}
        <div className="w-72 shrink-0 border-r border-[#1a1d24] overflow-y-auto">
          <div className="p-3 border-b border-[#1a1d24]">
            <p className="text-xs text-[#555870] font-medium">{pending.length} pending reviews</p>
          </div>
          <div className="divide-y divide-[#1a1d24]">
            {pending.map((task) => (
              <button
                key={task.id}
                onClick={() => setSelected(task)}
                className={`w-full text-left px-4 py-3.5 transition-colors hover:bg-white/2 ${
                  selected.id === task.id ? 'bg-indigo-600/10 border-r-2 border-indigo-500' : ''
                }`}
              >
                <div className="flex items-center justify-between mb-1">
                  <Badge variant="warning" className="text-[10px]">{projectTypeLabel(task.type)}</Badge>
                  <span className="text-[11px] text-[#555870]">{formatDate(task.createdAt)}</span>
                </div>
                <p className="text-xs font-medium text-[#f1f2f5] truncate mt-1">
                  {task.type === 'swe' && (task.data as { prTitle: string }).prTitle}
                  {task.type === 'rlhf' && 'RLHF Preference Task'}
                  {task.type === 'multilingual' && 'Translation Quality Task'}
                  {task.type === 'media' && 'Media Annotation Task'}
                </p>
              </button>
            ))}
            {pending.length === 0 && (
              <div className="p-8 text-center text-[#555870]">
                <p className="text-2xl mb-2">✓</p>
                <p className="text-sm">All reviews complete</p>
              </div>
            )}
          </div>
        </div>

        {/* Review panel */}
        <div className="flex-1 overflow-y-auto p-6">
          {selected && !submitted.includes(selected.id) ? (
            <div className="max-w-2xl space-y-5">
              <div className="bg-[#111318] border border-[#1a1d24] rounded-xl p-5">
                <div className="flex items-center gap-2 mb-3">
                  <Badge variant="warning">L1 Review</Badge>
                  <Badge variant="default">{projectTypeLabel(selected.type)}</Badge>
                </div>
                <h3 className="text-sm font-semibold text-[#f1f2f5] mb-3">Task Summary</h3>
                <div className="text-sm text-[#8b8fa8] bg-[#0a0b0f] rounded-lg p-4 border border-[#1a1d24]">
                  {selected.type === 'swe' && (
                    <p>PR: <span className="text-[#f1f2f5]">{(selected.data as { prTitle: string }).prTitle}</span></p>
                  )}
                  {selected.type === 'rlhf' && (
                    <p>Prompt: <span className="text-[#f1f2f5]">{(selected.data as { prompt: string }).prompt}</span></p>
                  )}
                  {selected.type === 'multilingual' && (
                    <p>
                      {(selected.data as { sourceLanguage: string }).sourceLanguage} →{' '}
                      {(selected.data as { targetLanguage: string }).targetLanguage}
                    </p>
                  )}
                  {selected.type === 'media' && <p>Media annotation task</p>}
                </div>
              </div>

              {/* Mock annotation preview */}
              <div className="bg-[#111318] border border-[#1a1d24] rounded-xl p-5">
                <h3 className="text-sm font-semibold text-[#f1f2f5] mb-3">Annotator's Submission</h3>
                <div className="space-y-2">
                  {['Functional Correctness: 4/5', 'Robustness: 3/5', 'Code Style: 4/5', 'Overall: 4/5'].map((item) => (
                    <div key={item} className="flex items-center justify-between px-3 py-2 bg-[#0a0b0f] rounded-lg border border-[#1a1d24]">
                      <span className="text-xs text-[#8b8fa8]">{item.split(':')[0]}</span>
                      <span className="text-xs font-medium text-[#f1f2f5]">{item.split(':')[1]}</span>
                    </div>
                  ))}
                  <div className="px-3 py-2.5 bg-[#0a0b0f] rounded-lg border border-[#1a1d24]">
                    <p className="text-xs text-[#8b8fa8] mb-1">Fix Description</p>
                    <p className="text-xs text-[#f1f2f5]">
                      The PR correctly identifies and resolves the memory leak by ensuring connections are released on timeout.
                    </p>
                  </div>
                </div>
              </div>

              {/* Review form */}
              <div className="bg-[#111318] border border-[#1a1d24] rounded-xl p-5 space-y-4">
                <h3 className="text-sm font-semibold text-[#f1f2f5]">Your Review</h3>

                <div>
                  <label className="block text-xs font-medium text-[#8b8fa8] mb-2">Quality Score</label>
                  <div className="flex gap-2">
                    {[1, 2, 3, 4, 5].map((v) => (
                      <button
                        key={v}
                        onClick={() => setScore(v)}
                        className={`flex-1 h-10 rounded-lg text-sm font-medium border transition-all ${
                          score === v
                            ? 'bg-indigo-600 border-indigo-500 text-white'
                            : 'bg-[#0a0b0f] border-[#232730] text-[#555870] hover:border-indigo-500/40 hover:text-[#f1f2f5]'
                        }`}
                      >
                        {v}
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-medium text-[#8b8fa8] mb-1.5">Feedback</label>
                  <textarea
                    value={feedback}
                    onChange={(e) => setFeedback(e.target.value)}
                    rows={4}
                    placeholder="Provide detailed feedback for the annotator..."
                    className="w-full bg-[#0a0b0f] border border-[#232730] rounded-lg px-3 py-2.5 text-sm text-[#f1f2f5] placeholder-[#555870] focus:outline-none focus:border-indigo-500/60 transition-colors resize-none"
                  />
                </div>

                <div className="flex gap-3">
                  <Button
                    variant="danger"
                    className="flex-1"
                    loading={submitting}
                    onClick={() => handleDecision('rejected')}
                  >
                    Reject
                  </Button>
                  <Button
                    className="flex-1"
                    loading={submitting}
                    onClick={() => handleDecision('approved')}
                  >
                    Approve
                  </Button>
                </div>
              </div>
            </div>
          ) : (
            <div className="flex flex-col items-center justify-center h-full text-[#555870]">
              <p className="text-4xl mb-4">📋</p>
              <p className="text-lg font-medium">Select a task to review</p>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
