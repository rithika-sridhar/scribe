import { useState } from 'react'
import { Button } from '../ui/Button'
import { Badge } from '../ui/Badge'
import { useSessionStore } from '../../stores/sessionStore'
import type { Task, MultilingualTaskData } from '../../../../shared/types'

interface Props {
  task: Task
  onSubmit: (data: unknown) => void
}

const scoreCriteria = [
  { id: 'accuracy', label: 'Accuracy', description: 'How accurately does the translation convey the source meaning?' },
  { id: 'fluency', label: 'Fluency', description: 'How natural and readable is the target text?' },
  { id: 'terminology', label: 'Terminology', description: 'Are domain-specific terms correctly translated?' },
  { id: 'aiGenerated', label: 'AI-Generated?', description: 'Does this translation appear to be AI-generated?' },
]

export function MultilingualAnnotator({ task, onSubmit }: Props) {
  const data = task.data as MultilingualTaskData
  const [scores, setScores] = useState<Record<string, number>>({})
  const [notes, setNotes] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const { startSession, stopSession, isRunning } = useSessionStore()

  const handleSubmit = async () => {
    setSubmitting(true)
    const seconds = isRunning ? stopSession() : 0
    onSubmit({ scores, notes, taskId: task.id, timeSpentSeconds: seconds })
    setSubmitting(false)
  }

  return (
    <div className="max-w-4xl space-y-5">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <Badge variant="success">{data.sourceLanguage}</Badge>
          <svg className="w-4 h-4 text-[#555870]" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M17 8l4 4m0 0l-4 4m4-4H3" />
          </svg>
          <Badge variant="info">{data.targetLanguage}</Badge>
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

      {/* Text comparison */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="bg-[#111318] border border-[#1a1d24] rounded-xl p-5">
          <p className="text-xs font-semibold text-[#8b8fa8] uppercase tracking-wider mb-3">
            Source — {data.sourceLanguage}
          </p>
          <p className="text-sm text-[#f1f2f5] leading-relaxed">{data.sourceText}</p>
        </div>
        <div className="bg-[#111318] border border-[#1a1d24] rounded-xl p-5">
          <p className="text-xs font-semibold text-[#8b8fa8] uppercase tracking-wider mb-3">
            Target — {data.targetLanguage}
          </p>
          <p className="text-sm text-[#f1f2f5] leading-relaxed">{data.targetText}</p>
        </div>
      </div>

      {/* Scoring rubric */}
      <div className="bg-[#111318] border border-[#1a1d24] rounded-xl p-5 space-y-5">
        <h3 className="text-sm font-semibold text-[#f1f2f5]">Quality Assessment</h3>

        {scoreCriteria.map((criterion) => {
          const isBoolean = criterion.id === 'aiGenerated'
          return (
            <div key={criterion.id}>
              <div className="flex items-start justify-between mb-2">
                <div>
                  <p className="text-xs font-medium text-[#f1f2f5]">{criterion.label}</p>
                  <p className="text-[11px] text-[#555870] mt-0.5">{criterion.description}</p>
                </div>
                {scores[criterion.id] !== undefined && !isBoolean && (
                  <span className="text-xs text-indigo-400">{scores[criterion.id]}/5</span>
                )}
              </div>

              {isBoolean ? (
                <div className="flex gap-3">
                  {['Yes', 'No', 'Uncertain'].map((opt) => (
                    <button
                      key={opt}
                      onClick={() => setScores((s) => ({ ...s, [criterion.id]: opt === 'Yes' ? 1 : opt === 'No' ? 0 : -1 }))}
                      className={`px-4 py-2 rounded-lg text-xs font-medium border transition-all ${
                        (opt === 'Yes' && scores[criterion.id] === 1) ||
                        (opt === 'No' && scores[criterion.id] === 0) ||
                        (opt === 'Uncertain' && scores[criterion.id] === -1)
                          ? 'bg-indigo-600 border-indigo-500 text-white'
                          : 'bg-[#0a0b0f] border-[#232730] text-[#555870] hover:border-indigo-500/40 hover:text-[#f1f2f5]'
                      }`}
                    >
                      {opt}
                    </button>
                  ))}
                </div>
              ) : (
                <div className="flex gap-2">
                  {[1, 2, 3, 4, 5].map((v) => (
                    <button
                      key={v}
                      onClick={() => setScores((s) => ({ ...s, [criterion.id]: v }))}
                      className={`flex-1 h-9 rounded-lg text-sm font-medium border transition-all ${
                        scores[criterion.id] === v
                          ? 'bg-indigo-600 border-indigo-500 text-white'
                          : 'bg-[#0a0b0f] border-[#232730] text-[#555870] hover:border-indigo-500/40 hover:text-[#f1f2f5]'
                      }`}
                    >
                      {v}
                    </button>
                  ))}
                </div>
              )}
            </div>
          )
        })}

        <div>
          <label className="block text-xs font-medium text-[#8b8fa8] mb-1.5">Notes</label>
          <textarea
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            rows={3}
            placeholder="Add observations, errors found, or context..."
            className="w-full bg-[#0a0b0f] border border-[#232730] rounded-lg px-3 py-2.5 text-sm text-[#f1f2f5] placeholder-[#555870] focus:outline-none focus:border-indigo-500/60 transition-colors resize-none"
          />
        </div>

        <Button onClick={handleSubmit} loading={submitting} className="w-full">
          Submit Assessment
        </Button>
      </div>
    </div>
  )
}
