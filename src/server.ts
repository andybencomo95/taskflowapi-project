import * as http from 'http'
import * as jwt from 'jsonwebtoken'
import { Server } from 'socket.io'
import { createApp } from './app'
import { sequelize } from './models/User'

const jwtSecret = process.env.JWT_SECRET || 'change-me'

export const createServer = () => {
  const app = createApp()
  const server = http.createServer(app)
  const io = new Server(server, { cors: { origin: '*' } })
  app.set('io', io)
  io.on('connection', (socket) => {
    const token = (socket.handshake.auth as any)?.token as string | undefined
    if (token) {
      try {
        const decoded = jwt.verify(token, jwtSecret) as any
        const userRoom = `user:${decoded.sub}`
        socket.join(userRoom)
      } catch {}
    }
  })
  return { app, server, io }
}

const start = async () => {
  await sequelize.sync()
  const { server } = createServer()
  const port = process.env.PORT ? Number(process.env.PORT) : 3000
  server.on('error', (err: any) => {
    if ((err as any).code === 'EADDRINUSE') {
      server.listen(0)
    }
  })
  server.listen(port)
}

if (require.main === module) {
  start()
}
