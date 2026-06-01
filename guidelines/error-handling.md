# Error Handling Guidelines

## Purpose

This document defines error handling standards for the IQAMS backend.

The goals are:

- Consistency
- Predictability
- Maintainability
- Frontend Compatibility
- Observability

All application errors must follow these standards.

---

# Core Principles

The application uses:

- Structured Error Classes
- Global Error Middleware
- Standard Error Responses

Errors should be handled centrally.

Avoid ad-hoc error handling.

---

# Error Flow

All errors follow:

```txt
Request
↓
Route
↓
Controller
↓
Service
↓
Repository
↓
Error Thrown
↓
Global Error Middleware
↓
API Response
```

Errors should never bypass the global handler.

---

# Responsibility Overview

## Controllers

Controllers should:

- Call services
- Return successful responses

Controllers should not:

- Build error responses
- Catch business exceptions unnecessarily

---

## Services

Services are responsible for:

- Detecting business failures
- Throwing application errors

Example:

```txt
Student Not Found
↓
Throw NotFoundError
```

---

## Repositories

Repositories may throw:

- Database Errors
- Constraint Errors
- Connection Errors

Repositories should not:

- Return HTTP responses
- Contain HTTP status logic

---

# Error Hierarchy

All application errors should inherit from:

```txt
AppError
```

Example structure:

```txt
common/
└── errors/
    ├── app-error.ts
    ├── validation-error.ts
    ├── unauthorized-error.ts
    ├── forbidden-error.ts
    ├── not-found-error.ts
    ├── conflict-error.ts
    └── internal-server-error.ts
```

---

# Base Error

Every application error should contain:

```txt
message
code
statusCode
```

Example:

```txt
Student not found

STUDENT_NOT_FOUND

404
```

---

# Error Codes

Error codes should be stable.

Good:

```txt
STUDENT_NOT_FOUND

FACULTY_NOT_FOUND

PERMISSION_DENIED

ACCREDITATION_ALREADY_APPROVED
```

Avoid:

```txt
ERROR_1

UNKNOWN_ERROR

FAILURE
```

Error codes should communicate meaning.

---

# Validation Errors

Validation failures should use:

```txt
VALIDATION_ERROR
```

HTTP Status:

```txt
422 Unprocessable Entity
```

Response:

```json
{
  "success": false,
  "message": "Validation failed",
  "code": "VALIDATION_ERROR"
}
```

---

# Authentication Errors

Use:

```txt
UNAUTHORIZED
```

HTTP Status:

```txt
401 Unauthorized
```

Example:

```json
{
  "success": false,
  "message": "Authentication required",
  "code": "UNAUTHORIZED"
}
```

---

# Authorization Errors

Use:

```txt
FORBIDDEN
```

HTTP Status:

```txt
403 Forbidden
```

Example:

```json
{
  "success": false,
  "message": "Insufficient permissions",
  "code": "FORBIDDEN"
}
```

---

# Resource Not Found Errors

Use:

```txt
NOT_FOUND
```

or resource-specific codes.

Examples:

```txt
STUDENT_NOT_FOUND

FACULTY_NOT_FOUND

USER_NOT_FOUND
```

HTTP Status:

```txt
404 Not Found
```

---

# Conflict Errors

Use when an operation cannot proceed due to current state.

Examples:

```txt
EMAIL_ALREADY_EXISTS

ROLE_ALREADY_EXISTS

ACCREDITATION_ALREADY_APPROVED
```

HTTP Status:

```txt
409 Conflict
```

---

# Internal Server Errors

Unexpected failures should become:

```txt
INTERNAL_SERVER_ERROR
```

HTTP Status:

```txt
500 Internal Server Error
```

Never expose internal implementation details.

Bad:

```json
{
  "message": "Prisma failed on line 123"
}
```

Good:

```json
{
  "success": false,
  "message": "An unexpected error occurred",
  "code": "INTERNAL_SERVER_ERROR"
}
```

---

# Standard Error Response

All errors must use:

```json
{
  "success": false,
  "message": "Error message",
  "code": "ERROR_CODE"
}
```

Optional:

```json
{
  "success": false,
  "message": "Validation failed",
  "code": "VALIDATION_ERROR",
  "details": []
}
```

for validation errors.

---

# Error Logging

All unhandled errors should be logged.

Use:

```txt
Pino
```

Do not use:

```txt
console.error()
```

for application error logging.

---

# Logging Rules

Expected business errors:

```txt
Not Found

Validation Failed

Permission Denied
```

may be logged as:

```txt
warn
```

Unexpected failures:

```txt
Database Failure

Unhandled Exceptions

Infrastructure Failures
```

should be logged as:

```txt
error
```

---

# Async Error Handling

Avoid repetitive:

```txt
try/catch
```

inside every controller.

Use centralized async error handling patterns.

Controllers should remain thin.

---

# Error Translation

Services may translate lower-level failures.

Example:

```txt
Prisma Unique Constraint
↓
EMAIL_ALREADY_EXISTS
```

Business-friendly errors should reach the API layer.

---

# Database Error Handling

Database-specific errors should not leak to clients.

Bad:

```json
{
  "message": "Unique constraint failed on User_email_key"
}
```

Good:

```json
{
  "success": false,
  "message": "Email already exists",
  "code": "EMAIL_ALREADY_EXISTS"
}
```

---

# Audit Logging

Authorization and workflow failures may be audited.

Examples:

```txt
Accreditation Approval Denied

Permission Escalation Attempt

Unauthorized Access Attempt
```

when appropriate.

---

# OpenAPI Compatibility

Error responses should be documented in OpenAPI.

Common responses:

```txt
401

403

404

409

422

500
```

should be consistently represented.

---

# Frontend Expectations

Frontend code should be able to assume:

```txt
success
message
code
```

exist for all errors.

This allows consistent handling with:

- TanStack Query
- Toast Notifications
- Forms
- Error Pages

---

# AI Agent Rules

Before creating errors:

1. Reuse existing error classes.
2. Reuse existing error codes.
3. Follow HTTP status conventions.
4. Use structured errors.
5. Log unexpected failures.

Never:

- Return ad-hoc error shapes.
- Expose internal exceptions.
- Throw generic Error when a domain error exists.
- Handle errors inconsistently.

Always:

- Use AppError hierarchy.
- Use global error middleware.
- Use stable error codes.
- Follow the standard response format.
