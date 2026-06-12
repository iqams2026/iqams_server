# IQAC Department and HOD Management Logic

## Overview

IQAC users manage institution-owned departments and HOD accounts from the IQAC
sidebar. Both features are scoped by the logged-in IQAC user's
`User.institutionId`.

If an IQAC user does not have `institutionId`, the backend rejects department
and HOD management requests with:

```txt
403 IQAC_INSTITUTION_SCOPE_REQUIRED
```

## Shared Authentication Flow

1. The user signs in through the client login page.
2. The backend validates credentials from the `User` table.
3. The backend creates an API token containing:
   - `id`
   - `role`
   - `institutionId`
4. The client stores the token in the NextAuth session.
5. `client/src/lib/api-client.ts` attaches the token as:

```txt
Authorization: Bearer <apiAccessToken>
```

All protected IQAC API calls go through this centralized Axios client.

## Sidebar and Routes

The IQAC shell lives at:

```txt
client/src/components/shared/iqac-shell.tsx
```

IQAC navigation includes:

- Dashboard: `/iqac-dashboard`
- Departments: `/departments`
- HOD: `/hods`
- SAR Review
- Evidence Queue
- Compliance

The `/departments` and `/hods` pages check the NextAuth session and allow only
users with role `IQAC`.

## Department Management Logic

### Database

Departments use the existing Prisma `Department` model:

```txt
Department
- id
- institutionId
- name
- createdAt
- updatedAt
- deletedAt
- createdById
- updatedById
```

Important constraint:

```txt
@@unique([institutionId, name])
```

This means department names must be unique inside one institution.

### Backend

Backend module:

```txt
server/src/modules/departments
```

Endpoints:

```txt
GET    /api/v1/departments
GET    /api/v1/departments/options
POST   /api/v1/departments
PATCH  /api/v1/departments/:id
DELETE /api/v1/departments/:id
```

Rules:

- Routes require authentication.
- Routes require role `IQAC`.
- List/create/update/delete are scoped to `req.user.institutionId`.
- Create and update reject duplicate names in the same institution.
- Delete is a soft delete using `deletedAt`.
- Delete is blocked if the department has active programs, faculty, or events.

### Client

Client feature:

```txt
client/src/features/departments
```

Flow:

```txt
DepartmentsPage
-> DepartmentForm / DepartmentTable
-> feature hooks
-> department.service.ts
-> api-client.ts
-> backend API
```

TanStack Query keys:

```txt
["departments"]
["department-options"]
```

Mutations invalidate department lists and HOD department options so HOD forms see
updated department names.

## HOD Management Logic

### Database

HOD creation uses both `Faculty` and `User`.

Faculty fields:

```txt
designation = HOD
departmentId = selected department
employeeCode
fullName
phone
email
address
```

User fields:

```txt
role = HOD
facultyId = created faculty id
institutionId = IQAC user's institutionId
email = HOD email
fullName = HOD name
passwordHash = hashed password
```

The HOD login account is linked to the faculty profile through
`User.facultyId`.

### Backend

Backend module:

```txt
server/src/modules/hods
```

Endpoints:

```txt
GET   /api/v1/hods
GET   /api/v1/hods/departments
POST  /api/v1/hods
PATCH /api/v1/hods/:id
PATCH /api/v1/hods/:id/status
```

Rules:

- Routes require authentication.
- Routes require role `IQAC`.
- All reads and writes are scoped to the IQAC user's institution.
- The selected department must belong to the same institution.
- HOD email must be unique across `User` and `Faculty`.
- Employee code must be unique across `Faculty`.
- Create runs in a Prisma transaction so the faculty and user are created
  together.
- Status updates change `User.isActive`; the faculty record is preserved.

### Client

Client feature:

```txt
client/src/features/hods
```

Flow:

```txt
HodsPage
-> HodForm / HodTable
-> feature hooks
-> hod.service.ts
-> api-client.ts
-> backend API
```

TanStack Query keys:

```txt
["hods"]
["hod-departments"]
```

HOD form fields:

- Department
- Full Name
- Employee Code
- Email
- Phone
- Address
- Password
- Confirm Password

The Password and Confirm Password fields use the shared eye-button password input so IQAC users can show or hide values while creating a HOD account.

HOD table actions:

- Edit profile
- Activate or deactivate login

## Validation and Error Handling

Backend validation uses Zod schemas before controllers.

Frontend forms use:

```txt
React Hook Form
Zod
@hookform/resolvers/zod
```

Services throw API errors. Hooks expose mutation/query errors. Components show
user-friendly messages for authentication, authorization, duplicate data, and
delete conflicts.

## Verification

Server:

```bash
cd server
npm run build
```

Client:

```bash
cd client
npm run lint
npm run build
```
