import * as express from 'express'
import cors = require('cors')
import helmet = require('helmet')
import morgan = require('morgan')
import rateLimit = require('express-rate-limit')
import swaggerUi = require('swagger-ui-express')
import swaggerJSDoc = require('swagger-jsdoc')
import { sequelize } from './models/User'
import authRouter from './routes/auth'
import tasksRouter from './routes/tasks'
import { Server } from 'socket.io'

export const createApp = (io?: Server) => {
  const app = express()
  app.use(express.json())
  app.use(cors())
  app.use(helmet())
  app.use(morgan('dev'))

  const limiter = rateLimit({ windowMs: 15 * 60 * 1000, max: 100 })
  app.use(limiter)

  if (io) app.set('io', io)
  app.set('sequelize', sequelize)

  const swaggerSpec = swaggerJSDoc({
    definition: {
      openapi: '3.0.0',
      info: { title: 'TaskFlow API', version: '1.0.0' },
      components: {
        securitySchemes: {
          bearerAuth: { type: 'http', scheme: 'bearer', bearerFormat: 'JWT' }
        },
        schemas: {
          User: { type: 'object', properties: { id: { type: 'integer' }, email: { type: 'string' } } },
          Task: {
            type: 'object',
            properties: {
              id: { type: 'integer' },
              title: { type: 'string' },
              description: { type: 'string' },
              dueDate: { type: 'string', format: 'date-time' },
              status: { type: 'string', enum: ['todo', 'in-progress', 'done'] },
              assigneeId: { type: 'integer' }
            }
          }
        }
      },
      security: [{ bearerAuth: [] }],
      paths: {
        '/auth/register': { post: { tags: ['auth'], responses: { '200': { description: 'Registered' } } } },
        '/auth/login': { post: { tags: ['auth'], responses: { '200': { description: 'Tokens' } } } },
        '/auth/refresh': { post: { tags: ['auth'], responses: { '200': { description: 'New access token' } } } },
        '/tasks': { get: { tags: ['tasks'], responses: { '200': { description: 'List tasks' } } }, post: { tags: ['tasks'], responses: { '200': { description: 'Create task' } } } },
        '/tasks/{id}': {
          get: { tags: ['tasks'], responses: { '200': { description: 'Get' }, '404': { description: 'Not found' } } },
          put: { tags: ['tasks'], responses: { '200': { description: 'Update' } } },
          delete: { tags: ['tasks'], responses: { '204': { description: 'Deleted' } } }
        }
      }
    },
    apis: []
  })

  app.use('/docs', swaggerUi.serve, swaggerUi.setup(swaggerSpec))
  app.use('/auth', authRouter)
  app.use('/tasks', tasksRouter)
  app.get('/health', (_req, res) => res.json({ status: 'ok' }))
  return app
}
