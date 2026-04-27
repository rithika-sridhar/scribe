import mongoose, { Schema, Document } from 'mongoose'

export interface IProject extends Document {
  name: string
  description: string
  type: 'swe' | 'rlhf' | 'multilingual' | 'media'
  users: mongoose.Types.ObjectId[]
  workflows: {
    requiresReview: boolean
    rubricId?: mongoose.Types.ObjectId
    customFields?: unknown[]
  }
  createdBy: mongoose.Types.ObjectId
  createdAt: Date
}

const projectSchema = new Schema<IProject>(
  {
    name: { type: String, required: true, trim: true },
    description: { type: String, default: '' },
    type: { type: String, enum: ['swe', 'rlhf', 'multilingual', 'media'], required: true },
    users: [{ type: Schema.Types.ObjectId, ref: 'User' }],
    workflows: {
      requiresReview: { type: Boolean, default: true },
      rubricId: { type: Schema.Types.ObjectId, ref: 'RubricTemplate' },
      customFields: { type: Schema.Types.Mixed, default: [] },
    },
    createdBy: { type: Schema.Types.ObjectId, ref: 'User', required: true },
  },
  { timestamps: true }
)

export default mongoose.model<IProject>('Project', projectSchema)
