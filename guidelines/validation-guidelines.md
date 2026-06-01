# Validation Guidelines

## Purpose

This document defines validation standards for the IQAMS backend.

The goals are:

- Consistency
- Type Safety
- Security
- Predictability

All input validation must follow these standards.

---

# Core Principle

The application uses:

```txt
Zod
```

as the single validation library.

Validation must occur before controllers.

---

# Validation Flow

Every request follows:

```txt
Request
↓
Zod Schema
↓
Validation Middleware
↓
Controller
↓
Service
```

Controllers should assume validated input.

---

# Validation Responsibilities

Validation is responsible for:

- Request Bodies
- Route Parameters
- Query Parameters
- Environment Variables

Validation is not responsible for:

- Business Rules
- Authorization
- Database Constraints

---

# Validation Location

Validation schemas belong inside their owning module.

Example:

```txt
students/
├── student.schemas.ts
```

Avoid centralizing unrelated validation schemas.

---

# Schema Naming

Use descriptive names.

Examples:

```ts
createStudentSchema;

updateStudentSchema;

studentIdParamsSchema;

studentSearchQuerySchema;
```

Avoid generic names.

Bad:

```ts
studentSchema;

schema;

validator;
```

---

# Request Body Validation

All POST, PUT, and PATCH requests must validate request bodies.

Example:

```ts
export const createStudentSchema = z.object({
  name: z.string().min(1),
  email: z.email(),
});
```

Controllers must never manually validate body fields.

---

# Route Parameter Validation

Validate all route parameters.

Example:

```ts
export const studentIdParamsSchema = z.object({
  id: z.uuid(),
});
```

Do not assume route parameters are valid.

---

# Query Parameter Validation

All query parameters must be validated.

Example:

```ts
export const studentSearchQuerySchema = z.object({
  search: z.string().optional(),
  page: z.coerce.number().default(1),
  pageSize: z.coerce.number().default(20),
});
```

Never trust query input.

---

# Environment Variable Validation

Environment variables must be validated at application startup.

Example:

```ts
export const envSchema = z.object({
  PORT: z.coerce.number(),
  DATABASE_URL: z.string().min(1),
});
```

Application startup should fail if configuration is invalid.

---

# Type Inference

Always infer types from schemas.

Good:

```ts
export type CreateStudentInput = z.infer<typeof createStudentSchema>;
```

Bad:

```ts
type CreateStudentInput = {
  ...
};
```

when a schema already exists.

---

# Validation Middleware

Validation should be centralized through middleware.

Example:

```txt
validateBody()

validateQuery()

validateParams()
```

Controllers should not invoke Zod directly.

---

# Error Handling

Validation failures should return:

```json
{
  "success": false,
  "message": "Validation failed",
  "code": "VALIDATION_ERROR"
}
```

Validation errors should integrate with the global error handler.

---

# Input Sanitization

Prefer transforming data during validation.

Examples:

```ts
z.string().trim();

z.coerce.number();

z.coerce.date();
```

Normalize data as early as possible.

---

# Pagination Validation

Pagination parameters should be standardized.

Example:

```ts
page: z.coerce.number().min(1).default(1);

pageSize: z.coerce.number().min(1).max(100).default(20);
```

Maximum page size should be enforced.

---

# Search Validation

Search parameters should be constrained.

Example:

```ts
search: z.string().trim().max(100).optional();
```

Prevent unbounded input.

---

# Sorting Validation

Restrict sortable fields.

Example:

```ts
sortBy: z.enum(["name", "createdAt", "updatedAt"]);

sortOrder: z.enum(["asc", "desc"]);
```

Never trust arbitrary sort fields.

---

# Enum Validation

Prefer Zod enums.

Example:

```ts
status: z.enum(["ACTIVE", "INACTIVE"]);
```

Avoid free-form strings when values are known.

---

# File Upload Validation

Validate:

- File Type
- File Size
- Upload Limits

Do not trust client-provided metadata.

---

# Cross-Field Validation

Use Zod refinement when fields depend on one another.

Example:

```ts
.refine(...)
```

Keep validation logic within schemas when appropriate.

---

# Business Rule Validation

Do not place business rules inside Zod schemas.

Good:

```txt
Schema
↓
Email format
```

Good:

```txt
Service
↓
Email uniqueness
```

Business rules belong in services.

---

# Shared Validation

Only move schemas into shared locations when used by multiple modules.

Default location:

```txt
Owning Module
```

Avoid premature abstraction.

---

# AI Agent Rules

Before creating validation:

1. Search existing schemas.
2. Reuse validation patterns.
3. Infer types from schemas.
4. Use middleware-based validation.
5. Follow naming conventions.

Never:

- Manually validate inside controllers.
- Duplicate schema definitions.
- Use additional validation libraries.
- Trust unvalidated input.

Always:

- Use Zod.
- Validate before controllers.
- Infer types from schemas.
- Follow standard error handling.
