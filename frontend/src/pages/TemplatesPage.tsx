import { useState } from 'react'
import {
  DndContext,
  closestCenter,
  KeyboardSensor,
  PointerSensor,
  useSensor,
  useSensors,
  type DragEndEvent,
} from '@dnd-kit/core'
import {
  SortableContext,
  sortableKeyboardCoordinates,
  verticalListSortingStrategy,
  useSortable,
  arrayMove,
} from '@dnd-kit/sortable'
import { CSS } from '@dnd-kit/utilities'
import { Topbar } from '../components/layout/Topbar'
import { Button } from '../components/ui/Button'
import { Badge } from '../components/ui/Badge'
import type { FieldDefinition } from '../../../shared/types'

const FIELD_TYPES = ['text', 'textarea', 'number', 'select', 'url', 'rating', 'boolean'] as const

function SortableField({
  field,
  onRemove,
  onChange,
}: {
  field: FieldDefinition
  onRemove: () => void
  onChange: (updated: FieldDefinition) => void
}) {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({ id: field.id })
  const style = { transform: CSS.Transform.toString(transform), transition, opacity: isDragging ? 0.5 : 1 }

  return (
    <div
      ref={setNodeRef}
      style={style}
      className="bg-[#0a0b0f] border border-[#232730] rounded-xl p-4 group"
    >
      <div className="flex items-start gap-3">
        {/* Drag handle */}
        <button
          className="mt-1 text-[#555870] hover:text-[#8b8fa8] cursor-grab active:cursor-grabbing"
          {...attributes}
          {...listeners}
        >
          <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 24 24">
            <path d="M8 6a2 2 0 110-4 2 2 0 010 4zm0 8a2 2 0 110-4 2 2 0 010 4zm0 8a2 2 0 110-4 2 2 0 010 4zm8-16a2 2 0 110-4 2 2 0 010 4zm0 8a2 2 0 110-4 2 2 0 010 4zm0 8a2 2 0 110-4 2 2 0 010 4z" />
          </svg>
        </button>

        <div className="flex-1 grid grid-cols-3 gap-3">
          <div>
            <label className="block text-[11px] text-[#555870] mb-1">Label</label>
            <input
              value={field.label}
              onChange={(e) => onChange({ ...field, label: e.target.value })}
              placeholder="Field label"
              className="w-full bg-[#111318] border border-[#1a1d24] rounded-lg px-3 py-2 text-xs text-[#f1f2f5] placeholder-[#555870] focus:outline-none focus:border-indigo-500/60 transition-colors"
            />
          </div>
          <div>
            <label className="block text-[11px] text-[#555870] mb-1">Type</label>
            <select
              value={field.type}
              onChange={(e) => onChange({ ...field, type: e.target.value as FieldDefinition['type'] })}
              className="w-full bg-[#111318] border border-[#1a1d24] rounded-lg px-3 py-2 text-xs text-[#f1f2f5] focus:outline-none focus:border-indigo-500/60 transition-colors"
            >
              {FIELD_TYPES.map((t) => <option key={t} value={t}>{t}</option>)}
            </select>
          </div>
          <div>
            <label className="block text-[11px] text-[#555870] mb-1">Description</label>
            <input
              value={field.description ?? ''}
              onChange={(e) => onChange({ ...field, description: e.target.value })}
              placeholder="Optional hint"
              className="w-full bg-[#111318] border border-[#1a1d24] rounded-lg px-3 py-2 text-xs text-[#f1f2f5] placeholder-[#555870] focus:outline-none focus:border-indigo-500/60 transition-colors"
            />
          </div>
        </div>

        <div className="flex items-center gap-3 mt-1">
          <label className="flex items-center gap-1.5 cursor-pointer">
            <input
              type="checkbox"
              checked={field.required}
              onChange={(e) => onChange({ ...field, required: e.target.checked })}
              className="w-3.5 h-3.5 accent-indigo-600"
            />
            <span className="text-[11px] text-[#555870]">Required</span>
          </label>
          <button
            onClick={onRemove}
            className="text-[#555870] hover:text-red-400 transition-colors opacity-0 group-hover:opacity-100"
          >
            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
            </svg>
          </button>
        </div>
      </div>
    </div>
  )
}

const STARTER_TEMPLATES = [
  { name: 'SWE Evaluation', type: 'swe' as const, fieldCount: 5 },
  { name: 'RLHF Preference', type: 'rlhf' as const, fieldCount: 4 },
  { name: 'Translation Quality', type: 'multilingual' as const, fieldCount: 4 },
  { name: 'Media Labeling', type: 'media' as const, fieldCount: 3 },
]

export default function TemplatesPage() {
  const [fields, setFields] = useState<FieldDefinition[]>([
    { id: '1', label: 'Correctness', type: 'rating', required: true, description: 'Rate functional correctness 1-5' },
    { id: '2', label: 'Explanation', type: 'textarea', required: true, description: 'Describe the annotation' },
    { id: '3', label: 'Confidence', type: 'select', required: false, options: ['High', 'Medium', 'Low'], description: 'How confident are you?' },
  ])
  const [templateName, setTemplateName] = useState('My Template')
  const [saved, setSaved] = useState(false)

  const sensors = useSensors(
    useSensor(PointerSensor),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates })
  )

  const handleDragEnd = (event: DragEndEvent) => {
    const { active, over } = event
    if (over && active.id !== over.id) {
      setFields((items) => {
        const oldIndex = items.findIndex((i) => i.id === active.id)
        const newIndex = items.findIndex((i) => i.id === over.id)
        return arrayMove(items, oldIndex, newIndex)
      })
    }
  }

  const addField = () => {
    setFields((prev) => [
      ...prev,
      { id: crypto.randomUUID(), label: 'New Field', type: 'text', required: false },
    ])
  }

  const removeField = (id: string) => setFields((prev) => prev.filter((f) => f.id !== id))

  const updateField = (id: string, updated: FieldDefinition) =>
    setFields((prev) => prev.map((f) => (f.id === id ? updated : f)))

  const saveTemplate = () => {
    console.log('Save template:', { name: templateName, fields })
    setSaved(true)
    setTimeout(() => setSaved(false), 2000)
  }

  return (
    <div>
      <Topbar title="Templates" subtitle="Drag-and-drop rubric builder" />

      <div className="p-6 grid grid-cols-1 xl:grid-cols-4 gap-6">
        {/* Starter templates sidebar */}
        <div className="xl:col-span-1 space-y-3">
          <h3 className="text-xs font-semibold text-[#8b8fa8] uppercase tracking-wider">Starter Templates</h3>
          {STARTER_TEMPLATES.map((t) => (
            <button
              key={t.name}
              onClick={() => setTemplateName(t.name)}
              className="w-full text-left bg-[#111318] border border-[#1a1d24] rounded-xl p-4 hover:border-[#2a2d38] transition-colors"
            >
              <p className="text-sm font-medium text-[#f1f2f5] mb-1">{t.name}</p>
              <div className="flex items-center justify-between">
                <Badge variant="default">{t.type.toUpperCase()}</Badge>
                <span className="text-[11px] text-[#555870]">{t.fieldCount} fields</span>
              </div>
            </button>
          ))}
        </div>

        {/* Builder */}
        <div className="xl:col-span-3 space-y-4">
          {/* Template name */}
          <div className="flex items-center gap-3">
            <input
              value={templateName}
              onChange={(e) => setTemplateName(e.target.value)}
              className="flex-1 bg-[#111318] border border-[#1a1d24] rounded-xl px-4 py-3 text-sm font-semibold text-[#f1f2f5] focus:outline-none focus:border-indigo-500/60 transition-colors"
              placeholder="Template name..."
            />
            {saved && (
              <span className="text-xs text-green-400 font-medium">Saved!</span>
            )}
            <Button onClick={saveTemplate} size="sm">
              Save Template
            </Button>
          </div>

          {/* Fields */}
          <DndContext sensors={sensors} collisionDetection={closestCenter} onDragEnd={handleDragEnd}>
            <SortableContext items={fields.map((f) => f.id)} strategy={verticalListSortingStrategy}>
              <div className="space-y-2">
                {fields.map((field) => (
                  <SortableField
                    key={field.id}
                    field={field}
                    onRemove={() => removeField(field.id)}
                    onChange={(updated) => updateField(field.id, updated)}
                  />
                ))}
              </div>
            </SortableContext>
          </DndContext>

          <Button variant="secondary" onClick={addField} className="w-full border-dashed">
            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M12 4v16m8-8H4" />
            </svg>
            Add Field
          </Button>

          {/* Preview */}
          {fields.length > 0 && (
            <div className="bg-[#111318] border border-[#1a1d24] rounded-xl p-5">
              <h3 className="text-xs font-semibold text-[#8b8fa8] uppercase tracking-wider mb-4">Preview</h3>
              <div className="space-y-4">
                {fields.map((field) => (
                  <div key={field.id}>
                    <label className="block text-xs font-medium text-[#8b8fa8] mb-1.5">
                      {field.label}
                      {field.required && <span className="text-red-400 ml-1">*</span>}
                      {field.description && (
                        <span className="text-[#555870] font-normal ml-1">— {field.description}</span>
                      )}
                    </label>
                    {field.type === 'text' && (
                      <input disabled placeholder="Text input" className="w-full bg-[#0a0b0f] border border-[#1a1d24] rounded-lg px-3 py-2 text-xs text-[#555870] cursor-not-allowed" />
                    )}
                    {field.type === 'textarea' && (
                      <textarea disabled rows={2} placeholder="Textarea" className="w-full bg-[#0a0b0f] border border-[#1a1d24] rounded-lg px-3 py-2 text-xs text-[#555870] cursor-not-allowed resize-none" />
                    )}
                    {field.type === 'rating' && (
                      <div className="flex gap-1.5">
                        {[1,2,3,4,5].map((v) => (
                          <div key={v} className="w-10 h-9 rounded-lg bg-[#0a0b0f] border border-[#1a1d24] flex items-center justify-center text-xs text-[#555870]">{v}</div>
                        ))}
                      </div>
                    )}
                    {field.type === 'boolean' && (
                      <div className="flex gap-2">
                        {['Yes', 'No'].map((opt) => (
                          <div key={opt} className="px-4 py-2 rounded-lg bg-[#0a0b0f] border border-[#1a1d24] text-xs text-[#555870]">{opt}</div>
                        ))}
                      </div>
                    )}
                    {field.type === 'select' && (
                      <select disabled className="bg-[#0a0b0f] border border-[#1a1d24] rounded-lg px-3 py-2 text-xs text-[#555870] cursor-not-allowed">
                        {(field.options ?? ['Option 1', 'Option 2']).map((o) => <option key={o}>{o}</option>)}
                      </select>
                    )}
                    {field.type === 'number' && (
                      <input type="number" disabled placeholder="0" className="w-24 bg-[#0a0b0f] border border-[#1a1d24] rounded-lg px-3 py-2 text-xs text-[#555870] cursor-not-allowed" />
                    )}
                    {field.type === 'url' && (
                      <input disabled placeholder="https://..." className="w-full bg-[#0a0b0f] border border-[#1a1d24] rounded-lg px-3 py-2 text-xs text-[#555870] cursor-not-allowed" />
                    )}
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
