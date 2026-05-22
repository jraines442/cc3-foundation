# CC3 Architecture

## System Overview

```
┌─────────────────────────────────────────────────────────────────┐
│                      Users/Citizens                              │
└──────────────────┬──────────────────────────┬───────────────────┘
                   │                          │
         ┌─────────▼────────┐      ┌─────────▼────────┐
         │ Citizen Portal   │      │ Admin Portal     │
         │   (React SPA)    │      │  (React SPA)     │
         └────────┬─────────┘      └────────┬─────────┘
                  │                         │
                  └──────────────┬──────────┘
                                 │
                                 ▼
                    ┌────────────────────────┐
                    │   API Gateway Layer    │
                    │  (CORS, Rate Limiting) │
                    └──────────┬─────────────┘
                               │
                    ┌──────────▼──────────┐
                    │   REST API Server   │
                    │  (Node.js/Express)  │
                    └──────────┬──────────┘
                               │
            ┌──────────────────┼──────────────────┐
            │                  │                  │
        ┌───▼──────┐    ┌──────▼────────┐  ┌────▼────┐
        │PostgreSQL│    │ Redis Cache   │  │ Storage │
        │ Database │    │  & Sessions   │  │ (S3)    │
        └──────────┘    └───────────────┘  └─────────┘
```

## Technology Stack

### Backend
- **Runtime:** Node.js 18+ (JavaScript/TypeScript)
- **Framework:** Express.js for REST API
- **Language:** TypeScript for type safety
- **Database:** PostgreSQL for relational data
- **Cache:** Redis for caching and sessions
- **Authentication:** JWT (JSON Web Tokens)
- **Validation:** Zod for runtime type checking
- **Logging:** Winston for structured logging

### Frontend
- **Framework:** React 18 with TypeScript
- **Routing:** React Router v6
- **State Management:** Zustand for simple state
- **HTTP Client:** Axios
- **Styling:** CSS Modules (can extend to Tailwind)
- **UI Components:** Lucide React for icons

### Infrastructure
- **Containerization:** Docker & Docker Compose
- **Database:** PostgreSQL 15 Alpine
- **Cache:** Redis 7 Alpine
- **Orchestration:** Docker Compose (Kubernetes ready)

## Design Principles

### 1. **Separation of Concerns**
- Clear boundaries between layers (routes, services, database)
- Each module has a single responsibility
- Business logic in services, not in routes

### 2. **API-First Design**
- All features exposed via REST API
- Frontends are API consumers
- Enables future mobile apps, CLIs, integrations

### 3. **Security by Default**
- JWT authentication required
- Role-based access control (RBAC)
- SQL injection prevention via parameterized queries
- Helmet.js for HTTP headers
- CORS configured appropriately
- Password hashing with bcrypt

### 4. **Scalability**
- Stateless API design (scales horizontally)
- Redis for distributed caching
- Connection pooling for database
- Async/await patterns throughout
- Rate limiting to prevent abuse

### 5. **Observability**
- Structured logging with Winston
- Audit trail for sensitive operations
- Health check endpoints
- Request/response timing
- Error tracking

## Database Schema

### Core Tables

#### Users
- ID (UUID)
- Email & Username (unique)
- Password Hash (bcrypt)
- Name, Phone, Role
- Department Reference
- Active Status, Last Login
- Timestamps

#### Departments
- ID (UUID)
- Name, Description
- Contact Info (Email, Phone)
- Department Head Reference
- Active Status
- Metadata (JSON)

#### Tickets
- ID (UUID)
- Ticket Number (formatted: YYYY-NNNNN)
- Title, Description, Location
- Status (new, open, in_progress, waiting, closed, rejected)
- Priority (low, medium, high, critical)
- Category Reference
- Submitted By, Assigned To
- Attachments (JSON array of URLs)
- Timestamps

#### Supporting Tables
- **Sessions** - Active user sessions & tokens
- **Audit Logs** - System activity tracking
- **Ticket Comments** - Discussion threads
- **Ticket Categories** - Predefined issue types
- **Notifications** - User notifications
- **User Preferences** - Settings per user

### Key Design Decisions

1. **UUID for IDs** - Better for distributed systems and privacy
2. **JSONB for Metadata** - Flexibility without schema migration
3. **Status Enum** - Type safety, prevents invalid states
4. **Timestamps on Everything** - Auditing and troubleshooting
5. **Soft Deletes** - Preserve data history (future phase)

## API Architecture

### Request/Response Pattern

```
Client Request
    ↓
Rate Limiting
    ↓
CORS Validation
    ↓
JWT Verification (if needed)
    ↓
Route Handler
    ↓
Validation (Zod)
    ↓
Authorization Check
    ↓
Service Layer (Business Logic)
    ↓
Database Query
    ↓
Response Formatting
    ↓
Client Response
```

### Error Handling

Consistent error responses with:
- HTTP Status Code (200, 400, 401, 403, 404, 500)
- Error Message (human-readable)
- Error Code (machine-readable)
- Request Path
- Additional Details (in development)

Example:
```json
{
  "error": "Ticket not found",
  "code": "TICKET_NOT_FOUND",
  "path": "/api/tickets/uuid",
  "details": null
}
```

## Authentication & Authorization

### JWT Flow

```
1. User Registration/Login
   ├─ Create user or verify credentials
   ├─ Hash password (bcrypt)
   └─ Generate JWT tokens

2. User receives tokens
   ├─ Access Token (24 hours)
   ├─ Refresh Token (7 days)
   └─ Session stored in database

3. Subsequent requests
   ├─ Include JWT in Authorization header
   ├─ Verify signature and expiration
   └─ Extract user info from token claims

4. Token Refresh
   ├─ Use refresh token to get new access token
   ├─ No re-authentication needed
   └─ Refresh token can be revoked
```

### Role-Based Access Control (RBAC)

Roles:
- **super_admin** - Full system access
- **admin** - City administration, user management
- **department_head** - Department management and staffing
- **staff** - Department staff, ticket handling
- **citizen** - Submit tickets, view own tickets

Authorization applied at route level via middleware.

## Deployment Strategy

### Development
```bash
docker-compose up -d
# All services run locally
```

### Production (Docker)
```bash
docker build -t cc3-api:latest .
docker run -e DATABASE_URL=... cc3-api:latest
```

### Kubernetes (Future)
- Helm charts for deployment
- Auto-scaling policies
- Health checks and probes
- ConfigMaps for configuration
- Secrets for sensitive data

## Monitoring & Observability

### Logging
- Structured logs in JSON format
- Log levels: error, warn, info, http, debug
- Files: error.log, all.log
- Request/response logging

### Health Checks
- `/health/live` - Is service alive?
- `/health/ready` - Is service ready to serve?

### Metrics (Future Phase)
- Prometheus metrics
- Request duration
- Error rates
- Database query times

## Security Considerations

### Authentication & Authorization
✅ JWT-based stateless auth
✅ Bcrypt password hashing
✅ Role-based access control
✅ Session tracking

### Data Protection
✅ Parameterized SQL queries
✅ Input validation with Zod
✅ Rate limiting (100 req/15min)
✅ CORS configuration
✅ Helmet.js security headers

### Audit Trail
✅ Audit logs for sensitive operations
✅ User action tracking
✅ IP address logging
✅ Timestamp on all records

### Secrets Management
- Environment variables
- Separate .env per environment
- Never commit secrets to Git
- Rotate secrets in production

## Extensibility

### Adding New Modules

1. **Create Route Handler**
   ```
   src/routes/newmodule.ts
   ```

2. **Create Service**
   ```
   src/services/newmoduleService.ts
   ```

3. **Define Database Operations**
   ```
   Database queries in service layer
   ```

4. **Register Route**
   ```typescript
   app.use('/api/newmodule', newmoduleRouter);
   ```

### Adding Integrations

1. **Create Integration Service**
   ```
   src/integrations/externalService.ts
   ```

2. **Use in Business Logic**
   ```
   Call from service layer when needed
   ```

3. **Environment Configuration**
   ```
   Store API keys in .env
   ```

## Performance Optimization

### Database
- Connection pooling (pg library)
- Proper indexing on frequently queried columns
- Query optimization
- Avoid N+1 queries

### Caching
- Redis for session storage
- Cache user preferences
- Cache department listings
- Cache frequency-weighted queries

### API Efficiency
- Pagination for list endpoints
- Limit field selection when possible
- Compress responses (gzip)
- HTTP/2 in production

## Testing Strategy

### Unit Tests
- Service logic testing
- Utility function testing

### Integration Tests
- API endpoint testing
- Database interaction testing
- Authentication flow testing

### End-to-End Tests
- User workflows
- Multi-step processes
- Error scenarios

## Continuous Improvement

### Planned Enhancements
- **Phase 2:** Advanced features (finance, permits, events)
- **Phase 3:** Analytics and reporting
- **Phase 4:** AI/ML features (smart routing, predictions)
- **Phase 5:** Mobile apps (iOS/Android)

### Technical Debt
- Regular code reviews
- Dependency updates
- Security patches
- Performance profiling

## References

- [Express.js Documentation](https://expressjs.com/)
- [PostgreSQL Best Practices](https://wiki.postgresql.org/wiki/Performance_Optimization)
- [JWT Best Practices](https://tools.ietf.org/html/rfc8725)
- [OWASP Security Guidelines](https://owasp.org/)
- [REST API Design](https://restfulapi.net/)

---

**This architecture is designed to be maintainable, scalable, and extensible for growing city needs.** 🏛️
