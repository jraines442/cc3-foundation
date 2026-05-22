# Getting Started with CC3

Welcome to the CC3 (City in a Box) project! This guide will help you set up your development environment and start contributing.

## Prerequisites

- **Docker & Docker Compose** (Recommended for easy setup)
  - [Install Docker](https://docs.docker.com/get-docker/)
  - [Install Docker Compose](https://docs.docker.com/compose/install/)

- **Node.js 18+** (If not using Docker)
  - [Download Node.js](https://nodejs.org/)

- **PostgreSQL 14+** (If not using Docker)
- **Redis 7+** (If not using Docker)

## Quick Start with Docker (Recommended)

### 1. Clone the repository

```bash
git clone https://github.com/yourusername/cc3.git
cd cc3
```

### 2. Start all services

```bash
docker-compose up -d
```

This will start:
- PostgreSQL database
- Redis cache
- Backend API (http://localhost:3000)
- Admin Portal (http://localhost:3001)
- Citizen Portal (http://localhost:3002)

### 3. Check the logs

```bash
# View all logs
docker-compose logs -f

# View specific service logs
docker-compose logs -f api
docker-compose logs -f postgres
```

### 4. Stop services

```bash
docker-compose down

# Stop and remove volumes (WARNING: This deletes data!)
docker-compose down -v
```

## Development Setup (Manual)

### Backend API Setup

```bash
# Navigate to API directory
cd packages/api

# Install dependencies
npm install

# Create .env file
cat > .env << EOF
NODE_ENV=development
PORT=3000
DB_HOST=localhost
DB_PORT=5432
DB_NAME=cc3_db
DB_USER=cc3_user
DB_PASSWORD=cc3_dev_password
REDIS_URL=redis://localhost:6379
JWT_SECRET=your-secret-key-change-in-production
LOG_LEVEL=debug
EOF

# Run database migrations
npm run migrate

# Seed sample data
npm run seed

# Start development server
npm run dev
```

The API will be available at `http://localhost:3000`

### Frontend Setup

```bash
# Citizen Portal
cd packages/citizen-portal
npm install
npm start
# Available at http://localhost:3002

# Admin Portal (new terminal)
cd packages/admin-portal
npm install
npm start
# Available at http://localhost:3001
```

## API Documentation

### Authentication

All API endpoints (except `/auth/register` and `/auth/login`) require a JWT token.

**Login Example:**
```bash
curl -X POST http://localhost:3000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "admin@city.gov",
    "password": "password123"
  }'
```

**Using Token:**
```bash
curl -H "Authorization: Bearer YOUR_TOKEN" \
  http://localhost:3000/api/users
```

### Core Endpoints

#### Authentication
- `POST /api/auth/register` - Register new user
- `POST /api/auth/login` - Login user
- `POST /api/auth/refresh` - Refresh access token
- `POST /api/auth/logout` - Logout
- `GET /api/auth/me` - Get current user

#### Users
- `GET /api/users` - List users (admin only)
- `GET /api/users/:id` - Get user details
- `PATCH /api/users/:id` - Update user profile

#### Departments
- `GET /api/departments` - List all departments
- `GET /api/departments/:id` - Get department details
- `POST /api/departments` - Create department (admin only)
- `PATCH /api/departments/:id` - Update department (admin only)

#### Tickets
- `GET /api/tickets` - List tickets (filtered by user role)
- `GET /api/tickets/:id` - Get ticket details
- `POST /api/tickets` - Create new ticket
- `PATCH /api/tickets/:id/status` - Update ticket status (staff only)
- `POST /api/tickets/:id/comments` - Add comment to ticket
- `GET /api/tickets/:id/comments` - Get ticket comments

## Database Schema

### Core Tables
- **users** - User accounts with roles
- **departments** - City departments
- **tickets** - Service requests/issues
- **ticket_comments** - Comments on tickets
- **sessions** - Active user sessions
- **audit_logs** - System audit trail

See `docker/postgres-init.sql` for full schema.

## Project Structure

```
cc3/
├── packages/
│   ├── api/                    # Backend API
│   │   ├── src/
│   │   │   ├── config.ts       # Configuration
│   │   │   ├── index.ts        # Entry point
│   │   │   ├── middleware/     # Express middleware
│   │   │   ├── routes/         # API routes
│   │   │   ├── services/       # Business logic
│   │   │   ├── database/       # DB setup
│   │   │   └── utils/          # Utilities
│   │   ├── package.json
│   │   └── Dockerfile
│   │
│   ├── citizen-portal/         # Citizen React app
│   │   ├── src/
│   │   │   ├── components/
│   │   │   ├── pages/
│   │   │   ├── store/          # Zustand state
│   │   │   ├── services/       # API calls
│   │   │   └── App.tsx
│   │   └── package.json
│   │
│   └── admin-portal/           # Admin React app
│       └── (similar structure)
│
├── docker/
│   ├── postgres-init.sql       # Database initialization
│   └── Dockerfile.*            # Service Dockerfiles
│
├── docker-compose.yml          # Full stack config
└── README.md                   # Project documentation
```

## Environment Variables

### Backend API (.env)

```env
NODE_ENV=development
PORT=3000
DATABASE_URL=postgresql://user:password@host:5432/dbname
REDIS_URL=redis://localhost:6379
JWT_SECRET=your-secret-key-here
JWT_EXPIRES_IN=24h
LOG_LEVEL=debug
CORS_ORIGINS=http://localhost:3001,http://localhost:3002
```

### Frontend (.env.local)

```env
REACT_APP_API_URL=http://localhost:3000
REACT_APP_ENV=development
```

## Common Tasks

### View database

```bash
docker-compose exec postgres psql -U cc3_user -d cc3_db
```

### View Redis

```bash
docker-compose exec redis redis-cli
```

### Reset everything

```bash
# Stop and remove containers, networks, and volumes
docker-compose down -v

# Restart
docker-compose up -d
```

### Run tests

```bash
cd packages/api
npm test

cd packages/citizen-portal
npm test
```

### Lint code

```bash
cd packages/api
npm run lint
```

## Troubleshooting

### Port already in use

```bash
# Find process using port (example: 3000)
lsof -i :3000

# Kill process
kill -9 <PID>
```

### Database connection refused

```bash
# Check if PostgreSQL is running
docker-compose ps

# View logs
docker-compose logs postgres

# Restart
docker-compose restart postgres
```

### API not responding

```bash
# Check API logs
docker-compose logs api

# Restart API
docker-compose restart api
```

## Next Steps

1. Review the [Architecture Decision Records](./docs/adr/)
2. Read through [CONTRIBUTING.md](./CONTRIBUTING.md)
3. Check out [open issues](https://github.com/yourusername/cc3/issues)
4. Join our [community discussions](https://github.com/yourusername/cc3/discussions)

## Getting Help

- **Issues**: Use [GitHub Issues](https://github.com/yourusername/cc3/issues) for bug reports
- **Discussions**: Use [GitHub Discussions](https://github.com/yourusername/cc3/discussions) for questions
- **Documentation**: Check [docs/](./docs/) for detailed guides
- **Community**: Connect with other contributors

Happy coding! 🚀
