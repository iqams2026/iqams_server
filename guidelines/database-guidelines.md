# Database Guidelines

## Purpose

This document defines database design standards for the IQAMS backend.

The goals are:

- Consistency
- Maintainability
- Scalability
- Auditability
- Performance

All database models must follow these standards.

---

# Core Principles

The database should be:

- Predictable
- Auditable
- Extensible
- Consistent

Database design decisions should prioritize long-term maintainability over short-term convenience.

---

# Primary Key Strategy

All business entities must use UUID primary keys.

Standard:

```prisma
id String @id @default(uuid())
```

Examples:

```prisma
model Student {
  id String @id @default(uuid())
}
```

```prisma
model Faculty {
  id String @id @default(uuid())
}
```

Avoid:

```prisma
id Int @id @default(autoincrement())
```

unless there is a documented exception.

---

# Timestamp Strategy

All business entities must include:

```prisma
createdAt DateTime @default(now())

updatedAt DateTime @updatedAt
```

Examples:

```prisma
model Student {
  createdAt DateTime @default(now())
  updatedAt DateTime @updatedAt
}
```

These fields are mandatory.

---

# Soft Delete Strategy

Soft deletes are preferred for business entities.

Standard:

```prisma
deletedAt DateTime?
```

Example:

```prisma
model Student {
  deletedAt DateTime?
}
```

A record is considered deleted when:

```txt
deletedAt != null
```

---

# Hard Delete Policy

Hard deletes are allowed when appropriate.

Examples:

```txt
Sessions

Temporary Uploads

Cache Data

Ephemeral Records
```

The choice between soft delete and hard delete must be intentional.

---

# Standard Lifecycle Fields

Preferred lifecycle fields:

```prisma
id String @id @default(uuid())

createdAt DateTime @default(now())

updatedAt DateTime @updatedAt

deletedAt DateTime?
```

This should be the default model structure.

---

# Audit Fields

Major business entities should include:

```prisma
createdById String?

updatedById String?
```

Examples:

```txt
Student

Faculty

Department

Accreditation

Evidence

User
```

These fields complement audit logging.

---

# Model Naming Convention

Prisma models must use:

```txt
Singular
PascalCase
```

Examples:

```prisma
model Student

model Faculty

model Department

model Accreditation

model User

model Role
```

Avoid:

```prisma
model Students

model Faculties

model Users
```

---

# Field Naming Convention

Fields must use:

```txt
camelCase
```

Examples:

```prisma
createdAt

updatedAt

departmentId

createdById
```

Avoid:

```prisma
created_at

updated_at

department_id
```

---

# Foreign Key Convention

Foreign keys must use:

```txt
<Entity>NameId
```

Examples:

```prisma
departmentId

roleId

studentId

facultyId

createdById

updatedById
```

Use camelCase consistently.

---

# Relationship Naming

Relations should use descriptive names.

Example:

```prisma
department Department
```

Avoid ambiguous relation names.

---

# One-To-Many Relationships

Example:

```prisma
model Department {
  students Student[]
}

model Student {
  departmentId String

  department Department
}
```

Use explicit foreign keys.

---

# Many-To-Many Relationships

Use explicit join tables.

Required:

```prisma
model UserRole {
  userId String
  roleId String
}
```

Avoid implicit Prisma many-to-many relationships.

---

# Join Table Naming

Join tables should use:

```txt
EntityAEntityB
```

Examples:

```prisma
UserRole

RolePermission

AccreditationEvidence
```

Use singular entity names.

---

# Join Table Metadata

Explicit join tables may contain metadata.

Examples:

```prisma
assignedAt DateTime

assignedById String

expiresAt DateTime?
```

This is one reason explicit join tables are preferred.

---

# Business Uniqueness

Business uniqueness must be enforced at the database level.

Examples:

```prisma
email String @unique

employeeCode String @unique

rollNumber String @unique
```

Do not rely solely on service-layer validation.

---

# Composite Uniqueness

Use composite uniqueness when required.

Example:

```prisma
@@unique([
  departmentId,
  academicYearId
])
```

Database constraints are the source of truth.

---

# Indexing Strategy

Use intentional indexing.

Indexes should be created based on expected access patterns.

Avoid:

```txt
Index Everything
```

Avoid:

```txt
Never Add Indexes
```

---

# Index Candidates

Common candidates:

```prisma
departmentId

roleId

status

createdAt

deletedAt
```

Evaluate based on query patterns.

---

# Unique Fields

Unique fields are preferred when business rules require uniqueness.

Examples:

```prisma
email

employeeCode

rollNumber
```

---

# Search Fields

Fields frequently used in search operations should be considered for indexing.

Examples:

```txt
Employee Code

Student Roll Number

Email

Status
```

Index decisions should be based on real query requirements.

---

# Prisma Relation Rules

Always define relations explicitly.

Example:

```prisma
departmentId String

department Department @relation(
  fields: [departmentId],
  references: [id]
)
```

Avoid relying on implicit behavior.

---

# Cascade Rules

Cascade behavior must be intentional.

Do not automatically cascade deletes without careful consideration.

Examples requiring caution:

```txt
Student

Faculty

Accreditation

Evidence
```

Data loss should never be accidental.

---

# Enum Strategy

Use Prisma enums for fixed value sets.

Examples:

```prisma
enum UserStatus {
  ACTIVE
  INACTIVE
}
```

Avoid storing unrestricted strings for known finite values.

---

# Audit Logging

Audit logs are separate from business entities.

Do not use audit logs as a substitute for:

```txt
createdAt

updatedAt

createdById

updatedById
```

Use both.

---

# Migration Strategy

All schema changes must use Prisma migrations.

Use:

```bash
prisma migrate dev
```

Do not manually modify production schemas.

---

# Schema Ownership

The Prisma schema is the source of truth for database structure.

All database changes should originate from:

```txt
schema.prisma
```

---

# Performance Guidelines

Prefer:

```txt
Database Filtering

Database Sorting

Database Pagination
```

Avoid:

```txt
Fetch Everything
↓
Filter In Memory
```

Repositories should push work to the database whenever reasonable.

---

# Future-Proofing

Design models for:

- Growth
- Auditability
- Reporting
- Accreditation Workflows
- Role-Based Access Control

Favor extensibility over short-term optimization.

---

# AI Agent Rules

Before creating models:

1. Use UUID primary keys.
2. Add timestamps.
3. Consider soft deletes.
4. Consider audit fields.
5. Enforce business uniqueness.
6. Use explicit relationships.
7. Use explicit join tables.
8. Evaluate indexing needs.

Never:

- Use auto-increment IDs without justification.
- Create implicit many-to-many relationships.
- Ignore uniqueness requirements.
- Skip timestamps.
- Use inconsistent naming conventions.

Always:

- Follow database standards.
- Prioritize maintainability.
- Design for long-term scalability.
