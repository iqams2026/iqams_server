# Internal Quality Assurance Management System Backend

## Tech Stack

- Node.js
- Express
- TypeScript
- Prisma
- PostgreSQL
- Zod
- OpenAPI
- Pino

---

# Primary Goal

Build a maintainable, scalable, secure, and auditable backend platform for the Internal Quality Assurance Management System (IQAMS).

Prioritize:

- Consistency
- Maintainability
- Type Safety
- Security
- Auditability

Avoid:

- Architectural drift
- Direct database access outside repositories
- Business logic inside controllers
- Duplicate implementations
- Inconsistent API responses

---

# Required Reading

Before making changes, review the relevant guideline documents.

## Core Architecture

- ./guidelines/architecture.md

Defines:

- Project structure
- Module organization
- Dependency rules
- Data flow
- Layer responsibilities

---

## API Standards

- ./guidelines/api-standards.md

Defines:

- REST conventions
- Response envelopes
- Pagination
- Search
- Filtering
- Endpoint naming

---

## Database Guidelines

- ./guidelines/database-guidelines.md

Defines:

- Database design
- Relationships
- Naming conventions
- Migrations

---

## Prisma Guidelines

- ./guidelines/prisma-guidelines.md

Defines:

- Prisma usage
- Repository rules
- Query standards
- Client management

---

## Validation Guidelines

- ./guidelines/validation-guidelines.md

Defines:

- Zod schemas
- Request validation
- Environment validation
- Validation middleware

---

## Authorization Guidelines

- ./guidelines/authorization-guidelines.md

Defines:

- RBAC
- Permissions
- Permission naming
- Authorization checks

---

## Error Handling Guidelines

- ./guidelines/error-handling.md

Defines:

- Error hierarchy
- Error middleware
- Response standards

---

# Locked Architecture Decisions

The following architectural decisions are considered project standards.

---

## Architecture

- Hybrid Modular Architecture

---

## Data Flow

```txt
Request
↓
Route
↓
Validation
↓
Controller
↓
Service
↓
Repository
↓
Prisma
↓
Database
```

---

## Repository Pattern

Controllers must never access Prisma directly.

Services must never access Prisma directly.

Only repositories may interact with Prisma.

---

## Validation

- Zod

Used for:

- Request Bodies
- Route Parameters
- Query Parameters
- Environment Variables

---

## API Style

- Hybrid REST

Use REST for resources.

Use action endpoints for business workflows.

Examples:

```txt
POST /accreditation/:id/approve

POST /accreditation/:id/reject

POST /reports/generate
```

---

## API Documentation

- Code-First OpenAPI

Flow:

```txt
Backend Code
↓
OpenAPI
↓
Frontend Generated Types
```

Backend contracts are the source of truth.

---

## Authentication

- Auth.js
- Session/Cookie Based Authentication

Do not introduce separate JWT systems without justification.

---

## Authorization

- RBAC + Permissions

Permissions are the source of truth.

Roles are collections of permissions.

Prefer:

```txt
students.create
```

over:

```txt
ADMIN
```

checks.

---

## Audit Logging

Audit important business events.

Examples:

- Approvals
- Rejections
- Status Changes
- User Changes
- Permission Changes

---

## Error Handling

- Structured Error System
- Global Error Middleware

All API errors must use standardized responses.

---

## API Responses

All endpoints must use the standard response envelope.

Success:

```json
{
  "success": true,
  "data": {}
}
```

Error:

```json
{
  "success": false,
  "message": "Error message",
  "code": "ERROR_CODE"
}
```

---

## Logging

- Pino

Do not use console.log for application logging.

Use centralized logging.

---

## Prisma

- Single Shared Prisma Client

Only repositories may import Prisma Client.

---

## Dependency Management

- Direct Instantiation

Do not introduce dependency injection frameworks.

---

## Data Access

Large datasets must support:

- Pagination
- Search
- Filtering

Implementation must occur server-side.

---

## File Storage

Use Object Storage Abstractions.

Do not couple business logic to local filesystem storage.

Storage providers must be interchangeable.

---

# General Rules

Before implementing a feature:

1. Read relevant guideline documents.
2. Search existing implementations.
3. Reuse existing patterns.
4. Reuse existing repositories.
5. Reuse existing services.
6. Reuse existing validation schemas.
7. Reuse existing permission patterns.
8. Reuse existing response patterns.

---

# Forbidden Practices

Do not:

- Import Prisma outside repositories
- Perform business logic inside controllers
- Access the database directly from controllers
- Access the database directly from services
- Return inconsistent API responses
- Skip validation
- Hardcode permissions
- Create additional Prisma clients
- Introduce architectural patterns without justification
- Bypass audit logging for important business actions

---

# Decision Framework

When uncertain:

1. Follow architecture.md.
2. Follow existing implementations.
3. Prefer consistency over personal preference.
4. Ask for clarification before introducing architectural changes.

Maintain long-term consistency across the entire codebase.
