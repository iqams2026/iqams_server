# Authorization Guidelines

## Purpose

This document defines authentication and authorization standards for the IQAMS backend.

The goals are:

- Security
- Consistency
- Flexibility
- Maintainability

All access control must follow these standards.

---

# Core Principles

The application uses:

```txt
Auth.js
+
RBAC
+
Permissions
```

Authentication determines:

```txt
Who are you?
```

Authorization determines:

```txt
What can you do?
```

---

# Authentication Architecture

Authentication is handled by:

```txt
Auth.js
```

using:

```txt
Session
+
HttpOnly Cookies
```

The backend should never trust user identity information supplied by the frontend.

Identity must originate from the authenticated session.

---

# Authorization Architecture

The application uses:

```txt
Role Based Access Control (RBAC)
```

with:

```txt
Permissions
```

as the source of truth.

Structure:

```txt
User
↓
Role
↓
Permissions
```

---

# Source of Truth

Permissions are the source of truth.

Good:

```txt
students.create
```

Bad:

```txt
ADMIN
```

checks scattered throughout the application.

---

# Roles

Roles exist to group permissions.

Examples:

```txt
SUPER_ADMIN

COLLEGE_ADMIN

FACULTY

REVIEWER
```

Roles should not contain business logic.

Roles are permission bundles.

---

# Permission Naming Convention

Use:

```txt
resource.action
```

Pattern:

```txt
<resource>.<action>
```

Examples:

```txt
students.view

students.create

students.update

students.delete

faculty.view

faculty.create

faculty.update

faculty.delete

departments.view

departments.create

reports.view

reports.export

accreditation.submit

accreditation.review

accreditation.approve

accreditation.reject

users.manage

roles.manage

permissions.manage
```

---

# Permission Naming Rules

Use:

```txt
lowercase
dot notation
```

Avoid:

```txt
CreateStudent

STUDENT_CREATE

studentCreate
```

---

# Authorization Flow

Every protected request follows:

```txt
Request
↓
Authentication
↓
User Context
↓
Permission Check
↓
Controller
↓
Service
```

Authorization should occur before business logic executes.

---

# Permission Checks

Prefer:

```txt
requirePermission(
  "students.create"
)
```

Avoid:

```txt
requireRole(
  "COLLEGE_ADMIN"
)
```

Permissions should drive access decisions.

---

# Middleware-Based Authorization

Authorization should be implemented through middleware.

Examples:

```txt
requireAuth()

requirePermission()

requireAnyPermission()
```

Controllers should not manually perform permission checks.

---

# Route Protection

Protected routes should declare required permissions explicitly.

Example:

```txt
POST /students

Permission:
students.create
```

```txt
GET /students

Permission:
students.view
```

Authorization requirements should be visible at the route layer.

---

# Service-Level Authorization

Critical business actions may perform additional authorization checks.

Examples:

```txt
Approve Accreditation

Modify Permissions

Change Roles
```

Services may enforce business-specific security rules.

---

# Resource Ownership

Some resources may require ownership checks.

Example:

```txt
Faculty
↓
Can view own profile
```

Authorization may combine:

```txt
Permission
+
Ownership
```

when required.

---

# Permission Storage

Permissions should be persisted.

Permissions should not be hardcoded inside application logic.

Database-backed permissions are preferred.

---

# Role Storage

Roles should be persisted.

Role definitions should be manageable through administrative interfaces.

Avoid role definitions scattered across source code.

---

# Default Access Policy

Use:

```txt
Deny By Default
```

If access is not explicitly granted:

```txt
Access Denied
```

Never assume access should be granted.

---

# Sensitive Operations

The following operations require strict authorization:

```txt
Role Management

Permission Management

User Management

Accreditation Approval

Accreditation Rejection

Audit Log Access
```

These permissions should be assigned carefully.

---

# Super Admin

A Super Admin role may exist.

Its purpose is:

```txt
System Administration
```

Use sparingly.

Avoid bypassing authorization architecture for convenience.

---

# Audit Logging

Authorization-sensitive actions must generate audit logs.

Examples:

```txt
Role Changed

Permission Changed

User Disabled

Accreditation Approved

Accreditation Rejected
```

These actions should be traceable.

---

# Frontend Authorization

The frontend may use permissions for:

```txt
UI Visibility

Navigation

Button Visibility
```

However:

```txt
Backend Authorization
```

is always the source of truth.

Never trust frontend authorization decisions.

---

# API Authorization Responses

Unauthorized:

```json
{
  "success": false,
  "message": "Authentication required",
  "code": "UNAUTHORIZED"
}
```

Forbidden:

```json
{
  "success": false,
  "message": "Insufficient permissions",
  "code": "FORBIDDEN"
}
```

Use consistent response structures.

---

# Permission Constants

Permission names should be centralized.

Example:

```txt
common/
└── permissions/
```

Avoid duplicated permission strings throughout the application.

---

# AI Agent Rules

Before implementing authorization:

1. Identify required permissions.
2. Reuse existing permission patterns.
3. Use middleware-based authorization.
4. Follow permission naming conventions.
5. Follow deny-by-default principles.

Never:

- Hardcode role checks unnecessarily.
- Trust frontend authorization.
- Bypass permission checks.
- Scatter permission names across the codebase.

Always:

- Use permissions as the source of truth.
- Audit sensitive actions.
- Protect routes explicitly.
- Follow RBAC standards.
