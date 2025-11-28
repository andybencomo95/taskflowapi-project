import { Router } from 'express'
import { body, param, validationResult } from 'express-validator'
import * as jwt from 'jsonwebtoken'
import { Task, TaskStatus } from '../models/Task'
import { Server } from 'socket.io'

interface JwtPayload { sub: number; email: string }
const jwtSecret = process.env.JWT_SECRET || 'change-me'

const authenticateJWT = (req: any, res: any, next: any) => {
  const header = req.headers.authorization || ''
  const token = header.startsWith('Bearer ') ? header.slice(7) : null
  if (!token) return res.status(401).json({ message: 'Unauthorized' })
  try {
    const decoded = jwt.verify(token, jwtSecret) as JwtPayload
    req.user = { id: decoded.sub, email: decoded.email }
    next()
  } catch {
    res.status(401).json({ message: 'Unauthorized' })
  }
}

const router = Router()

router.get('/', authenticateJWT, async (_req, res) => {
  const tasks = await Task.findAll()
  res.json(tasks)
})

router.post(
  '/',
  authenticateJWT,
  body('title').isString(),
  body('description').optional().isString(),
  body('dueDate').optional().isISO8601(),
  body('status').optional().isIn(['todo', 'in-progress', 'done']),
  body('assigneeId').optional().isInt(),
  async (req: any, res) => {
    const errors = validationResult(req)
    if (!errors.isEmpty()) return res.status(400).json({ errors: errors.array() })
    const { title, description, dueDate, status, assigneeId } = req.body as {
      title: string
      description?: string
      dueDate?: string
      status?: TaskStatus
      assigneeId?: number
    }
    const task = await Task.create({ title, description, dueDate, status, assigneeId })
    const io = req.app.get('io') as Server | undefined
    if (io && task.assigneeId) io.to(`user:${task.assigneeId}`).emit('task:assigned', { taskId: task.id })
    res.json(task)
  }
)

router.get('/:id', authenticateJWT, param('id').isInt(), async (req, res) => {
  const id = Number(req.params.id)
  const task = await Task.findByPk(id)
  if (!task) return res.status(404).json({ message: 'Not found' })
  res.json(task)
})

router.put(
  '/:id',
  authenticateJWT,
  param('id').isInt(),
  body('title').optional().isString(),
  body('description').optional().isString(),
  body('dueDate').optional().isISO8601(),
  body('status').optional().isIn(['todo', 'in-progress', 'done']),
  body('assigneeId').optional().isInt(),
  async (req: any, res) => {
    const errors = validationResult(req)
    if (!errors.isEmpty()) return res.status(400).json({ errors: errors.array() })
    const id = Number(req.params.id)
    const task = await Task.findByPk(id)
    if (!task) return res.status(404).json({ message: 'Not found' })
    const prevStatus = task.status
    const prevAssignee = task.assigneeId
    await task.update(req.body)
    const io = req.app.get('io') as Server | undefined
    if (io) {
      if (prevStatus !== task.status && task.assigneeId) {
        io.to(`user:${task.assigneeId}`).emit('task:update', { taskId: task.id, status: task.status })
      }
      if (prevAssignee !== task.assigneeId) {
        if (task.assigneeId) io.to(`user:${task.assigneeId}`).emit('task:assigned', { taskId: task.id })
      }
    }
    res.json(task)
  }
)

router.delete('/:id', authenticateJWT, param('id').isInt(), async (req, res) => {
  const id = Number(req.params.id)
  const task = await Task.findByPk(id)
  if (!task) return res.status(404).json({ message: 'Not found' })
  await task.destroy()
  res.status(204).send()
})

export default router
