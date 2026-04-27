import { useForm } from 'react-hook-form'
import { Button } from '../ui/Button'

interface FormValues {
  name: string
  description: string
  type: string
  requiresReview: boolean
}

interface Props {
  onClose: () => void
}

export function CreateProjectModal({ onClose }: Props) {
  const { register, handleSubmit, formState: { isSubmitting } } = useForm<FormValues>({
    defaultValues: { requiresReview: true },
  })

  const onSubmit = async (data: FormValues) => {
    // In phase 2 this calls projectsApi.create(data)
    console.log('Create project:', data)
    onClose()
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
      <div className="w-full max-w-md bg-[#111318] border border-[#232730] rounded-2xl shadow-2xl animate-fade-in">
        <div className="flex items-center justify-between px-6 py-4 border-b border-[#1a1d24]">
          <h2 className="text-sm font-semibold text-[#f1f2f5]">New Project</h2>
          <button onClick={onClose} className="text-[#555870] hover:text-[#f1f2f5] transition-colors">
            <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>

        <form onSubmit={handleSubmit(onSubmit)} className="p-6 space-y-4">
          <div>
            <label className="block text-xs font-medium text-[#8b8fa8] mb-1.5">Project Name</label>
            <input
              {...register('name', { required: true })}
              placeholder="e.g. GPT-4 Preference Study"
              className="w-full bg-[#0a0b0f] border border-[#232730] rounded-lg px-3 py-2.5 text-sm text-[#f1f2f5] placeholder-[#555870] focus:outline-none focus:border-indigo-500/60 transition-colors"
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-[#8b8fa8] mb-1.5">Description</label>
            <textarea
              {...register('description')}
              rows={3}
              placeholder="Brief description of the annotation task..."
              className="w-full bg-[#0a0b0f] border border-[#232730] rounded-lg px-3 py-2.5 text-sm text-[#f1f2f5] placeholder-[#555870] focus:outline-none focus:border-indigo-500/60 transition-colors resize-none"
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-[#8b8fa8] mb-1.5">Annotation Type</label>
            <select
              {...register('type', { required: true })}
              className="w-full bg-[#0a0b0f] border border-[#232730] rounded-lg px-3 py-2.5 text-sm text-[#f1f2f5] focus:outline-none focus:border-indigo-500/60 transition-colors"
            >
              <option value="swe">SWE — Code / PR annotation</option>
              <option value="rlhf">RLHF — Preference ranking</option>
              <option value="multilingual">Multilingual — Translation quality</option>
              <option value="media">Media — Image / Video / Audio</option>
            </select>
          </div>

          <label className="flex items-center gap-3 cursor-pointer">
            <input
              {...register('requiresReview')}
              type="checkbox"
              className="w-4 h-4 rounded border-[#232730] accent-indigo-600"
            />
            <span className="text-sm text-[#8b8fa8]">Enable L1 review queue</span>
          </label>

          <div className="flex gap-3 pt-2">
            <Button type="button" variant="secondary" className="flex-1" onClick={onClose}>
              Cancel
            </Button>
            <Button type="submit" className="flex-1" loading={isSubmitting}>
              Create Project
            </Button>
          </div>
        </form>
      </div>
    </div>
  )
}
