import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { Button } from '../ui/Button'
import { Badge } from '../ui/Badge'
import { useSessionStore } from '../../stores/sessionStore'
import type { Task, RLHFTaskData } from '../../../../shared/types'

interface FormValues {
  preferred: string
  factuality: Record<string, number>
  completeness: Record<string, number>
  style: Record<string, number>
  notes: string
}

interface Props {
  task: Task
  onSubmit: (data: unknown) => void
}

export function RLHFAnnotator({ task, onSubmit }: Props) {
  const data = task.data as RLHFTaskData
  const [preferred, setPreferred] = useState<string | null>(null)
  const [scores, setScores] = useState<Record<string, Record<string, number>>>({})
  const [notes, setNotes] = useState('')
  const { startSession, stopSession, isRunning } = useSessionStore()
  const [submitting, setSubmitting] = useState(false)

  const setScore = (responseId: string, criterion: string, value: number) => {
    setScores((prev) => ({
      ...prev,
      [responseId]: { ...(prev[responseId] ?? {}), [criterion]: value },
    }))
  }

  const handleSubmit = async () => {
    if (!preferred) return
    setSubmitting(true)
    const seconds = isRunning ? stopSession() : 0
    onSubmit({ preferred, scores, notes, taskId: task.id, timeSpentSeconds: seconds })
    setSubmitting(false)
  }

  const criteria = ['Factuality', 'Completeness', 'Style']

  return (
    <div className="space-y-5">
      {/* Prompt */}
      <div className="bg-[#111318] border border-[#1a1d24] rounded-xl p-5">
        <div className="flex items-center justify-between mb-3">
          <div className="flex items-center gap-2">
            <Badge variant="accent">Prompt</Badge>
            <span className="text-xs text-[#555870]">{data.responses.length} responses</span>
          </div>
          {!isRunning ? (
            <Button size="sm" onClick={() => startSession(task.id)}>
              <svg className="w-3.5 h-3.5" fill="currentColor" viewBox="0 0 24 24">
                <path d="M8 5v14l11-7z" />
              </svg>
              Start
            </Button>
          ) : (
            <div className="flex items-center gap-1.5 text-xs text-indigo-400">
              <span className="w-1.5 h-1.5 rounded-full bg-indigo-400 animate-pulse" />
              Tracking
            </div>
          )}
        </div>
        <p className="text-sm text-[#f1f2f5] leading-relaxed">{data.prompt}</p>
      </div>

      {/* Responses */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        {data.responses.map((response, idx) => {
          const isPreferred = preferred === response.id
          const responseScores = scores[response.id] ?? {}
          return (
            <div
              key={response.id}
              className={`bg-[#111318] border rounded-xl overflow-hidden transition-all duration-150 ${
                isPreferred
                  ? 'border-indigo-500/50 ring-1 ring-indigo-500/20'
                  : 'border-[#1a1d24] hover:border-[#2a2d38]'
              }`}
            >
              <div className="flex items-center justify-between px-4 py-3 border-b border-[#1a1d24]">
                <div className="flex items-center gap-2">
                  <span className="text-xs font-bold text-[#555870]">#{idx + 1}</span>
                  <Badge variant="default">{response.model}</Badge>
                </div>
                <button
                  onClick={() => setPreferred(response.id)}
                  className={`px-2.5 py-1 rounded text-xs font-medium transition-all ${
                    isPreferred
                      ? 'bg-indigo-600 text-white'
                      : 'bg-white/5 text-[#8b8fa8] hover:bg-white/10 hover:text-[#f1f2f5]'
                  }`}
                >
                  {isPreferred ? 'Preferred ✓' : 'Prefer'}
                </button>
              </div>

              <div className="p-4">
                <p className="text-sm text-[#8b8fa8] leading-relaxed">{response.content}</p>
              </div>

              {/* Per-response scoring */}
              <div className="px-4 pb-4 space-y-3">
                {criteria.map((criterion) => (
                  <div key={criterion}>
                    <div className="flex items-center justify-between mb-1.5">
                      <span className="text-[11px] text-[#555870]">{criterion}</span>
                      {responseScores[criterion] && (
                        <span className="text-[11px] text-indigo-400">{responseScores[criterion]}/5</span>
                      )}
                    </div>
                    <div className="flex gap-1">
                      {[1, 2, 3, 4, 5].map((v) => (
                        <button
                          key={v}
                          onClick={() => setScore(response.id, criterion, v)}
                          className={`flex-1 h-7 rounded text-xs font-medium transition-all ${
                            responseScores[criterion] === v
                              ? 'bg-indigo-600 text-white'
                              : 'bg-[#0a0b0f] text-[#555870] hover:bg-white/5 hover:text-[#8b8fa8] border border-[#232730]'
                          }`}
                        >
                          {v}
                        </button>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )
        })}
      </div>

      {/* Notes + Submit */}
      <div className="bg-[#111318] border border-[#1a1d24] rounded-xl p-5">
        <div className="flex gap-4">
          <div className="flex-1">
            <label className="block text-xs font-medium text-[#8b8fa8] mb-1.5">Notes (optional)</label>
            <textarea
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              rows={2}
              placeholder="Explain your preference or add observations..."
              className="w-full bg-[#0a0b0f] border border-[#232730] rounded-lg px-3 py-2.5 text-sm text-[#f1f2f5] placeholder-[#555870] focus:outline-none focus:border-indigo-500/60 transition-colors resize-none"
            />
          </div>
          <div className="flex items-end">
            <Button
              onClick={handleSubmit}
              loading={submitting}
              disabled={!preferred}
              className="whitespace-nowrap"
            >
              Submit Annotation
            </Button>
          </div>
        </div>
        {!preferred && (
          <p className="text-xs text-amber-400 mt-2">Select a preferred response before submitting.</p>
        )}
      </div>
    </div>
  )
}
