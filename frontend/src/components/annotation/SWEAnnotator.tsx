import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { Button } from '../ui/Button'
import { Badge } from '../ui/Badge'
import { useSessionStore } from '../../stores/sessionStore'
import type { Task, SWETaskData } from '../../../../shared/types'

interface FormValues {
  functionalCorrectness: number
  robustness: number
  codeStyle: number
  fixDescription: string
  overallScore: number
  notes: string
}

interface Props {
  task: Task
  onSubmit: (data: unknown) => void
}

const ratingLabels = ['', 'Very Poor', 'Poor', 'Fair', 'Good', 'Excellent']

function RatingField({
  label,
  name,
  register,
  watch,
}: {
  label: string
  name: keyof FormValues
  register: ReturnType<typeof useForm<FormValues>>['register']
  watch: ReturnType<typeof useForm<FormValues>>['watch']
}) {
  const value = watch(name) as number
  return (
    <div>
      <div className="flex items-center justify-between mb-2">
        <label className="text-xs font-medium text-[#8b8fa8]">{label}</label>
        {value > 0 && (
          <span className="text-xs text-indigo-400">{ratingLabels[value]}</span>
        )}
      </div>
      <div className="flex gap-2">
        {[1, 2, 3, 4, 5].map((v) => (
          <label key={v} className="flex-1 cursor-pointer">
            <input
              {...register(name, { required: true, valueAsNumber: true })}
              type="radio"
              value={v}
              className="sr-only"
            />
            <div
              className={`flex items-center justify-center h-9 rounded-lg border text-sm font-medium transition-all ${
                Number(value) === v
                  ? 'bg-indigo-600 border-indigo-500 text-white'
                  : 'bg-[#0a0b0f] border-[#232730] text-[#555870] hover:border-indigo-500/40 hover:text-[#f1f2f5]'
              }`}
            >
              {v}
            </div>
          </label>
        ))}
      </div>
    </div>
  )
}

export function SWEAnnotator({ task, onSubmit }: Props) {
  const data = task.data as SWETaskData
  const [diffExpanded, setDiffExpanded] = useState(true)
  const { startSession, stopSession, isRunning } = useSessionStore()
  const { register, handleSubmit, watch, formState: { isSubmitting } } = useForm<FormValues>()

  const handleStart = () => startSession(task.id)

  const handleFormSubmit = async (formData: FormValues) => {
    const seconds = isRunning ? stopSession() : 0
    onSubmit({ ...formData, taskId: task.id, timeSpentSeconds: seconds })
  }

  return (
    <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
      {/* Left — PR Details */}
      <div className="space-y-4">
        <div className="bg-[#111318] border border-[#1a1d24] rounded-xl overflow-hidden">
          <div className="px-5 py-4 border-b border-[#1a1d24] flex items-center justify-between">
            <div>
              <h3 className="text-sm font-semibold text-[#f1f2f5]">{data.prTitle}</h3>
              <div className="flex items-center gap-2 mt-1">
                <Badge variant="accent">PR</Badge>
                <Badge variant="default">{data.language}</Badge>
              </div>
            </div>
            {!isRunning ? (
              <Button size="sm" onClick={handleStart}>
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

          <div className="p-5">
            <h4 className="text-xs font-medium text-[#8b8fa8] mb-2 uppercase tracking-wider">Description</h4>
            <p className="text-sm text-[#8b8fa8] leading-relaxed">{data.prDescription}</p>
          </div>
        </div>

        {/* Diff viewer */}
        <div className="bg-[#111318] border border-[#1a1d24] rounded-xl overflow-hidden">
          <button
            onClick={() => setDiffExpanded(!diffExpanded)}
            className="w-full flex items-center justify-between px-5 py-3 border-b border-[#1a1d24] hover:bg-white/2 transition-colors"
          >
            <span className="text-xs font-semibold text-[#8b8fa8] uppercase tracking-wider">Diff</span>
            <svg
              className={`w-4 h-4 text-[#555870] transition-transform ${diffExpanded ? 'rotate-180' : ''}`}
              fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}
            >
              <path strokeLinecap="round" strokeLinejoin="round" d="M19 9l-7 7-7-7" />
            </svg>
          </button>
          {diffExpanded && (
            <div className="overflow-x-auto">
              <pre className="p-5 text-xs font-mono leading-6 text-[#8b8fa8] whitespace-pre">
                {data.diff.split('\n').map((line, i) => (
                  <div
                    key={i}
                    className={
                      line.startsWith('+') && !line.startsWith('+++')
                        ? 'text-green-400 bg-green-500/5'
                        : line.startsWith('-') && !line.startsWith('---')
                        ? 'text-red-400 bg-red-500/5'
                        : line.startsWith('@@')
                        ? 'text-sky-400'
                        : ''
                    }
                  >
                    {line}
                  </div>
                ))}
              </pre>
            </div>
          )}
        </div>
      </div>

      {/* Right — Rubric */}
      <div className="bg-[#111318] border border-[#1a1d24] rounded-xl">
        <div className="px-5 py-4 border-b border-[#1a1d24]">
          <h3 className="text-sm font-semibold text-[#f1f2f5]">Evaluation Rubric</h3>
          <p className="text-xs text-[#555870] mt-0.5">Rate each dimension 1–5</p>
        </div>

        <form onSubmit={handleSubmit(handleFormSubmit)} className="p-5 space-y-5">
          <RatingField label="Functional Correctness" name="functionalCorrectness" register={register} watch={watch} />
          <RatingField label="Robustness & Edge Cases" name="robustness" register={register} watch={watch} />
          <RatingField label="Code Style & Readability" name="codeStyle" register={register} watch={watch} />

          <div>
            <label className="block text-xs font-medium text-[#8b8fa8] mb-1.5">Fix Description</label>
            <textarea
              {...register('fixDescription', { required: true })}
              rows={3}
              placeholder="Describe what this PR fixes and how..."
              className="w-full bg-[#0a0b0f] border border-[#232730] rounded-lg px-3 py-2.5 text-sm text-[#f1f2f5] placeholder-[#555870] focus:outline-none focus:border-indigo-500/60 transition-colors resize-none"
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-[#8b8fa8] mb-1.5">Overall Score</label>
            <RatingField label="" name="overallScore" register={register} watch={watch} />
          </div>

          <div>
            <label className="block text-xs font-medium text-[#8b8fa8] mb-1.5">Notes (optional)</label>
            <textarea
              {...register('notes')}
              rows={2}
              placeholder="Any additional observations..."
              className="w-full bg-[#0a0b0f] border border-[#232730] rounded-lg px-3 py-2.5 text-sm text-[#f1f2f5] placeholder-[#555870] focus:outline-none focus:border-indigo-500/60 transition-colors resize-none"
            />
          </div>

          <Button type="submit" className="w-full" loading={isSubmitting}>
            Submit Annotation
          </Button>
        </form>
      </div>
    </div>
  )
}
