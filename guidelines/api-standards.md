# API Standards

## Purpose

This document defines standards for designing, implementing, and maintaining APIs.

All endpoints must follow these standards.

Goals:

- Consistency
- Predictability
- Maintainability
- Frontend Compatibility
- OpenAPI Compatibility

---

# API Style

The application uses a Hybrid REST API.

Use REST for resources.

Use action endpoints for business workflows.

---

# Resource Endpoints

Examples:

```txt
GET    /students

GET    /students/:id

POST   /students

PATCH  /students/:id

DELETE /students/:id
```

Use standard REST conventions whenever possible.

---

# Action Endpoints

Business workflows may use action endpoints.

Examples:

```txt
POST /accreditation/:id/submit

POST /accreditation/:id/approve

POST /accreditation/:id/reject

POST /reports/generate

POST /users/:id/reset-password
```

These represent actions rather than resource CRUD operations.

---

# Endpoint Naming

Use:

```txt
kebab-case
```

Examples:

```txt
/accreditation-records

/audit-logs

/reset-password
```

Avoid:

```txt
/accreditationRecords

/auditLogs

/resetPassword
```

---

# API Versioning

Use:

```txt
/api/v1
```

Example:

```txt
/api/v1/students

/api/v1/faculty
```

Future versions:

```txt
/api/v2
```

should coexist when necessary.

---

# Success Response Format

All successful responses must use the standard envelope.

Single Resource:

```json
{
  "success": true,
  "data": {
    "id": "123"
  }
}
```

Collection:

```json
{
  "success": true,
  "data": []
}
```

---

# Paginated Response Format

Use:

```json
{
  "success": true,
  "data": [],
  "meta": {
    "page": 1,
    "pageSize": 20,
    "total": 250,
    "totalPages": 13
  }
}
```

All paginated endpoints must follow this structure.

---

# Error Response Format

All errors must use:

```json
{
  "success": false,
  "message": "Student not found",
  "code": "STUDENT_NOT_FOUND"
}
```

Error responses must be consistent across the application.

---

# HTTP Status Codes

Use standard HTTP status codes.

---

## Success

```txt
200 OK

201 Created

204 No Content
```

---

## Client Errors

```txt
400 Bad Request

401 Unauthorized

403 Forbidden

404 Not Found

409 Conflict

422 Unprocessable Entity
```

---

## Server Errors

```txt
500 Internal Server Error
```

Avoid inventing custom status codes.

---

# Pagination Standards

Large collections must support:

```txt
page
pageSize
```

Example:

```http
GET /students?page=1&pageSize=20
```

Default page size should be defined centrally.

---

# Search Standards

Use:

```txt
search
```

Example:

```http
GET /students?search=rohan
```

Avoid endpoint-specific search parameter names.

Bad:

```http
GET /students?studentSearch=rohan
```

---

# Filtering Standards

Use descriptive query parameters.

Examples:

```http
GET /students?department=CSE

GET /students?status=ACTIVE

GET /faculty?designation=PROFESSOR
```

Filtering should be implemented server-side.

---

# Sorting Standards

Use:

```http
GET /students?sortBy=name&sortOrder=asc
```

Supported values:

```txt
asc
desc
```

Avoid custom sorting formats.

---

# Request Validation

All requests must be validated using Zod.

Validation applies to:

- Body
- Params
- Query

Controllers must assume validated input.

---

# Request Bodies

POST and PATCH endpoints should use request DTOs.

Example:

```json
{
  "name": "John Doe",
  "email": "john@example.com"
}
```

Avoid deeply nested request structures unless necessary.

---

# Response DTOs

Responses should use dedicated DTOs.

Do not expose raw Prisma entities directly.

Controllers return API contracts, not database models.

---

# Authentication

Protected endpoints require authentication.

Authentication is handled through Auth.js sessions.

Controllers should not manually validate sessions.

---

# Authorization

Authorization should be permission-based.

Example:

```txt
students.view

students.create

students.update

students.delete
```

Avoid role-based checks inside controllers.

---

# OpenAPI Documentation

All endpoints must be represented in OpenAPI.

Backend contracts are the source of truth.

OpenAPI generation should remain aligned with implementation.

---

# File Upload Endpoints

Uploads should:

- Validate file size
- Validate file type
- Use storage abstractions

Controllers must not depend on local filesystem storage.

---

# Bulk Operations

Bulk operations should be explicit.

Examples:

```txt
POST /students/bulk-import

POST /students/bulk-delete
```

Avoid hidden bulk behavior.

---

# Soft Deletes

If soft deletes are used:

```txt
deletedAt
```

should be the standard approach.

Deleted records should not appear in normal queries.

---

# AI Agent Rules

Before creating endpoints:

1. Follow REST conventions.
2. Use standard response envelopes.
3. Add pagination when appropriate.
4. Add search when appropriate.
5. Add filtering when appropriate.
6. Validate all inputs.
7. Follow permission standards.
8. Follow OpenAPI standards.

Never:

- Return inconsistent responses.
- Expose raw Prisma models.
- Skip validation.
- Implement client-side filtering assumptions.

Maintain consistency across all APIs.
