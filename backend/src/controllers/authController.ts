import { Request, Response } from 'express'
import jwt from 'jsonwebtoken'
import User from '../models/User'
import { AuthRequest } from '../middleware/auth'

const signToken = (id: string, role: string) =>
  jwt.sign({ id, role }, process.env.JWT_SECRET!, {
    expiresIn: process.env.JWT_EXPIRES_IN ?? '7d',
  })

export const signup = async (req: Request, res: Response) => {
  try {
    const { name, email, password } = req.body
    const exists = await User.findOne({ email })
    if (exists) {
      res.status(400).json({ message: 'Email already registered' })
      return
    }
    const user = await User.create({ name, email, password })
    const token = signToken(user.id as string, user.role)
    res.status(201).json({
      token,
      user: { id: user.id, name: user.name, email: user.email, role: user.role },
    })
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err })
  }
}

export const login = async (req: Request, res: Response) => {
  try {
    const { email, password } = req.body
    const user = await User.findOne({ email }).select('+password')
    if (!user || !(await user.comparePassword(password))) {
      res.status(401).json({ message: 'Invalid credentials' })
      return
    }
    const token = signToken(user.id as string, user.role)
    res.json({
      token,
      user: { id: user.id, name: user.name, email: user.email, role: user.role },
    })
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err })
  }
}

export const me = async (req: AuthRequest, res: Response) => {
  try {
    const user = await User.findById(req.user!.id)
    if (!user) { res.status(404).json({ message: 'User not found' }); return }
    res.json({ id: user.id, name: user.name, email: user.email, role: user.role })
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err })
  }
}
