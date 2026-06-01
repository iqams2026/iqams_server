# Prisma Guidelines

## Purpose

This document defines standards for Prisma usage throughout the application.

The goals are:

- Consistency
- Maintainability
- Performance
- Predictability

Prisma is the application's ORM.

All database access must follow these standards.

---

# Core Principle

Prisma belongs exclusively to the Repository Layer.

The architecture is:

```txt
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

This flow must never be bypassed.

---

# Prisma Ownership

Only repositories may import Prisma.

Allowed:

```ts
import { prisma } from "@/prisma/client";
```

inside repositories.

Forbidden:

```txt
Controllers
Services
Middleware
Routes
```

---

# Single Prisma Client

The application uses a single shared Prisma Client.

Location:

```txt
src/prisma/client.ts
```

Example:

```ts
import { PrismaClient } from "@prisma/client";

export const prisma = new PrismaClient();
```

---

# Forbidden

Do not create additional clients.

Bad:

```ts
const prisma = new PrismaClient();
```

inside repositories.

Bad:

```ts
const prisma = new PrismaClient();
```

inside services.

There must only be one Prisma Client instance.

---

# Repository Responsibility

Repositories are responsible for:

- Reads
- Writes
- Updates
- Deletes
- Database Queries

Repositories are not responsible for:

- Business Logic
- Authorization
- Validation
- HTTP Responses

---

# Service Responsibility

Services contain business logic.

Services should call repositories.

Services must never call Prisma directly.

Good:

```txt
Service
↓
Repository
↓
Prisma
```

Bad:

```txt
Service
↓
Prisma
```

---

# Query Organization

Each module owns its repository.

Example:

```txt
students/
└── student.repository.ts

faculty/
└── faculty.repository.ts

departments/
└── department.repository.ts
```

Avoid centralized mega repositories.

---

# Repository Naming

Use:

```txt
StudentRepository

FacultyRepository

DepartmentRepository
```

Avoid:

```txt
StudentDB

StudentDAO

StudentStorage
```

Use Repository terminology consistently.

---

# Method Naming

Use descriptive method names.

Examples:

```ts
findById()

findMany()

create()

update()

delete()

exists()

count()
```

Avoid ambiguous names.

Bad:

```ts
get();

process();

handle();
```

---

# Pagination Standards

Large collections must support pagination.

Example:

```ts
findMany({
  page,
  pageSize,
});
```

Repositories should implement pagination.

Controllers should not.

---

# Search Standards

Search must occur at the database level.

Good:

```txt
Repository
↓
Prisma Query
↓
Database Search
```

Bad:

```txt
Fetch All
↓
Filter In Memory
```

---

# Filtering Standards

Filtering must occur at the database level.

Example:

```txt
Department

Status

Designation
```

should be translated into Prisma query conditions.

---

# Sorting Standards

Sorting must occur at the database level.

Good:

```ts
orderBy;
```

Bad:

```txt
Fetch All
↓
Sort In Memory
```

---

# Query Construction

Prefer dynamic query construction.

Example:

```ts
const where = {};

if (search) {
  ...
}

if (status) {
  ...
}
```

Build queries based on supplied filters.

---

# N+1 Query Prevention

Avoid N+1 query patterns.

Bad:

```txt
Students
↓
For Each Student
↓
Separate Query
```

Prefer:

```txt
Single Query
↓
Include Relations
```

when appropriate.

---

# Relation Loading

Use Prisma relation loading intentionally.

Examples:

```ts
include;

select;
```

Load only required data.

Avoid loading large relation graphs unnecessarily.

---

# Select vs Include

Prefer:

```ts
select;
```

when only specific fields are needed.

Use:

```ts
include;
```

when related entities are required.

Fetch the smallest useful dataset.

---

# Transactions

Use transactions for multi-step database operations.

Examples:

```txt
Approval Workflow

Bulk Operations

Complex Updates
```

Use:

```ts
prisma.$transaction();
```

when atomicity is required.

---

# Bulk Operations

Prefer Prisma bulk operations when possible.

Examples:

```ts
createMany();

updateMany();

deleteMany();
```

Avoid loops of individual queries.

---

# Soft Deletes

If soft deletes are used:

```txt
deletedAt
```

should be the standard field.

Repositories should exclude deleted records by default.

---

# Audit Logging Integration

Repositories should not create audit logs.

Services coordinate audit logging.

Good:

```txt
Service
↓
Repository Update
↓
Audit Log Service
```

Bad:

```txt
Repository
↓
Audit Logging
```

Repositories should focus only on persistence.

---

# Error Handling

Repositories may throw:

```txt
Database Errors

Constraint Errors

Connection Errors
```

Services decide how to handle them.

Repositories should not return HTTP errors.

---

# Raw SQL

Prefer Prisma APIs.

Use raw SQL only when:

- Performance requires it
- Prisma cannot express the query cleanly

Raw SQL must be documented.

---

# Migrations

Database changes must use Prisma Migrations.

Do not manually alter production schemas.

Use:

```bash
prisma migrate dev
```

for schema evolution.

---

# Schema Ownership

The Prisma schema is the source of truth for database structure.

All database changes should originate there.

---

# Testing Considerations

Repositories should be testable independently.

Business logic tests belong in services.

Database behavior tests belong in repositories.

---

# AI Agent Rules

Before writing Prisma code:

1. Identify the owning repository.
2. Search existing repository patterns.
3. Reuse pagination patterns.
4. Reuse filtering patterns.
5. Reuse transaction patterns.

Never:

- Import Prisma outside repositories.
- Create additional Prisma clients.
- Put business logic inside repositories.
- Perform in-memory filtering for large datasets.
- Perform in-memory pagination.

Always:

- Use the shared Prisma client.
- Keep repositories focused on persistence.
- Keep services focused on business logic.
- Follow repository naming conventions.
