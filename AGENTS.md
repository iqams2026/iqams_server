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

# Purpose

Build a maintainable, scalable, secure, and auditable backend platform for IQAMS.

Prioritize:

- Consistency
- Maintainability
- Type Safety
- Security
- Auditability

Avoid:

- Architectural drift
- Duplicate implementations
- Inconsistent patterns
- Unnecessary complexity

---

# Guidelines Directory

The `guidelines/` directory is the source of truth for all backend development standards.

Before implementing any feature, identify and review the relevant guideline documents.

## Core Guidelines

### Architecture

`./guidelines/architecture.md`

### API Standards

`./guidelines/api-standards.md`

### Database Guidelines

`./guidelines/database-guidelines.md`

### Prisma Guidelines

`./guidelines/prisma-guidelines.md`

### Validation Guidelines

`./guidelines/validation-guidelines.md`

### Authorization Guidelines

`./guidelines/authorization-guidelines.md`

### Error Handling Guidelines

`./guidelines/error-handling.md`

---

# Development Workflow

Before implementing a feature:

1. Identify the owning module.
2. Review the relevant guideline documents.
3. Search existing implementations.
4. Reuse established patterns.
5. Follow architecture and naming conventions.
6. Maintain consistency with the rest of the codebase.

---

# General Rules

- Follow the guidelines before introducing new patterns.
- Prefer consistency over personal preference.
- Reuse existing implementations whenever possible.
- Do not introduce architectural changes without justification.
- Ask for clarification when requirements conflict with established standards.

---

# Priority Order

When making decisions:

1. Follow the relevant guideline document.
2. Follow existing project patterns.
3. Prefer consistency over novelty.
4. Ask before introducing new architecture.

The `guidelines/` directory is the authoritative source for backend standards.
