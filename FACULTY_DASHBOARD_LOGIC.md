# Faculty Dashboard Logic

## Purpose

The Faculty dashboard gives faculty users a dedicated landing page after
sign-in. It is separate from Administrator, IQAC, and HOD dashboards and is
focused on the faculty member's own course, evidence, outcome, and assessment
work.

## Route

- Client route: `/faculty-dashboard`
- Page file: `client/src/app/faculty-dashboard/page.tsx`
- Shared shell: `client/src/components/shared/faculty-shell.tsx`

## Access Rules

The page uses the NextAuth server session.

- No session: redirect to `/login`
- `ADMINISTRATOR`: redirect to `/dashboard`
- `IQAC`: redirect to `/iqac-dashboard`
- `HOD`: redirect to `/hod-dashboard`
- `FACULTY`: allow access to `/faculty-dashboard`
- Other roles: redirect to `/login`

The login form sends `FACULTY` users to `/faculty-dashboard` after successful
sign-in.

## Current UI Sections

The first version follows the static dashboard-data pattern used by the Admin,
IQAC, and HOD dashboards.

- Metric cards:
  - Assigned Courses
  - CO Completion
  - Evidence Tasks
  - Assessment Status
- Course Workbench
- Today panel
- Evidence Worklist
- Faculty Focus action list

## Navigation

The Faculty shell includes faculty-oriented navigation placeholders:

- Dashboard
- My Courses
- Course File
- Evidence
- Assessments
- Reports

`/faculty-dashboard`, `/my-courses`, and `/course-file` are implemented. The
remaining links are ready for future feature pages.

## My Courses

Faculty users can open the sidebar My Courses section to see courses assigned
to their linked faculty profile by the HOD.

### Route

- Client route: `/my-courses`
- Page file: `client/src/app/my-courses/page.tsx`
- Feature folder: `client/src/features/courses`

### Backend API

- `GET /api/v1/courses/my`

The endpoint is protected by:

- `requireAuth`
- `requireRole("FACULTY")`

The service derives the faculty scope from the signed-in user's linked
`User.facultyId` and returns courses where `Course.facultyId` matches that
faculty record.

## Course File

Faculty users can open the sidebar Course File section to select one of their
assigned courses and fill course-file records as grouped cards.

### Route

- Client route: `/course-file`
- Page file: `client/src/app/course-file/page.tsx`
- Feature folder: `client/src/features/course-files`

### Backend API

- Router mount: `/api/v1/course-files`
- Module folder: `server/src/modules/course-files`
- `GET /api/v1/course-files?courseId=...`
- `PUT /api/v1/course-files`

The endpoint is protected by:

- `requireAuth`
- `requireRole("FACULTY")`

The service verifies the selected course is assigned to the signed-in faculty
before reading or saving a `CourseFile` record.

### Course File UI Flow

The Course File page renders four top-level cards:

- Course Design
- Outcomes and Syllabus
- Teaching Records
- Assessment and Results

Clicking a top-level card opens a modal. Inside the modal, each schema-backed
attribute is shown as its own card. Clicking an attribute card opens that
individual input area.

### Course Outcomes

The `Course Outcomes` attribute under `Outcomes and Syllabus` uses the existing
`CourseOutcome` model instead of storing CO rows as text in `CourseFile`.

Course outcomes are managed through:

- `GET /api/v1/course-files/outcomes?courseId=...`
- `POST /api/v1/course-files/outcomes`
- `PATCH /api/v1/course-files/outcomes/:id`
- `DELETE /api/v1/course-files/outcomes/:id`

Each row is displayed as `CO1`, `CO2`, etc. using `CourseOutcome.code`.
Faculty can add, edit, update, and delete CO rows for courses assigned to their
faculty profile. Bloom's taxonomy is selected from a dropdown and stored on the
course outcome row.

## Workflow

1. A HOD creates a faculty account from the HOD Faculty section.
2. The backend creates a linked `User` row with role `FACULTY`.
3. The faculty user signs in from `/login` with role `FACULTY`.
4. The credentials login API validates email, password, and selected role.
5. NextAuth stores the user role and backend API token in the JWT session.
6. The client redirects the signed-in faculty user to `/faculty-dashboard`.
7. The dashboard server component validates the session role before rendering.
8. The Faculty shell renders role-specific navigation and a sign-out action.
9. The dashboard shows course, outcome, evidence, and assessment work areas.

## Future Backend Integration

The first version uses static dashboard data because faculty-scoped reporting
APIs do not exist yet. When backend endpoints are added, this page should fetch
values based on the signed-in user's `facultyId` and `institutionId`.

Useful future API areas:

- Faculty profile and department context
- Assigned course list
- CO/PO mapping progress
- Evidence upload queue
- Assessment completion status
- Faculty report exports

## Files Changed

- `client/src/app/faculty-dashboard/page.tsx`
- `client/src/app/course-file/page.tsx`
- `client/src/app/my-courses/page.tsx`
- `client/src/components/shared/faculty-shell.tsx`
- `client/src/features/course-files`
- `client/src/features/courses`
- `client/src/features/auth/components/login-form.tsx`
- `client/src/app/dashboard/page.tsx`
- `client/src/app/iqac-dashboard/page.tsx`
- `client/src/app/hod-dashboard/page.tsx`
- `client/src/app/faculty/page.tsx`
