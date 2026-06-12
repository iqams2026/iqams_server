# HOD Dashboard Logic

## Purpose

The HOD dashboard gives department HOD users a dedicated landing page after
sign-in. It is separate from the Administrator and IQAC dashboards and is meant
for department-level accreditation work.

## Route

- Client route: `/hod-dashboard`
- Page file: `client/src/app/hod-dashboard/page.tsx`
- Shared shell: `client/src/components/shared/hod-shell.tsx`

## Access Rules

The page uses the NextAuth server session.

- No session: redirect to `/login`
- `ADMINISTRATOR`: redirect to `/dashboard`
- `IQAC`: redirect to `/iqac-dashboard`
- `HOD`: allow access to `/hod-dashboard`
- Other roles: redirect to `/login`

The login form now sends HOD users to `/hod-dashboard` after successful sign-in.

## Current UI Sections

The current dashboard follows the same static-data pattern used by the existing
Admin and IQAC dashboards.

- Metric cards:
  - Active Courses
  - CO/PO Coverage
  - Evidence Progress
  - Faculty Updates
- Department Evidence queue
- Today panel
- Outcome Health summary
- HOD Focus action list

## Navigation

The HOD shell includes department-oriented navigation placeholders:

- Dashboard
- Courses
- Outcomes
- Evidence
- Faculty
- SAR Drafts

The Courses link is implemented at `/department-courses`, and the Faculty link
is implemented at `/faculty`. The remaining links are ready for future feature
pages.

## Course Management and Assignment

HOD users can add courses for their assigned department and assign faculty
members from the same department from the sidebar Courses section. A faculty
member may be assigned to multiple courses, while each course has one current
assigned faculty owner.

### Route

- Client route: `/department-courses`
- Page file: `client/src/app/department-courses/page.tsx`
- Feature folder: `client/src/features/courses`

### Backend API

- Router mount: `/api/v1/courses`
- Module folder: `server/src/modules/courses`
- `GET /api/v1/courses`
- `GET /api/v1/courses/faculty-options`
- `POST /api/v1/courses`
- `PATCH /api/v1/courses/:id/faculty`

### Access Rules

The courses API is protected by:

- `requireAuth`
- `requireRole("HOD")`

The service derives the department from the signed-in HOD user's linked faculty
profile. HOD users do not choose a department or program while creating a
course. The backend creates the course under the HOD's assigned department and
only allows active faculty from that department to be assigned.

## Faculty Management

HOD users can manage faculty for their own department from the sidebar Faculty
section.

### Route

- Client route: `/faculty`
- Page file: `client/src/app/faculty/page.tsx`
- Feature folder: `client/src/features/faculty`

### Backend API

- Router mount: `/api/v1/faculty`
- Module folder: `server/src/modules/faculty`
- `GET /api/v1/faculty`
- `POST /api/v1/faculty/send-otp`
- `POST /api/v1/faculty/verify-otp`
- `POST /api/v1/faculty`

### Access Rules

The faculty API is protected by:

- `requireAuth`
- `requireRole("HOD")`

The service derives the department from the signed-in HOD user's linked faculty
profile. HOD users can only list and create faculty in their own department.

### Create Faculty Flow

When a HOD adds faculty:

1. The request is validated with Zod.
2. The HOD sends an email OTP to the faculty email.
3. The OTP is stored in the shared in-memory OTP cache.
4. The HOD verifies the OTP and receives a verification id.
5. The final create request includes `facultyOtpVerificationId`.
6. The backend checks the HOD has institution and department scope.
7. Email and employee code uniqueness are checked.
8. The verified OTP is consumed.
9. A `Faculty` row is created in the HOD's department.
10. A linked `User` row is created with role `FACULTY`.
11. The faculty user can sign in with role `FACULTY` and is redirected to
    `/faculty-dashboard`.

The HOD does not choose the department manually. This avoids cross-department
assignment from the frontend.

## Future Backend Integration

The first version uses static dashboard data because HOD-scoped reporting APIs
do not exist yet. When backend endpoints are added, this page should fetch
department-specific values based on the signed-in HOD user's `facultyId` and
`institutionId`.

Useful future API areas:

- HOD department profile
- Course list for the HOD department
- Course outcome and PO/PSO attainment status
- Evidence upload/review queue
- Faculty records in the HOD department
- SAR draft progress

## Files Changed

- `client/src/app/hod-dashboard/page.tsx`
- `client/src/app/department-courses/page.tsx`
- `client/src/app/faculty-dashboard/page.tsx`
- `client/src/app/faculty/page.tsx`
- `client/src/components/shared/faculty-shell.tsx`
- `client/src/components/shared/hod-shell.tsx`
- `client/src/features/courses`
- `client/src/features/faculty`
- `client/src/features/auth/components/login-form.tsx`
- `client/src/app/dashboard/page.tsx`
- `client/src/app/iqac-dashboard/page.tsx`
- `server/src/app.ts`
- `server/src/modules/faculty`
- `server/src/modules/courses`
