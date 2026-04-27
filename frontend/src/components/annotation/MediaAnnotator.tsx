import { useState, useRef } from 'react'
import { Button } from '../ui/Button'
import { Badge } from '../ui/Badge'
import { useSessionStore } from '../../stores/sessionStore'
import type { Task, MediaTaskData } from '../../../../shared/types'

interface BoundingBox {
  id: string
  x: number
  y: number
  width: number
  height: number
  label: string
}

interface Props {
  task: Task
  onSubmit: (data: unknown) => void
}

const LABELS = ['Normal', 'Abnormal', 'Nodule', 'Mass', 'Infiltrate', 'Effusion', 'Other']

export function MediaAnnotator({ task, onSubmit }: Props) {
  const data = task.data as MediaTaskData
  const [boxes, setBoxes] = useState<BoundingBox[]>([])
  const [drawing, setDrawing] = useState(false)
  const [start, setStart] = useState({ x: 0, y: 0 })
  const [current, setCurrent] = useState({ x: 0, y: 0 })
  const [selectedLabel, setSelectedLabel] = useState(LABELS[0])
  const [notes, setNotes] = useState('')
  const [imageScore, setImageScore] = useState(0)
  const [submitting, setSubmitting] = useState(false)
  const imgRef = useRef<HTMLDivElement>(null)
  const { startSession, stopSession, isRunning } = useSessionStore()

  const getRelativePos = (e: React.MouseEvent) => {
    const rect = imgRef.current!.getBoundingClientRect()
    return {
      x: ((e.clientX - rect.left) / rect.width) * 100,
      y: ((e.clientY - rect.top) / rect.height) * 100,
    }
  }

  const handleMouseDown = (e: React.MouseEvent) => {
    if (!imgRef.current) return
    const pos = getRelativePos(e)
    setStart(pos)
    setCurrent(pos)
    setDrawing(true)
  }

  const handleMouseMove = (e: React.MouseEvent) => {
    if (!drawing) return
    setCurrent(getRelativePos(e))
  }

  const handleMouseUp = () => {
    if (!drawing) return
    setDrawing(false)
    const w = Math.abs(current.x - start.x)
    const h = Math.abs(current.y - start.y)
    if (w < 2 || h < 2) return
    const box: BoundingBox = {
      id: crypto.randomUUID(),
      x: Math.min(start.x, current.x),
      y: Math.min(start.y, current.y),
      width: w,
      height: h,
      label: selectedLabel,
    }
    setBoxes((prev) => [...prev, box])
  }

  const removeBox = (id: string) => setBoxes((prev) => prev.filter((b) => b.id !== id))

  const handleSubmit = async () => {
    setSubmitting(true)
    const seconds = isRunning ? stopSession() : 0
    onSubmit({ boxes, notes, imageScore, taskId: task.id, timeSpentSeconds: seconds })
    setSubmitting(false)
  }

  return (
    <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
      {/* Image canvas */}
      <div className="xl:col-span-2 space-y-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Badge variant="warning">{data.mediaType.toUpperCase()}</Badge>
            <span className="text-xs text-[#555870]">{boxes.length} annotation{boxes.length !== 1 ? 's' : ''}</span>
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

        <div className="bg-[#111318] border border-[#1a1d24] rounded-xl overflow-hidden">
          <p className="px-4 py-2.5 text-xs text-[#555870] border-b border-[#1a1d24]">
            Click and drag to draw bounding boxes. Select a label first.
          </p>
          <div
            ref={imgRef}
            className="relative select-none cursor-crosshair"
            onMouseDown={handleMouseDown}
            onMouseMove={handleMouseMove}
            onMouseUp={handleMouseUp}
            onMouseLeave={handleMouseUp}
          >
            <img
              src={data.mediaUrl}
              alt="Annotation target"
              className="w-full h-auto block pointer-events-none"
              draggable={false}
            />

            {/* Existing boxes */}
            {boxes.map((box) => (
              <div
                key={box.id}
                className="absolute border-2 border-indigo-500 bg-indigo-500/10"
                style={{
                  left: `${box.x}%`,
                  top: `${box.y}%`,
                  width: `${box.width}%`,
                  height: `${box.height}%`,
                }}
              >
                <div className="absolute -top-5 left-0 bg-indigo-600 text-white text-[10px] px-1.5 py-0.5 rounded flex items-center gap-1 whitespace-nowrap">
                  {box.label}
                  <button
                    onMouseDown={(e) => { e.stopPropagation(); removeBox(box.id) }}
                    className="text-white/70 hover:text-white ml-1"
                  >
                    ×
                  </button>
                </div>
              </div>
            ))}

            {/* Active drawing box */}
            {drawing && (
              <div
                className="absolute border-2 border-dashed border-indigo-400 bg-indigo-500/5 pointer-events-none"
                style={{
                  left: `${Math.min(start.x, current.x)}%`,
                  top: `${Math.min(start.y, current.y)}%`,
                  width: `${Math.abs(current.x - start.x)}%`,
                  height: `${Math.abs(current.y - start.y)}%`,
                }}
              />
            )}
          </div>
        </div>
      </div>

      {/* Controls panel */}
      <div className="space-y-4">
        {/* Label selector */}
        <div className="bg-[#111318] border border-[#1a1d24] rounded-xl p-4">
          <p className="text-xs font-semibold text-[#8b8fa8] uppercase tracking-wider mb-3">Label</p>
          <div className="flex flex-wrap gap-2">
            {LABELS.map((label) => (
              <button
                key={label}
                onClick={() => setSelectedLabel(label)}
                className={`px-3 py-1.5 rounded-lg text-xs font-medium border transition-all ${
                  selectedLabel === label
                    ? 'bg-indigo-600 border-indigo-500 text-white'
                    : 'bg-[#0a0b0f] border-[#232730] text-[#555870] hover:border-indigo-500/40 hover:text-[#f1f2f5]'
                }`}
              >
                {label}
              </button>
            ))}
          </div>
        </div>

        {/* Image quality */}
        <div className="bg-[#111318] border border-[#1a1d24] rounded-xl p-4">
          <p className="text-xs font-semibold text-[#8b8fa8] uppercase tracking-wider mb-3">Image Quality</p>
          <div className="flex gap-1.5">
            {[1, 2, 3, 4, 5].map((v) => (
              <button
                key={v}
                onClick={() => setImageScore(v)}
                className={`flex-1 h-9 rounded-lg text-xs font-medium border transition-all ${
                  imageScore === v
                    ? 'bg-indigo-600 border-indigo-500 text-white'
                    : 'bg-[#0a0b0f] border-[#232730] text-[#555870] hover:border-indigo-500/40 hover:text-[#f1f2f5]'
                }`}
              >
                {v}
              </button>
            ))}
          </div>
        </div>

        {/* Annotations list */}
        {boxes.length > 0 && (
          <div className="bg-[#111318] border border-[#1a1d24] rounded-xl p-4">
            <p className="text-xs font-semibold text-[#8b8fa8] uppercase tracking-wider mb-3">
              Boxes ({boxes.length})
            </p>
            <div className="space-y-2 max-h-48 overflow-y-auto">
              {boxes.map((box, i) => (
                <div key={box.id} className="flex items-center justify-between px-2.5 py-2 bg-[#0a0b0f] rounded-lg border border-[#1a1d24]">
                  <div className="flex items-center gap-2">
                    <span className="text-[11px] text-[#555870]">#{i + 1}</span>
                    <Badge variant="accent">{box.label}</Badge>
                  </div>
                  <button
                    onClick={() => removeBox(box.id)}
                    className="text-[#555870] hover:text-red-400 transition-colors text-xs"
                  >
                    Remove
                  </button>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Notes */}
        <div className="bg-[#111318] border border-[#1a1d24] rounded-xl p-4">
          <label className="block text-xs font-medium text-[#8b8fa8] mb-1.5">Notes</label>
          <textarea
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            rows={3}
            placeholder="Describe findings or anomalies..."
            className="w-full bg-[#0a0b0f] border border-[#232730] rounded-lg px-3 py-2.5 text-sm text-[#f1f2f5] placeholder-[#555870] focus:outline-none focus:border-indigo-500/60 transition-colors resize-none"
          />
        </div>

        <Button onClick={handleSubmit} loading={submitting} className="w-full">
          Submit Annotation
        </Button>
      </div>
    </div>
  )
}
