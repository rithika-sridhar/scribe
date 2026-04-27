import mongoose, { Schema, Document } from 'mongoose'

export interface IAnnotation extends Document {
  taskId: mongoose.Types.ObjectId
  userId: mongoose.Types.ObjectId
  responses: Record<string, unknown>
  rubricScores: Record<string, number>
  notes: string
  timeSpentSeconds: number
  submittedAt: Date
}

const annotationSchema = new Schema<IAnnotation>(
  {
    taskId: { type: Schema.Types.ObjectId, ref: 'Task', required: true, index: true },
    userId: { type: Schema.Types.ObjectId, ref: 'User', required: true },
    responses: { type: Schema.Types.Mixed, default: {} },
    rubricScores: { type: Schema.Types.Mixed, default: {} },
    notes: { type: String, default: '' },
    timeSpentSeconds: { type: Number, default: 0 },
    submittedAt: { type: Date, default: Date.now },
  },
  { timestamps: true }
)

export default mongoose.model<IAnnotation>('Annotation', annotationSchema)
