# EduTrack database design (school API)

> **Scope:** School/EduTrack domain only. `EduTrackDbContext` maps its tables to PostgreSQL schema `edutrack`; its migrations are in `Backend/EduTrack-api/EduTrack-api/Data/School/Migrations`, with `__EFMigrationsHistory` also in `edutrack`. The context can connect to the same database or a different database from other systems; the connection string determines that. Portfolio SQL is documented separately in [`../README.md`](../README.md).

## Entities (summary)

| Entity (Edt*) | Table | Purpose |
|---|---|---|
| `EdtUser` | `edt_users` | Users: ADMIN, TEACHER, STUDENT, PARENT (`Role` string). PARENT has `ChildId` -> STUDENT (nullable self-FK). |
| `EdtClass` | `edt_classes` | Class/group with `Name`, `Filiere` (from frontend `Klass`). |
| `EdtSubject` | `edt_subjects` | Subject with `Coef`, `Semester` (1|2), `TeacherId` (TEACHER). |
| `EdtGrade` | `edt_grades` | Grade per (Student, Subject, Type) with `Type` in {`DS`,`TP`,`Examen`} (frontend `EvalType`), `Value` 0–20 (numeric). |
| `EdtAbsence` | `edt_absences` | Absence/retard record; no unique constraint on `(StudentId,SubjectId,Date)`. |
| `EdtNotification` | `edt_notifications` | In-app notifications scoped to `UserId`. |
| `EdtTimetableSession` | `edt_timetable_sessions` | Timetable cell: class + subject + teacher + `Day` (0–5) + `Slot` (0–3) + `Room`. |
| `EdtSetting` | `edt_settings` | Settings row (`Threshold`, default 5); the database does not enforce a single row. |
| `EdtRefreshToken` | `edt_refresh_tokens` | Hashed refresh tokens, rotation + reuse detection fields. |

## Relationships (table)

| From | To | Cardinality | FK | On delete |
|---|---|---|---|---|
| `edt_users.ClassId` | `edt_classes.Id` | N:1 (students in class) | `ClassId` | SetNull |
| `edt_users.ChildId` | `edt_users.Id` (self) | PARENT → STUDENT | `ChildId` | SetNull (validated in app: only PARENT may set to a STUDENT) |
| `edt_subjects.TeacherId` | `edt_users.Id` | N:1 | `TeacherId` | Restrict |
| `edt_grades.StudentId` | `edt_users.Id` | N:1 | `StudentId` | Cascade |
| `edt_grades.SubjectId` | `edt_subjects.Id` | N:1 | `SubjectId` | Cascade |
| `edt_absences.StudentId` | `edt_users.Id` | N:1 | `StudentId` | Cascade |
| `edt_absences.SubjectId` | `edt_subjects.Id` | N:1 | `SubjectId` | Cascade |
| `edt_notifications.UserId` | `edt_users.Id` | N:1 | `UserId` | Cascade |
| `edt_timetable_sessions.ClassId` | `edt_classes.Id` | N:1 | `ClassId` | Cascade |
| `edt_timetable_sessions.SubjectId` | `edt_subjects.Id` | N:1 | `SubjectId` | Cascade |
| `edt_timetable_sessions.TeacherId` | `edt_users.Id` | N:1 | `TeacherId` | Restrict |
| `edt_refresh_tokens.UserId` | `edt_users.Id` | N:1 | `UserId` | Cascade |

## Mermaid ERD

```mermaid
erDiagram
  EDT_CLASSES ||--o{ EDT_USERS : has_students
  EDT_USERS ||--o{ EDT_USERS : parent_child
  EDT_USERS ||--o{ EDT_SUBJECTS : teaches
  EDT_SUBJECTS ||--o{ EDT_GRADES : has_grades
  EDT_USERS ||--o{ EDT_GRADES : has_grades
  EDT_SUBJECTS ||--o{ EDT_ABSENCES : has_absences
  EDT_USERS ||--o{ EDT_ABSENCES : has_absences
  EDT_USERS ||--o{ EDT_NOTIFICATIONS : receives
  EDT_CLASSES ||--o{ EDT_TIMETABLE_SESSIONS : has_sessions
  EDT_SUBJECTS ||--o{ EDT_TIMETABLE_SESSIONS : used_in
  EDT_USERS ||--o{ EDT_TIMETABLE_SESSIONS : teaches
  EDT_USERS ||--o{ EDT_REFRESH_TOKENS : has_tokens

  EDT_CLASSES {
    uuid id PK
    string name
    string filiere
  }
  EDT_USERS {
    uuid id PK
    string name
    string email UK
    string password_hash
    string role
    bool is_active
    uuid class_id FK
    uuid child_id FK
  }
  EDT_SUBJECTS {
    uuid id PK
    string name
    numeric coef
    int semester
    uuid teacher_id FK
  }
  EDT_GRADES {
    uuid id PK
    uuid student_id FK
    uuid subject_id FK
    string type
    numeric value
  }
  EDT_ABSENCES {
    uuid id PK
    uuid student_id FK
    uuid subject_id FK
    date date
    string kind
    string status
    text reason
  }
```

## State diagrams

### Absence status (`EdtAbsence.Status`)
- The EF model persists enum names: `NonJustifiee`, `EnAttente`, and `Justifiee` (`EdtAbsenceStatus`). Any API/frontend labels are a separate serialization or presentation concern.
- Transitions (mirrors `attendance.service.ts`): record creates rows with status `non justifiée` (for marks Absent/Retard). `decide(id,true)` → `justifiée`, `decide(id,false)` → `non justifiée`. Student `submitJustification` sets status `en attente` and sets `reason`.

```mermaid
stateDiagram-v2
  [*] --> NonJustifiee : record (Absent/Retard)
  NonJustifiee --> EnAttente : submit justification (student)
  EnAttente --> Justifiee : decide approved
  EnAttente --> NonJustifiee : decide rejected
```

### Refresh token lifecycle (high level)
- Created at login/refresh issuance (hashed). `RevokedAtUtc` set on logout/rotation/reuse detection. Reuse of a revoked/old token should revoke the token chain/session (inferred). Access token lifetime is **15 minutes** (application config).

## Table columns (from EF configurations)

### `edutrack.edt_users`
| Column | Type (logical) | Notes |
|---|---|---|
| Id | uuid PK | |
| Name | varchar(200) | required |
| Email | varchar(320) | required, unique |
| PasswordHash | text | required |
| Role | varchar(20) | `ADMIN|TEACHER|STUDENT|PARENT` |
| IsActive | bool | default true |
| ClassId | uuid nullable | FK → edt_classes, SetNull |
| ChildId | uuid nullable | FK → edt_users (self), SetNull; only for PARENT pointing to STUDENT (app-validated) |
| CreatedAt | timestamptz | |
| UpdatedAt | timestamptz | |

### `edutrack.edt_classes`
| Column | Type | Notes |
|---|---|---|
| Id | uuid PK | |
| Name | varchar(120) | required |
| Filiere | varchar(120) | required |
| CreatedAt/UpdatedAt | timestamptz | |

### `edutrack.edt_subjects`
| Column | Type | Notes |
|---|---|---|
| Id | uuid PK | |
| Name | varchar(200) | required |
| Coef | numeric(6,2) | required |
| Semester | int | 1 or 2 (app-validated) |
| TeacherId | uuid | FK → edt_users, Restrict |
| CreatedAt/UpdatedAt | timestamptz | |

### `edutrack.edt_grades`
| Column | Type | Notes |
|---|---|---|
| Id | uuid PK | |
| StudentId | uuid | FK → edt_users, Cascade |
| SubjectId | uuid | FK → edt_subjects, Cascade |
| Type | varchar(20) | **exact frontend `EvalType`**: `DS`, `TP`, `Examen` (`src/lib/grades.ts`) |
| Value | numeric(5,2) | 0–20 validated by app (`isValidGrade`) |
| CreatedAt/UpdatedAt | timestamptz | |
| Unique | (StudentId, SubjectId, Type) | matches bulk save semantics in `grades.service.ts` (replace set for class+subject+type then insert non-null) |

### `edutrack.edt_absences`
| Column | Type | Notes |
|---|---|---|
| Id | uuid PK | |
| StudentId | uuid | FK → edt_users, Cascade |
| SubjectId | uuid | FK → edt_subjects, Cascade |
| Date | date | |
| Kind | varchar(20) | `Absent` \| `Retard` |
| Status | varchar(30) | `non justifiée` \| `en attente` \| `justifiée` |
| Reason | varchar(2000) nullable | |
| CreatedAt/UpdatedAt | timestamptz | |
| **No unique index** on (StudentId,SubjectId,Date) | — | Mirrors `attendance.service.record`: it **appends** new absence rows for non-`Présent` marks and does **not** delete/merge existing rows for the same triple. A future “upsert” behavior would require product decision + migration. |

### `edutrack.edt_notifications`
| Column | Type | Notes |
|---|---|---|
| Id | uuid PK | |
| UserId | uuid | FK → edt_users, Cascade |
| Title | varchar(300) | |
| Date | timestamptz | |
| Read | bool | |
| Index | (UserId, Date) | |

### `edutrack.edt_timetable_sessions`
| Column | Type | Notes |
|---|---|---|
| Id | uuid PK | |
| ClassId | uuid | FK → edt_classes, Cascade |
| SubjectId | uuid | FK → edt_subjects, Cascade |
| TeacherId | uuid | FK → edt_users, Restrict |
| Day | int | **0..5** = `DAYS` index: Lundi, Mardi, Mercredi, Jeudi, Vendredi, Samedi (`src/data/timetable.ts`) |
| Slot | int | **0..3** = `SLOTS` index: `08:30–10:30`, `10:45–12:45`, `14:00–16:00`, `16:15–18:15` |
| Room | varchar(80) | |
| CreatedAt/UpdatedAt | timestamptz | |

### `edutrack.edt_settings`
| Column | Type | Notes |
|---|---|---|
| Id | uuid PK | |
| Threshold | int | default 5 (client clamps UI to >=1 via `settings.service.setThreshold`) |
| CreatedAt/UpdatedAt | timestamptz | |

### `edutrack.edt_refresh_tokens`
| Column | Type | Notes |
|---|---|---|
| Id | uuid PK | |
| UserId | uuid | FK → edt_users, Cascade |
| TokenHash | varchar(512) | unique |
| ExpiresAtUtc | timestamptz | |
| CreatedAtUtc | timestamptz | |
| RevokedAtUtc | timestamptz nullable | |
| ReplacedByTokenHash | text nullable | rotation chain |
| CreatedByIp | text? nullable | optional (not required by frontend) |

## Design decisions
- **Keys:** UUIDs (`Guid`) for all EduTrack entities (matches frontend string ids in practice).
- **Schema:** `edutrack` only; history table `__EFMigrationsHistory` in `edutrack`.
- **Enums stored as strings** for `Role`, `Kind`, `Status`. Persisted values are the C# enum names (for example `NonJustifiee`), not localized display labels.
- **Timetable:** `Day`/`Slot` are integer indexes matching `timetable.ts` exactly (avoid locale string drift). `Room` stored as string.
- **Grades:** unique `(StudentId,SubjectId,Type)` enforces one row per triple; bulk save in frontend replaces that set for the class — API should mirror that behavior.
- **Absences:** no unique index (see above). Multiple records possible for same student/subject/date (matches current local append behavior).
- **Soft delete:** not used (frontend uses hard remove in several places). Can be added later if needed.
- **Audit:** `CreatedAt`/`UpdatedAt` on most tables (UTC). Refresh tokens use `CreatedAtUtc`/`ExpiresAtUtc` naming per implementation.
- **Time zones:** timestamps UTC; `EdtAbsence.Date` is calendar date (`date`).
- **PARENT:** `ChildId` is a nullable self-reference. The FK does not enforce that the owner is a PARENT or the referenced user is a STUDENT; enforce those rules in application logic if required.

## Database Constraints And Application Rules

The migration enforces primary keys, foreign keys, configured delete behavior,
the unique user email, unique refresh-token hash, and unique grade key
`(StudentId, SubjectId, Type)`. It also creates the indexes listed in the
column reference and migration SQL.

The migration does not add check constraints for role-specific relationships,
grade range, semester range, absence status/kind, or timetable day/slot range.
Those are domain-level expectations, not guarantees provided by this schema.
There is also no uniqueness constraint for a settings singleton, timetable
cell, or absence date tuple. Do not rely on those properties being enforced by
PostgreSQL.

## Connection And Migration Workflow

At runtime, `AddEduTrackDataAccess` requires either
`ConnectionStrings:EduTrack` or `ConnectionStrings:DefaultConnection`. In
environment variables, use `ConnectionStrings__EduTrack` (recommended) or
`ConnectionStrings__DefaultConnection`. The checked-in `appsettings.json`
currently defines `PortfolioDb`, which is not one of the keys this context
reads. Configure the EduTrack connection explicitly; do not rely on the
design-time factory's local development fallback for a deployed environment.

From the repository root, create a migration after changing the entities or
their EF configurations:

```sh
dotnet ef migrations add <MigrationName> --context EduTrackDbContext \
  --project Backend/EduTrack-api/EduTrack-api \
  --startup-project Backend/EduTrack-api/EduTrack-api \
  --output-dir Data/School/Migrations
```

Review the generated migration, then regenerate the idempotent SQL artifact:

```sh
dotnet ef migrations script --idempotent --context EduTrackDbContext \
  --project Backend/EduTrack-api/EduTrack-api \
  --startup-project Backend/EduTrack-api/EduTrack-api \
  --output Docs/Database/EduTrack/migrations/EduTrack_<MigrationName>.sql
```

For deployment, apply migrations using the configured connection and the
project's normal release process. Back up the target database and inspect the
SQL before applying schema changes outside development. Keep generated SQL in
sync with the EF migration; the SQL file is an artifact, not the model source
of truth.

## Screen-to-table coverage (from frontend routes/services)
| UI area (route/service) | Tables |
|---|---|
| Login/session, users admin (`utilisateurs`, auth) | `edt_users`, `edt_refresh_tokens`, `edt_settings?` not directly |
| Classes list (`classes.service`) | `edt_classes` |
| Subjects (`matieres`) | `edt_subjects`, `edt_users` (teachers) |
| Grades entry/list (`notes`, `mes-notes`) | `edt_grades`, `edt_subjects`, `edt_users`, `edt_classes` |
| Attendance (`appel`, `mes-absences`, `analyse-absences`) | `edt_absences`, `edt_users`, `edt_subjects`, `edt_classes`, `edt_settings` (threshold via API/config usage) |
| Notifications | `edt_notifications` |
| Timetable (`emploi-du-temps`) | `edt_timetable_sessions`, `edt_classes`, `edt_subjects`, `edt_users` |
| Dashboard/analytics | aggregates over above + `edt_settings.Threshold` |

## Migration artifacts
- Migrations folder: `Backend/EduTrack-api/EduTrack-api/Data/School/Migrations`
- Idempotent SQL: `Docs/Database/EduTrack/migrations/EduTrack_InitialCreate.sql` (generated via `dotnet ef migrations script --context EduTrackDbContext --idempotent`)
