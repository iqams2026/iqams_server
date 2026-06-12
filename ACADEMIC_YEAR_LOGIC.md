# Academic Year Feature Logic

## Purpose

The IQAC dashboard has an Academic Year tab where the IQAC cell selects the institution's current academic year. The selected current academic year is stored as `CAY`, and the previous nine academic years are generated automatically as `CAYm1` through `CAYm9`.

## Database

The Prisma model is `AcademicYear`, mapped to the database table named `Academic Year`.

Stored fields:

- `Current Year`: symbolic year name, such as `CAY`, `CAYm1`, ..., `CAYm9`.
- `Current Academic Year`: academic year value, such as `2025-26`.
- `institutionId`: scopes the rows to the IQAC user's institution.
- Audit fields: `createdAt`, `updatedAt`, `deletedAt`, `createdById`, `updatedById`.

Only one row per institution can exist for each symbolic year and academic year value.

## Schema Joins

`AcademicYear` is connected to the rest of the Prisma schema as the academic-year anchor.

- `Institution` owns many `AcademicYear` rows through `Institution.academicYears`.
- Operational and academic tables include optional `academicYearId` foreign keys.
- The foreign keys are optional so existing rows and current create flows continue to work.
- Each `academicYearId` is indexed for filtering and reporting joins.

This lets future screens filter records by `CAY`, `CAYm1`, ..., `CAYm9` without duplicating academic-year text in every feature.

## Year Generation

When IQAC saves a current academic year:

1. The backend validates the value in `YYYY-YY` format.
2. The year must be consecutive, for example `2025-26`.
3. The backend generates ten rows:
   - `CAY`: selected current academic year.
   - `CAYm1`: one year before CAY.
   - Continues through `CAYm9`.
4. Existing rows for the institution are upserted by symbolic name.
5. Rows outside the `CAY` to `CAYm9` window are soft-deleted.

Example for `2025-26`:

| Current Year | Current Academic Year |
| --- | --- |
| CAY | 2025-26 |
| CAYm1 | 2024-25 |
| CAYm2 | 2023-24 |
| CAYm3 | 2022-23 |
| CAYm4 | 2021-22 |
| CAYm5 | 2020-21 |
| CAYm6 | 2019-20 |
| CAYm7 | 2018-19 |
| CAYm8 | 2017-18 |
| CAYm9 | 2016-17 |

## API

Base path: `/api/v1/academic-years`

- `GET /`: returns the current institution's active academic-year rows.
- `PUT /current`: accepts `{ "currentAcademicYear": "2025-26" }` and regenerates `CAY` through `CAYm9`.

Both routes require an authenticated `IQAC` user with an institution scope.

## Frontend

The IQAC sidebar includes `Academic Year`, linked to `/academic-year`.

The page shows:

- A form to save the current academic year.
- A highlighted `CAY` card.
- A table with `Current Year`, `Current Academic Year`, and status.

The browser sends only the selected current academic year. The backend owns generation so every client gets the same `CAY` to `CAYm9` sequence.
