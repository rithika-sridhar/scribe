import { Response } from 'express'
import Project from '../models/Project'
import User from '../models/User'
import { AuthRequest } from '../middleware/auth'

export const listProjects = async (req: AuthRequest, res: Response) => {
  const filter = req.user!.role === 'admin' ? {} : { users: req.user!.id }
  const projects = await Project.find(filter).populate('users', 'name email')
  res.json(projects)
}

export const getProject = async (req: AuthRequest, res: Response) => {
  const project = await Project.findById(req.params.id).populate('users', 'name email')
  if (!project) { res.status(404).json({ message: 'Project not found' }); return }
  res.json(project)
}

export const createProject = async (req: AuthRequest, res: Response) => {
  const project = await Project.create({ ...req.body, createdBy: req.user!.id })
  res.status(201).json(project)
}

export const updateProject = async (req: AuthRequest, res: Response) => {
  const project = await Project.findByIdAndUpdate(req.params.id, req.body, { new: true })
  if (!project) { res.status(404).json({ message: 'Project not found' }); return }
  res.json(project)
}

export const deleteProject = async (req: AuthRequest, res: Response) => {
  await Project.findByIdAndDelete(req.params.id)
  res.json({ message: 'Project deleted' })
}

export const assignUser = async (req: AuthRequest, res: Response) => {
  const { email } = req.body
  const user = await User.findOne({ email })
  if (!user) { res.status(404).json({ message: 'User not found' }); return }
  const project = await Project.findByIdAndUpdate(
    req.params.id,
    { $addToSet: { users: user._id } },
    { new: true }
  )
  res.json(project)
}
