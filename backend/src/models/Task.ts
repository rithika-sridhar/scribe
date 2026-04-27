import mongoose, { Schema, Document } from 'mongoose'

export interface ITask extends Document {
  projectId: mongoose.Types.ObjectId
  type: 'swe' | 'rlhf' | 'multilingual' | 'media'
  queue: 'L0' | 'L1'
  status: 'pending' | 'in_progress' | 'completed' | 'review' | 'approved' | 'rejected'
  data: Record<string, unknown>
  assignedTo?: mongoose.Types.ObjectId
  createdAt: Date
}

const taskSchema = new Schema<ITask>(
  {
    projectId: { type: Schema.Types.ObjectId, ref: 'Project', required: true, index: true },
    type: { type: String, enum: ['swe', 'rlhf', 'multilingual', 'media'], required: true },
    queue: { type: String, enum: ['L0', 'L1'], default: 'L0' },
    status: {
      type: String,
      enum: ['pending', 'in_progress', 'completed', 'review', 'approved', 'rejected'],
      default: 'pending',
    },
    data: { type: Schema.Types.Mixed, required: true },
    assignedTo: { type: Schema.Types.ObjectId, ref: 'User' },
  },
  { timestamps: true }
)

export default mongoose.model<ITask>('Task', taskSchema)
