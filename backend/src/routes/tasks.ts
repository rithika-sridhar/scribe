import { Router } from 'express'
import {
  listTasks,
  getTask,
  getNextTask,
  createTask,
  submitAnnotation,
  submitReview,
} from '../controllers/taskController'
import { protect, requireAdmin } from '../middleware/auth'

const router = Router()

router.use(protect)
router.get('/', listTasks)
router.get('/next', getNextTask)
router.get('/:id', getTask)
router.post('/', requireAdmin, createTask)
router.post('/:taskId/submit', submitAnnotation)
router.post('/:taskId/review', submitReview)

export default router
