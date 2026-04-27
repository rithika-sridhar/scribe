import { Router } from 'express'
import {
  listProjects,
  getProject,
  createProject,
  updateProject,
  deleteProject,
  assignUser,
} from '../controllers/projectController'
import { protect, requireAdmin } from '../middleware/auth'

const router = Router()

router.use(protect)
router.get('/', listProjects)
router.get('/:id', getProject)
router.post('/', requireAdmin, createProject)
router.put('/:id', requireAdmin, updateProject)
router.delete('/:id', requireAdmin, deleteProject)
router.post('/:id/assign', requireAdmin, assignUser)

export default router
