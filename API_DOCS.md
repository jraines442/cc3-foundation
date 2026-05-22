# CC3 API Documentation

Complete reference for CC3 REST API endpoints.

## Base URL

```
http://localhost:3000/api
```

## Authentication

All endpoints (except authentication endpoints) require a Bearer token in the Authorization header:

```
Authorization: Bearer <your_jwt_token>
```

## Response Format

### Success Response

```json
{
  "data": { /* response data */ },
  "message": "Success message"
}
```

### Error Response

```json
{
  "error": "Error message",
  "code": "ERROR_CODE",
  "path": "/api/endpoint",
  "details": "Additional error details (in development)"
}
```

## Status Codes

- `200 OK` - Successful request
- `201 Created` - Resource created successfully
- `400 Bad Request` - Invalid request parameters
- `401 Unauthorized` - Missing or invalid authentication
- `403 Forbidden` - Insufficient permissions
- `404 Not Found` - Resource not found
- `500 Internal Server Error` - Server error

---

## Endpoints

### Authentication

#### Register User
```
POST /auth/register
```

Creates a new user account.

**Request Body:**
```json
{
  "email": "user@example.com",
  "username": "johndoe",
  "password": "securePassword123",
  "firstName": "John",
  "lastName": "Doe"
}
```

**Response:** `201 Created`
```json
{
  "message": "Registration successful",
  "user": {
    "id": "uuid",
    "email": "user@example.com",
    "username": "johndoe",
    "firstName": "John",
    "lastName": "Doe"
  }
}
```

#### Login
```
POST /auth/login
```

Authenticates a user and returns JWT tokens.

**Request Body:**
```json
{
  "email": "user@example.com",
  "password": "securePassword123"
}
```

**Response:** `200 OK`
```json
{
  "message": "Login successful",
  "user": {
    "id": "uuid",
    "email": "user@example.com",
    "username": "johndoe",
    "firstName": "John",
    "lastName": "Doe",
    "role": "citizen"
  },
  "tokens": {
    "accessToken": "eyJhbGc...",
    "refreshToken": "eyJhbGc...",
    "expiresIn": 86400
  }
}
```

#### Refresh Token
```
POST /auth/refresh
```

Refreshes an expired access token.

**Request Body:**
```json
{
  "refreshToken": "eyJhbGc..."
}
```

**Response:** `200 OK`
```json
{
  "tokens": {
    "accessToken": "eyJhbGc...",
    "refreshToken": "eyJhbGc...",
    "expiresIn": 86400
  }
}
```

#### Logout
```
POST /auth/logout
```

Invalidates the user's current session.

**Authorization:** Required

**Response:** `200 OK`
```json
{
  "message": "Logout successful"
}
```

#### Get Current User
```
GET /auth/me
```

Returns the authenticated user's profile.

**Authorization:** Required

**Response:** `200 OK`
```json
{
  "user": {
    "id": "uuid",
    "email": "user@example.com",
    "role": "citizen",
    "departmentId": "uuid"
  }
}
```

---

### Users

#### List Users
```
GET /users?limit=10&offset=0
```

Lists all users. Admin only.

**Authorization:** Required (admin role)

**Query Parameters:**
- `limit` (number, optional): Items per page (default: 10, max: 100)
- `offset` (number, optional): Pagination offset (default: 0)

**Response:** `200 OK`
```json
{
  "users": [
    {
      "id": "uuid",
      "email": "user@example.com",
      "username": "johndoe",
      "firstName": "John",
      "lastName": "Doe",
      "role": "citizen",
      "departmentId": "uuid",
      "isActive": true,
      "createdAt": "2024-01-01T00:00:00Z"
    }
  ],
  "total": 100,
  "limit": 10,
  "offset": 0
}
```

#### Get User
```
GET /users/:id
```

Gets a specific user's profile.

**Authorization:** Required

**Response:** `200 OK`
```json
{
  "user": {
    "id": "uuid",
    "email": "user@example.com",
    "username": "johndoe",
    "firstName": "John",
    "lastName": "Doe",
    "role": "citizen",
    "departmentId": "uuid",
    "isActive": true,
    "createdAt": "2024-01-01T00:00:00Z"
  }
}
```

#### Update User
```
PATCH /users/:id
```

Updates user profile information.

**Authorization:** Required (own profile or admin)

**Request Body:**
```json
{
  "firstName": "Jane",
  "lastName": "Smith",
  "phone": "+1-555-0123"
}
```

**Response:** `200 OK`
```json
{
  "message": "User updated successfully",
  "user": { /* updated user object */ }
}
```

---

### Departments

#### List Departments
```
GET /departments
```

Lists all active departments.

**Response:** `200 OK`
```json
{
  "departments": [
    {
      "id": "uuid",
      "name": "Public Works",
      "description": "Roads and infrastructure",
      "email": "works@city.gov",
      "phone": "+1-555-1234",
      "headId": "uuid",
      "isActive": true,
      "createdAt": "2024-01-01T00:00:00Z"
    }
  ]
}
```

#### Get Department
```
GET /departments/:id
```

Gets a specific department.

**Response:** `200 OK`
```json
{
  "department": {
    "id": "uuid",
    "name": "Public Works",
    "description": "Roads and infrastructure",
    "email": "works@city.gov",
    "phone": "+1-555-1234",
    "headId": "uuid",
    "isActive": true
  }
}
```

#### Create Department
```
POST /departments
```

Creates a new department. Admin only.

**Authorization:** Required (admin role)

**Request Body:**
```json
{
  "name": "New Department",
  "description": "Department description",
  "email": "dept@city.gov",
  "phone": "+1-555-0000"
}
```

**Response:** `201 Created`
```json
{
  "message": "Department created successfully",
  "department": { /* department object */ }
}
```

#### Update Department
```
PATCH /departments/:id
```

Updates a department. Admin only.

**Authorization:** Required (admin role)

**Request Body:**
```json
{
  "name": "Updated Name",
  "email": "newemail@city.gov"
}
```

**Response:** `200 OK`
```json
{
  "message": "Department updated successfully",
  "department": { /* updated department object */ }
}
```

---

### Tickets (Service Requests)

#### List Tickets
```
GET /tickets?status=open&priority=high&limit=10&offset=0
```

Lists tickets based on user role and filters.

**Authorization:** Required

**Query Parameters:**
- `status` (string, optional): Filter by status (new, open, in_progress, waiting_citizen, closed, rejected)
- `priority` (string, optional): Filter by priority (low, medium, high, critical)
- `department` (uuid, optional): Filter by department
- `limit` (number, optional): Items per page (default: 10, max: 100)
- `offset` (number, optional): Pagination offset

**Response:** `200 OK`
```json
{
  "tickets": [
    {
      "id": "uuid",
      "ticketNumber": "2024-00001",
      "title": "Pothole on Main Street",
      "description": "Large pothole near intersection",
      "status": "open",
      "priority": "high",
      "categoryId": "uuid",
      "submittedBy": "uuid",
      "assignedTo": "uuid",
      "departmentId": "uuid",
      "location": "Main St & 5th Ave",
      "createdAt": "2024-01-01T00:00:00Z",
      "updatedAt": "2024-01-01T00:00:00Z",
      "resolvedAt": null,
      "firstName": "John",
      "lastName": "Doe",
      "departmentName": "Public Works"
    }
  ],
  "total": 50,
  "limit": 10,
  "offset": 0
}
```

#### Get Ticket
```
GET /tickets/:id
```

Gets a specific ticket with all details.

**Authorization:** Required

**Response:** `200 OK`
```json
{
  "ticket": {
    "id": "uuid",
    "ticketNumber": "2024-00001",
    "title": "Pothole on Main Street",
    "description": "Large pothole near intersection",
    "status": "open",
    "priority": "high",
    "categoryId": "uuid",
    "submittedBy": "uuid",
    "assignedTo": "uuid",
    "departmentId": "uuid",
    "location": "Main St & 5th Ave",
    "createdAt": "2024-01-01T00:00:00Z",
    "updatedAt": "2024-01-01T00:00:00Z",
    "resolvedAt": null,
    "attachments": ["url1", "url2"],
    "metadata": {}
  }
}
```

#### Create Ticket
```
POST /tickets
```

Creates a new service request ticket.

**Authorization:** Required

**Request Body:**
```json
{
  "title": "Street Light Out",
  "description": "Street light not working on 5th Ave",
  "categoryId": "uuid",
  "location": "5th Ave & Main St"
}
```

**Response:** `201 Created`
```json
{
  "message": "Ticket created successfully",
  "ticket": {
    "id": "uuid",
    "ticketNumber": "2024-00002",
    "title": "Street Light Out",
    "description": "Street light not working on 5th Ave",
    "status": "new",
    "priority": "medium",
    "createdAt": "2024-01-02T00:00:00Z"
  }
}
```

#### Update Ticket Status
```
PATCH /tickets/:id/status
```

Updates a ticket's status. Staff only.

**Authorization:** Required (staff role)

**Request Body:**
```json
{
  "status": "in_progress"
}
```

**Response:** `200 OK`
```json
{
  "message": "Ticket status updated",
  "ticket": {
    "id": "uuid",
    "ticketNumber": "2024-00001",
    "status": "in_progress",
    "updatedAt": "2024-01-02T00:00:00Z"
  }
}
```

#### Add Comment to Ticket
```
POST /tickets/:id/comments
```

Adds a comment to a ticket.

**Authorization:** Required

**Request Body:**
```json
{
  "content": "We're working on this issue",
  "isInternal": false
}
```

**Response:** `201 Created`
```json
{
  "message": "Comment added",
  "comment": {
    "id": "uuid",
    "ticketId": "uuid",
    "authorId": "uuid",
    "content": "We're working on this issue",
    "isInternal": false,
    "createdAt": "2024-01-02T00:00:00Z"
  }
}
```

#### Get Ticket Comments
```
GET /tickets/:id/comments
```

Gets all comments for a ticket.

**Authorization:** Required

**Response:** `200 OK`
```json
{
  "comments": [
    {
      "id": "uuid",
      "ticketId": "uuid",
      "authorId": "uuid",
      "content": "We're working on this issue",
      "isInternal": false,
      "createdAt": "2024-01-02T00:00:00Z",
      "firstName": "Jane",
      "lastName": "Smith"
    }
  ]
}
```

---

## Error Examples

### Invalid Credentials
```json
{
  "error": "Invalid email or password",
  "code": "INVALID_CREDENTIALS"
}
```

### Unauthorized Access
```json
{
  "error": "You do not have permission to access this resource",
  "code": "FORBIDDEN"
}
```

### Validation Error
```json
{
  "error": "Validation failed",
  "code": "VALIDATION_ERROR",
  "details": {
    "email": "Invalid email format"
  }
}
```

---

## Rate Limiting

API enforces rate limiting:
- **100 requests** per 15 minutes per IP address
- Excess requests receive `429 Too Many Requests` response

---

## Webhooks (Coming Soon)

Subscribe to events:
- `ticket.created`
- `ticket.updated`
- `ticket.status_changed`
- `comment.added`

See `docs/webhooks.md` for details.

---

## SDKs

Official SDKs are available for:
- JavaScript/TypeScript
- Python
- Go

(Coming in Phase 2)

---

For more examples and detailed integration guides, see the [Postman Collection](./docs/postman-collection.json).
