import { useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { Topbar } from '../components/layout/Topbar'
import { mockTasks } from '../data/mockData'
import { SWEAnnotator } from '../components/annotation/SWEAnnotator'
import { RLHFAnnotator } from '../components/annotation/RLHFAnnotator'
import { MultilingualAnnotator } from '../components/annotation/MultilingualAnnotator'
import { MediaAnnotator } from '../components/annotation/MediaAnnotator'
import type { Task } from '../../../shared/types'

export default function AnnotatePage() {
  const [searchParams] = useSearchParams()
  const typeParam = searchParams.get('type') ?? 'swe'
  const [submitted, setSubmitted] = useState(false)

  const task = mockTasks.find((t) => t.type === typeParam) as Task | undefined

  const handleSubmit = (data: unknown) => {
    console.log('Annotation submitted:', data)
    setSubmitted(true)
    setTimeout(() => setSubmitted(false), 2500)
  }

  const renderAnnotator = () => {
    if (!task) return <EmptyState type={typeParam} />
    switch (task.type) {
      case 'swe':
        return <SWEAnnotator task={task} onSubmit={handleSubmit} />
      case 'rlhf':
        return <RLHFAnnotator task={task} onSubmit={handleSubmit} />
      case 'multilingual':
        return <MultilingualAnnotator task={task} onSubmit={handleSubmit} />
      case 'media':
        return <MediaAnnotator task={task} onSubmit={handleSubmit} />
      default:
        return <EmptyState type={typeParam} />
    }
  }

  return (
    <div>
      <Topbar title="Annotate" subtitle="L0 Queue — Initial annotation" />
      <div className="p-6">
        {submitted && (
          <div className="mb-4 px-4 py-3 bg-green-500/10 border border-green-500/20 rounded-xl text-green-400 text-sm font-medium animate-fade-in">
            Annotation submitted successfully!
          </div>
        )}
        {renderAnnotator()}
      </div>
    </div>
  )
}

function EmptyState({ type }: { type: string }) {
  return (
    <div className="flex flex-col items-center justify-center py-24 text-[#555870]">
      <p className="text-4xl mb-4">📭</p>
      <p className="text-lg font-medium">No tasks available</p>
      <p className="text-sm mt-1">No {type.toUpperCase()} tasks found in queue</p>
    </div>
  )
}
