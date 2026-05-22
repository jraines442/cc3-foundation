# CC3 - City in a Box

A comprehensive, open-source platform for small to mid-sized cities to standardize and deploy essential infrastructure, applications, and services.

## 🎯 Vision

CC3 enables cities to:
- Standardize operations and reduce silos
- Provide seamless citizen engagement
- Reduce deployment complexity and costs
- Build on a proven, community-driven foundation
- Scale incrementally with modular architecture

## 📋 Core Features (MVP)

### 1. **Directory & User Management**
- Centralized user directory (staff, departments, citizens)
- Role-based access control (RBAC)
- Authentication & SSO-ready
- Department management
- User profiles with permissions

### 2. **Admin Dashboard**
- System overview and analytics
- User and department management
- Application management
- System health monitoring
- Configuration controls

### 3. **Citizen Portal**
- Public-facing web interface
- Profile management
- Service request submission
- Ticket tracking
- Document uploads
- Notification preferences

### 4. **Ticket & Service Management**
- Issue/request submission
- Status tracking
- Prioritization
- Assignment to departments
- Comments and attachments
- SLA management

### 5. **API-First Design**
- RESTful API with full documentation
- Webhook support for integrations
- Rate limiting and security
- API key management

## 🏗️ Architecture

```
CC3 Platform
├── Backend API (Node.js/Express/TypeScript)
├── Admin Portal (React)
├── Citizen Portal (React)
├── Database (PostgreSQL)
├── Message Queue (Redis)
├── File Storage (S3-compatible)
└── Docker & Kubernetes ready
```

## 🚀 Quick Start

### Requirements
- Docker & Docker Compose
- Node.js 18+
- PostgreSQL 14+
- Redis 7+

### Development Setup

```bash
# Clone repository
git clone https://github.com/yourusername/cc3.git
cd cc3

# Start with Docker
docker-compose up -d

# Backend setup
cd packages/api
npm install
npm run dev

# Frontend setup (new terminal)
cd packages/portal
npm install
npm start

# Access
- API: http://localhost:3000
- Admin: http://localhost:3001
- Portal: http://localhost:3002
```

## 📁 Project Structure

```
cc3/
├── packages/
│   ├── api/              # Backend API
│   ├── admin-portal/     # Admin dashboard
│   ├── citizen-portal/   # Citizen-facing portal
│   ├── shared/           # Shared types/utils
│   └── docs/             # Documentation
├── docker-compose.yml
├── docker/               # Docker configs
└── README.md
```

## 🔐 Security

- JWT-based authentication
- Encrypted passwords (bcrypt)
- Rate limiting
- CORS protection
- SQL injection prevention (parameterized queries)
- HTTPS enforced in production
- Regular security audits

## 📚 Documentation

See `packages/docs/` for:
- Architecture decisions
- API documentation
- Database schema
- Deployment guide
- Contributing guide

## 🤝 Contributing

We welcome contributions! See CONTRIBUTING.md for guidelines.

## 📄 License

MIT License - See LICENSE file

## 🗺️ Roadmap

- [x] Phase 1: Core MVP
- [ ] Phase 2: Domain modules (Finance, Permits, Events)
- [ ] Phase 3: Community & Analytics
- [ ] Phase 4: Advanced integrations & AI features

## 📧 Contact & Community

- Issue tracker: GitHub Issues
- Discussions: GitHub Discussions
- Email: info@cc3-city.dev
- Website: cc3-city.dev

---

**Built for cities, by the community** 🏛️
