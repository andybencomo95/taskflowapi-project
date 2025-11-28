# TaskFlow API

Production-ready collaborative task management API with real-time notifications, JWT auth, Swagger docs, and Dockerized runtime.

## Architecture

```mermaid
flowchart LR
    Client[Client] -->|HTTP| Gateway[API Gateway (Express)]
    Gateway <-->|ORM| DB[(SQLite)]
    Gateway <-->|WebSocket| WS[Socket.IO]
    subgraph Auth[Auth Flow]
      Login[Login/Register] --> JWT[JWT Issue]
      JWT --> Access[Access Token 1h]
      JWT --> Refresh[Refresh Token 7d]
      Access -->|Bearer| Gateway
      Refresh -->|/auth/refresh| Gateway
    end
```

### Swagger UI

## Testing Metrics

| Metric          | Target |
|-----------------|--------|
| Unit Test Cov   | 80%+   |
| Route Tests     | 100%   |
| Real-time Tests | 70%+   |

## Features

- User registration and login with email/password
- JWT-based protected routes, refresh tokens
- CRUD tasks with `id`, `title`, `description`, `dueDate`, `status`, `assignee`
- Socket.IO notifications on assignment and status changes
- Input validation via `express-validator`
- Rate limiting via `express-rate-limit`
- Swagger UI at `/docs`

## Setup

- Prerequisites: Docker

### Environment

- `JWT_SECRET`: secret used to sign tokens

### Docker Commands

- Build: `docker build -t taskflow-api .`
- Run: `JWT_SECRET=your-secret docker run -p 3000:3000 -e JWT_SECRET=your-secret taskflow-api`
- Compose: `JWT_SECRET=your-secret docker-compose up --build`

### Local Scripts

- Start: `npm start`
- Dev: `npm run dev`
- Tests: `npm test`

## Swagger Endpoints

- `POST /auth/register`
- `POST /auth/login`
- `POST /auth/refresh`
- `GET /tasks`
- `POST /tasks`
- `GET /tasks/{id}`
- `PUT /tasks/{id}`
- `DELETE /tasks/{id}`

## Key Features with Code Examples (English)

### Register and Login (JWT)

```bash
curl -s -X POST http://localhost:3000/auth/register \
  -H 'Content-Type: application/json' \
  -d '{"email":"user@example.com","password":"secret12"}'

curl -s -X POST http://localhost:3000/auth/login \
  -H 'Content-Type: application/json' \
  -d '{"email":"user@example.com","password":"secret12"}'
# => { "accessToken": "...", "refreshToken": "..." }
```

### Protected Task CRUD

```bash
ACCESS=your_jwt_here

curl -s -X POST http://localhost:3000/tasks \
  -H "Authorization: Bearer $ACCESS" \
  -H 'Content-Type: application/json' \
  -d '{"title":"Plan sprint","description":"Week 48","assigneeId":1}'

curl -s -X PUT http://localhost:3000/tasks/1 \
  -H "Authorization: Bearer $ACCESS" \
  -H 'Content-Type: application/json' \
  -d '{"status":"in-progress"}'
```

### Real-time Notifications (Socket.IO)

```js
const io = require('socket.io-client')
const accessToken = 'your_jwt_here'
const client = io('http://localhost:3000', { auth: { token: accessToken } })
client.on('connect', () => console.log('connected'))
client.on('task:assigned', (p) => console.log('assigned', p))
client.on('task:update', (p) => console.log('update', p))
```

### Input Validation and Rate Limiting

- Validation errors return `400` with details when inputs are invalid (`express-validator`).
- Rate limit defaults to 100 requests per 15 minutes (`express-rate-limit`).

## Características Clave con Ejemplos de Código (Español)

### Registro e Inicio de Sesión (JWT)

```bash
curl -s -X POST http://localhost:3000/auth/register \
  -H 'Content-Type: application/json' \
  -d '{"email":"usuario@ejemplo.com","password":"secret12"}'

curl -s -X POST http://localhost:3000/auth/login \
  -H 'Content-Type: application/json' \
  -d '{"email":"usuario@ejemplo.com","password":"secret12"}'
# => { "accessToken": "...", "refreshToken": "..." }
```

### Rutas Protegidas para Tareas (CRUD)

```bash
ACCESS=tu_token_jwt

curl -s -X POST http://localhost:3000/tasks \
  -H "Authorization: Bearer $ACCESS" \
  -H 'Content-Type: application/json' \
  -d '{"title":"Planificar sprint","description":"Semana 48","assigneeId":1}'

curl -s -X PUT http://localhost:3000/tasks/1 \
  -H "Authorization: Bearer $ACCESS" \
  -H 'Content-Type: application/json' \
  -d '{"status":"in-progress"}'
```

### Notificaciones en Tiempo Real (Socket.IO)

```js
const io = require('socket.io-client')
const accessToken = 'tu_token_jwt'
const client = io('http://localhost:3000', { auth: { token: accessToken } })
client.on('connect', () => console.log('conectado'))
client.on('task:assigned', (p) => console.log('asignado', p))
client.on('task:update', (p) => console.log('actualización', p))
```

### Validación de Entradas y Limitación de Tasa

- Las entradas inválidas devuelven `400` con detalles (`express-validator`).
- Límite por defecto: 100 solicitudes cada 15 minutos (`express-rate-limit`).
