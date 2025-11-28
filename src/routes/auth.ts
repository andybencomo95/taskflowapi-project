import { Router } from 'express'
import { body, validationResult } from 'express-validator'
import * as jwt from 'jsonwebtoken'
import { User, comparePassword } from '../models/User'

interface LoginBody { email: string; password: string }
interface RegisterBody { email: string; password: string }
interface RefreshBody { refreshToken: string }

const router = Router()
const jwtSecret = process.env.JWT_SECRET || 'change-me'

router.post(
  '/register',
  body('email').isEmail(),
  body('password').isLength({ min: 6 }),
  async (req, res) => {
    const errors = validationResult(req)
    if (!errors.isEmpty()) return res.status(400).json({ errors: errors.array() })
    const { email, password } = req.body as RegisterBody
    const existing = await User.findOne({ where: { email } })
    if (existing) return res.status(409).json({ message: 'Email exists' })
    const user = await User.create({ email, password })
    res.json({ id: user.id, email: user.email })
  }
)

router.post(
  '/login',
  body('email').isEmail(),
  body('password').isLength({ min: 6 }),
  async (req, res) => {
    const errors = validationResult(req)
    if (!errors.isEmpty()) return res.status(400).json({ errors: errors.array() })
    const { email, password } = req.body as LoginBody
    const user = await User.findOne({ where: { email } })
    if (!user) return res.status(401).json({ message: 'Invalid credentials' })
    const ok = await comparePassword(password, user.password)
    if (!ok) return res.status(401).json({ message: 'Invalid credentials' })
    const payload = { sub: user.id, email: user.email }
    const accessToken = jwt.sign(payload, jwtSecret, { expiresIn: '1h' })
    const refreshToken = jwt.sign(payload, jwtSecret, { expiresIn: '7d' })
    res.json({ accessToken, refreshToken })
  }
)

router.post('/refresh', body('refreshToken').isString(), async (req, res) => {
  const errors = validationResult(req)
  if (!errors.isEmpty()) return res.status(400).json({ errors: errors.array() })
  const { refreshToken } = req.body as RefreshBody
  try {
    const decoded = jwt.verify(refreshToken, jwtSecret) as any
    const payload = { sub: decoded.sub, email: decoded.email }
    const accessToken = jwt.sign(payload, jwtSecret, { expiresIn: '1h' })
    res.json({ accessToken })
  } catch {
    res.status(401).json({ message: 'Invalid token' })
  }
})

export default router
