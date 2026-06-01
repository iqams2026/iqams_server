# Architecture Guidelines

## Purpose

This document defines the architectural standards of the IQAMS backend.

All backend development must follow these standards.

The goals are:

- Maintainability
- Scalability
- Consistency
- Security
- Auditability

---

# Architectural Principles

The backend follows:

- Hybrid Modular Architecture
- Repository Pattern
- Layered Business Logic
- Code-First OpenAPI

Business logic belongs to modules.

Infrastructure is shared.

---

# High-Level Structure

```txt
src/
├── app.ts
├── server.ts
│
├── modules/
│
├── config/
├── middleware/
├── prisma/
├── common/
├── utils/
├── types/
```

---

# Directory Responsibilities

## modules/

Contains business features.

Examples:

```txt
modules/
├── students/
├── faculty/
├── departments/
├── accreditation/
├── reports/
├── users/
├── roles/
└── audit-logs/
```

Every business capability belongs to a module.

---

## config/

Application configuration.

Examples:

```txt
config/
├── env.ts
├── logger.ts
└── openapi.ts
```

---

## middleware/

Shared middleware.

Examples:

```txt
middleware/
├── auth.middleware.ts
├── error.middleware.ts
├── validation.middleware.ts
└── permission.middleware.ts
```

---

## prisma/

Database infrastructure.

Examples:

```txt
prisma/
├── client.ts
└── schema.prisma
```

Only repositories may import Prisma.

---

## common/

Shared application concerns.

Examples:

```txt
common/
├── errors/
├── responses/
├── permissions/
├── constants/
└── audit/
```

---

## utils/

Pure utility functions.

Examples:

```txt
utils/
├── pagination.ts
├── date.ts
├── file.ts
└── slug.ts
```

Utilities must not contain business logic.

---

## types/

Global shared types.

Examples:

```txt
types/
├── api.ts
├── pagination.ts
└── permissions.ts
```

Feature-specific types belong inside modules.

---

# Module Structure

Each module owns its business logic.

Example:

```txt
students/
├── student.routes.ts
├── student.controller.ts
├── student.service.ts
├── student.repository.ts
├── student.schemas.ts
├── student.types.ts
└── index.ts
```

---

# Module Responsibilities

A module owns:

- Routes
- Controllers
- Services
- Repositories
- Validation Schemas
- Module Types

A module should not depend on another module's internals.

Communication should happen through services.

---

# Layer Responsibilities

## Routes

Responsibilities:

- Route registration
- Middleware wiring

Do not:

- Access database
- Perform business logic

---

## Controllers

Responsibilities:

- Receive HTTP requests
- Call services
- Return responses

Controllers should remain thin.

Do not:

- Access Prisma
- Contain business rules
- Perform validation

---

## Services

Responsibilities:

- Business logic
- Workflow orchestration
- Authorization decisions
- Audit logging coordination

Services are the heart of the application.

Do not:

- Access Prisma directly
- Return Express responses

---

## Repositories

Responsibilities:

- Database access
- Prisma queries
- Persistence

Repositories contain no business logic.

Repositories are the only layer allowed to access Prisma.

---

# Request Lifecycle

Every request follows:

```txt
Request
↓
Route
↓
Middleware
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

This flow must not be bypassed.

---

# Dependency Rules

Allowed:

```txt
Route
↓
Controller
```

```txt
Controller
↓
Service
```

```txt
Service
↓
Repository
```

```txt
Repository
↓
Prisma
```

---

Forbidden:

```txt
Controller
↓
Prisma
```

```txt
Service
↓
Prisma
```

```txt
Controller
↓
Database
```

```txt
Route
↓
Repository
```

---

# Prisma Rule

Only repositories may import Prisma.

Allowed:

```ts
import { prisma } from "@/prisma/client";
```

inside repositories.

Forbidden everywhere else.

---

# Validation Rule

Validation occurs before controllers.

Flow:

```txt
Request
↓
Zod Schema
↓
Validation Middleware
↓
Controller
```

Controllers should assume validated input.

---

# API Response Rule

Controllers must return standardized responses.

Success:

```json
{
  "success": true,
  "data": {}
}
```

Errors are handled globally.

---

# Error Handling Rule

Services throw errors.

Global middleware handles errors.

Do not manually return error responses throughout the codebase.

Preferred:

```txt
Service
↓
Throw Error
↓
Global Error Handler
```

---

# Authorization Rule

Authorization is permission-based.

Prefer:

```txt
students.create
```

over:

```txt
ADMIN
```

checks.

Permissions are the source of truth.

---

# Audit Logging Rule

Important business actions must be audited.

Examples:

```txt
Student Created

Student Updated

Faculty Updated

Accreditation Approved

Accreditation Rejected

Role Changed
```

Audit logging is a business requirement.

---

# File Storage Rule

Business logic must not depend on local file storage.

Use storage abstractions.

Example:

```txt
StorageService
↓
Storage Provider
```

Possible providers:

```txt
OCI Object Storage
AWS S3
MinIO
```

Providers should be interchangeable.

---

# Pagination Rule

Large collections must support:

- Pagination
- Search
- Filtering

Implementation must occur server-side.

Do not fetch entire datasets when pagination is appropriate.

---

# Shared Code Promotion

Default location:

```txt
Owning Module
```

Move code into:

```txt
common/
```

only when reused by multiple modules.

Avoid premature abstraction.

---

# AI Agent Rules

Before creating code:

1. Identify the owning module.
2. Search existing implementations.
3. Follow layer responsibilities.
4. Reuse shared patterns.
5. Reuse response patterns.
6. Reuse validation patterns.
7. Reuse permission patterns.

Never:

- Access Prisma outside repositories.
- Put business logic in controllers.
- Skip validation.
- Bypass middleware.
- Return inconsistent responses.
- Create cross-module coupling.

Maintain architectural consistency across the entire backend.
