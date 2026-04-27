import { Response } from 'express'
import Task from '../models/Task'
import Annotation from '../models/Annotation'
import { AuthRequest } from '../middleware/auth'

export const listTasks = async (req: AuthRequest, res: Response) => {
  const { projectId, queue } = req.query
  const filter: Record<string, unknown> = {}
  if (projectId) filter.projectId = projectId
  if (queue) filter.queue = queue
  if (req.user!.role !== 'admin') filter.assignedTo = req.user!.id
  const tasks = await Task.find(filter).sort({ createdAt: -1 }).limit(50)
  res.json(tasks)
}

export const getTask = async (req: AuthRequest, res: Response) => {
  const task = await Task.findById(req.params.id)
  if (!task) { res.status(404).json({ message: 'Task not found' }); return }
  res.json(task)
}

export const getNextTask = async (req: AuthRequest, res: Response) => {
  const { projectId, queue = 'L0' } = req.query
  const task = await Task.findOne({
    projectId,
    queue,
    status: 'pending',
    $or: [{ assignedTo: null }, { assignedTo: req.user!.id }],
  })
  if (!task) { res.status(404).json({ message: 'No tasks in queue' }); return }
  res.json(task)
}

export const createTask = async (req: AuthRequest, res: Response) => {
  const task = await Task.create(req.body)
  res.status(201).json(task)
}

export const submitAnnotation = async (req: AuthRequest, res: Response) => {
  const { taskId } = req.params
  const { responses, rubricScores, notes, timeSpentSeconds } = req.body

  const annotation = await Annotation.create({
    taskId,
    userId: req.user!.id,
    responses,
    rubricScores,
    notes,
    timeSpentSeconds,
  })

  const task = await Task.findByIdAndUpdate(
    taskId,
    { status: 'review', queue: 'L1' },
    { new: true }
  )

  res.status(201).json({ annotation, task })
}

export const submitReview = async (req: AuthRequest, res: Response) => {
  const { taskId } = req.params
  const { decision, score, feedback } = req.body

  const newStatus = decision === 'approved' ? 'approved' : 'rejected'
  const task = await Task.findByIdAndUpdate(taskId, { status: newStatus }, { new: true })
  res.json({ task, review: { taskId, decision, score, feedback, reviewerId: req.user!.id } })
}
