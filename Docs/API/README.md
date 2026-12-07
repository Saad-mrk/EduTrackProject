# EduTrack API Documentation (Frontend-aligned)

## 1. Overview

- **Base URL (dev):** `VITE_API_BASE_URL` (default `/api` when unset). Examples: `http://localhost:5000/api`, `/api`.
- **Versioning:** Not present in current frontend code. Recommended: introduce `/api/v1/...` and migrate clients; this document defines the **target contract** inferred from the React frontend under `FrontEnd/Edu-Track/src/services/*` and `api-client.ts`.
- **Environments (inferred):**
  - **Local:** frontend dev server + backend on `http://localhost` with `VITE_API_BASE_URL` set accordingly.
  - **Staging/Production:** reverse-proxied `/api` or explicit host (configure per deployment).

**Source of truth for current client expectations:** `FrontEnd/Edu-Track/src/services/api-client.ts` (`API_BASE_URL`, `endpoints`), plus service modules (`auth.service.ts`, `users.service.ts`, `classes.service.ts`, `subjects.service.ts`, `grades.service.ts`, `attendance.service.ts`, `notifications.service.ts`, `timetable.service.ts`, `settings.service.ts`, `analytics.service.ts`). Backend currently exposes only a sample controller (`WeatherForecastController`); **no EduTrack controllers exist yet** (this document is a design/spec derived from frontend needs).

---

## 2. Authentication and Authorization

### Scheme (inferred)
- The frontend stores/reads a user session via local storage today (`local-database.ts` / `auth.service.ts`). The intended backend auth is **not implemented**; inferred: **JWT (Bearer)** or **session cookie**. This document assumes **JWT Bearer** for SPA clients unless you choose cookies:
  - `Authorization: Bearer <access_token>`
  - Optional refresh token flow (not present in frontend code) — **inferred** if session expiry handling is added later.

### Flows (inferred)
| Flow | Endpoint | Notes |
|------|----------|-------|
| Login | `POST /auth/login` | Returns authenticated user + token (inferred). |
| Session/WhoAmI | `GET /auth/session` | Returns current user if token valid; used to restore session. |
| Logout | `POST /auth/logout` | Invalidate server session/token (inferred). |

### Roles (from frontend models `seed.ts` / usage)
| Role | Typical UI areas | Notes |
|------|------------------|-------|
| `ADMIN` | Users, classes/subjects views (per routes), dashboard admin, notifications, settings, analytics, timetable | Full admin operations inferred. |
| `TEACHER` | Dashboard teacher, attendance (appel), grades (notes), timetable, subjects (list context), notifications | Scoped by assignments (teacherId/classId) — **inferred**. |
| `STUDENT` | Dashboard student, my grades, my absences, notifications, timetable view | Scoped to self — **inferred**. |

**Authorization matrix (summary):** see §6.

---

## 3. Conventions

### Response envelope (recommended)
Prefer a consistent envelope (not enforced by frontend today). Recommended:

```json
{
  "data": {},
  "meta": { "page": 1, "pageSize": 20, "total": 0 }
}
```

Errors use RFC 7807 `ProblemDetails` (recommended).

### Error format (recommended, ProblemDetails)
```json
{
  "type": "https://httpstatuses.com/400",
  "title": "Validation failed",
  "status": 400,
  "detail": "One or more fields are invalid.",
  "errors": { "email": ["Required"] }
}
```

### Pagination
Not implemented in current frontend (lists return full arrays). If added: `page` (1-based), `pageSize` (default 20, max 100), sort via `sortBy`, `sortDir=asc|desc`, search via `q` — **inferred**.

### Filtering/sorting
- **Absences:** `GET /absences` could accept `?classId=&subjectId=&studentId=&date=&status=` — **inferred** (current UI records by class+subject+date).
- **Grades:** `GET /grades` could accept `?classId=&subjectId=&studentId=&type=` — **inferred**.
- **Timetable:** `GET /timetable/sessions` could accept `?classId=&teacherId=&from=&to=` — **inferred**.

### Formats
- Dates: `YYYY-MM-DD` (e.g. `date` in attendance/grades/timetable payloads).
- Times: `HH:mm` (timetable sessions).
- Currency: not used in EduTrack frontend.
- Language: `Accept-Language` optional; UI is French/locale strings in components — **inferred**.

### File upload
Not present in EduTrack frontend services. If added (e.g. justifications): use `multipart/form-data` — **inferred**.

### CORS
Required for browser clients; allow frontend origin(s) in Development/Staging as configured.

### Rate limiting
Not specified by frontend; recommend standard limits on auth endpoints.

---

## 4. Endpoint Index

| Method | Route | Module | Roles (inferred) | Status |
|--------|-------|--------|------------------|--------|
| POST | `/auth/login` | Auth | Public | used by frontend now (intent) |
| POST | `/auth/logout` | Auth | Authenticated | used by frontend now (intent) |
| GET | `/auth/session` | Auth | Authenticated | used by frontend now (intent) |
| GET | `/users` | Users | ADMIN | used by frontend now (intent) |
| POST | `/users` | Users | ADMIN | used by frontend now (intent) |
| PUT | `/users/{id}` | Users | ADMIN | used by frontend now (intent) |
| DELETE | `/users/{id}` | Users | ADMIN | used by frontend now (intent) |
| GET | `/classes` | Classes | ADMIN, TEACHER, STUDENT (scoped) | used by frontend now (intent) |
| GET | `/subjects` | Subjects | ADMIN, TEACHER | used by frontend now (intent) |
| POST | `/subjects` | Subjects | ADMIN | used by frontend now (intent) |
| DELETE | `/subjects/{id}` | Subjects | ADMIN | used by frontend now (intent) |
| GET | `/grades` | Grades | TEACHER, ADMIN, STUDENT (self) | used by frontend now (intent) |
| POST | `/grades/bulk` | Grades | TEACHER, ADMIN | used by frontend now (intent) |
| GET | `/absences` | Attendance | ADMIN, TEACHER, STUDENT (self) | used by frontend now (intent) |
| POST | `/absences` | Attendance | TEACHER, ADMIN | used by frontend now (intent) |
| POST | `/absences/{id}/decision` | Attendance | ADMIN, TEACHER | used by frontend now (intent) |
| POST | `/absences/{id}/justification` | Attendance | STUDENT | used by frontend now (intent) |
| GET | `/notifications` | Notifications | Authenticated (self) | used by frontend now (intent) |
| PATCH | `/notifications/{id}` | Notifications | Authenticated (self) | used by frontend now (intent) |
| POST | `/notifications/read-all` | Notifications | Authenticated (self) | used by frontend now (intent) |
| GET | `/timetable/sessions` | Timetable | Authenticated | used by frontend now (intent) |
| PUT | `/timetable/sessions` | Timetable | ADMIN, TEACHER | used by frontend now (intent) |
| DELETE | `/timetable/sessions/{id}` | Timetable | ADMIN, TEACHER | used by frontend now (intent) |
| GET | `/settings` | Settings | ADMIN | used by frontend now (intent) |
| PUT | `/settings` | Settings | ADMIN | used by frontend now (intent) |
| GET | `/analytics/absences` | Analytics | ADMIN, TEACHER | used by frontend now (intent) |

---

## 5. Endpoints by Module

### Auth
#### POST `/auth/login`
- **Purpose:** Authenticate user (frontend `auth.service.login` intent).
- **Auth:** Public.
- **Request body:**
```json
{
  "email": "user@example.com",
  "password": "string"
}
```
- **Success 200:** `{ "user": { ...User }, "token": "..." }` (**inferred**). Current frontend maps local DB user shape.
- **Errors:** 401 invalid credentials, 400 validation.

**User shape (from `FrontEnd/Edu-Track/src/data/seed.ts` / models):**
```json
{
  "id": "string",
  "name": "string",
  "email": "string",
  "role": "ADMIN | TEACHER | STUDENT",
  "active": true,
  "classId": "string (optional, for students)"
}
```

#### POST `/auth/logout`
- **Purpose:** End session. **Auth:** Authenticated. **Body:** none. **200/204.**

#### GET `/auth/session`
- **Purpose:** Restore current session. **Auth:** Authenticated. **200:** `User` object or `401`.

---

### Users
#### GET `/users`
- **Purpose:** List users (`users.service.list`). **Auth:** ADMIN. **200:** `User[]`.

#### POST `/users`
- **Purpose:** Create user (`users.create`). **Auth:** ADMIN.
- **Body:**
```json
{ "name": "string", "email": "string", "role": "ADMIN | TEACHER | STUDENT" }
```
- **200/201:** `User` (server assigns `id`, may set defaults like `active=true`, `classId` rules **inferred**).

#### PUT `/users/{id}`
- **Purpose:** Update user (activate/deactivate or profile fields) — **inferred** from `setActive` + general admin needs. **Auth:** ADMIN.
- **Body (inferred):** partial `{ "active"?: boolean, "name"?: string, "email"?: string, "classId"?: string | null }`.
- **200:** `User`.

#### DELETE `/users/{id}`
- **Purpose:** Remove user. **Auth:** ADMIN. **204.**

---

### Classes
#### GET `/classes`
- **Purpose:** List classes. **Auth:** ADMIN/TEACHER/STUDENT (scoped) **inferred**. **200:** `Klass[]`.
```json
[{ "id": "string", "name": "string" }]
```

---

### Subjects
#### GET `/subjects`
- **Purpose:** List subjects. **Auth:** ADMIN/TEACHER. **200:** `Subject[]`.
```json
[{ "id":"string","name":"string","coef":1,"semester":1,"teacherId":"string" }]
```

#### POST `/subjects`
- **Purpose:** Create subject. **Auth:** ADMIN.
- **Body:** `{ "name":"string","coef":number,"semester":1|2,"teacherId":"string" }`. **201/200:** `Subject`.

#### DELETE `/subjects/{id}`
- **Purpose:** Delete subject. **Auth:** ADMIN. **204.**

---

### Grades
#### GET `/grades`
- **Purpose:** List grades (frontend currently uses local DB via `grades.service.list`). **Auth:** TEACHER/ADMIN/STUDENT(self) **inferred**.  
Query (inferred): `classId`, `subjectId`, `type` (`DS|EXAM|TP`).

**Grade:** `{ "id":"string","studentId":"string","subjectId":"string","type":"DS|EXAM|TP","value": number }`

#### POST `/grades/bulk`
- **Purpose:** Save grades for a class/subject/type (`grades.save`). **Auth:** TEACHER/ADMIN.
- **Body:**
```json
{
  "classId": "string",
  "subjectId": "string",
  "type": "DS | EXAM | TP",
  "values": { "studentId": 15.5 }
}
```
- **200:** updated/affected grades summary (**inferred**) or `204`.

---

### Attendance (Absences)
`AttendanceMark` in UI: `Présent | Absent | Retard` (French). Stored kinds: `Absent | Retard`; status: `non justifiée | en attente | justifiée` (see `attendance.service.ts`).

#### GET `/absences`
- **Purpose:** List absences. **Auth:** ADMIN/TEACHER/STUDENT(self). Query (inferred): `classId`, `subjectId`, `date`, `studentId`.

**Absence (inferred):**
```json
{
  "id":"string",
  "studentId":"string",
  "subjectId":"string",
  "date":"YYYY-MM-DD",
  "kind":"Absent|Retard",
  "status":"non justifiée|en attente|justifiée",
  "reason":"string (optional)"
}
```

#### POST `/absences`
- **Purpose:** Record attendance marks (`record`). **Auth:** TEACHER/ADMIN.
- **Body:**
```json
{
  "classId":"string",
  "subjectId":"string",
  "date":"YYYY-MM-DD",
  "marks": { "studentId": "Présent | Absent | Retard" }
}
```
- **200/201:** created absences or count (**inferred**).

#### POST `/absences/{id}/decision`
- **Purpose:** Approve/reject justification (`decide`). **Auth:** ADMIN/TEACHER.
- **Body:** `{ "approved": true }` (inferred from `decide(id, approved)`).
- **200:** updated `Absence`.

#### POST `/absences/{id}/justification`
- **Purpose:** Student submits justification (`submitJustification`). **Auth:** STUDENT (owner).
- **Body:** `{ "reason":"string" }`.
- **200:** updated `Absence` (status becomes `en attente` per current client logic).

---

### Notifications
#### GET `/notifications`
- **Purpose:** List notifications for current user (**inferred** scope). **Auth:** Authenticated. **200:** `Notif[]`.
```json
[{ "id":"string","userId":"string","title":"string","message":"string","read":false,"createdAt":"ISO8601 (inferred)"}]
```

#### PATCH `/notifications/{id}`
- **Purpose:** Toggle/read update (`toggle`). **Body (inferred):** `{ "read": true }`. **200:** `Notif`.

#### POST `/notifications/read-all`
- **Purpose:** Mark all read. **Body:** none. **200:** `{ "updated": number }` or `204`.

---

### Timetable
#### GET `/timetable/sessions`
- **Purpose:** List sessions. **Auth:** Authenticated. Query (inferred): `classId`, `teacherId`, `week`.

**Session (from `data/timetable.ts` usage in service):**
```json
{
  "id":"string",
  "classId":"string",
  "subjectId":"string",
  "teacherId":"string",
  "day":"Monday|Tuesday|Wednesday|Thursday|Friday|Saturday (inferred)",
  "startTime":"HH:mm",
  "endTime":"HH:mm",
  "room":"string (optional inferred)"
}
```

#### PUT `/timetable/sessions`
- **Purpose:** Create or update session (`save`). **Auth:** ADMIN/TEACHER.
- **Body:** `Session` object (with `id`). **200:** `Session`.

#### DELETE `/timetable/sessions/{id}`
- **Purpose:** Remove session. **Auth:** ADMIN/TEACHER. **204.**

---

### Settings
#### GET `/settings`
- **Purpose:** Get app settings (threshold). **Auth:** ADMIN **inferred**. **200:** `{ "threshold": number }` (from `settings.service.ts`: `getThreshold/setThreshold/resetAll`).

#### PUT `/settings`
- **Purpose:** Update settings. **Auth:** ADMIN.
- **Body:** `{ "threshold": number }`. **200:** `{ "threshold": number }`.

> Note: `resetAll()` is client-side local reset in current app; backend equivalent is **not specified** by frontend — **inferred** `POST /settings/reset` if needed.

---

### Analytics
#### GET `/analytics/absences`
- **Purpose:** Absence analysis dataset (`absenceData`). **Auth:** ADMIN/TEACHER.
- **200 (inferred):**
```json
{
  "absences": [],
  "classes": [],
  "subjects": [],
  "users": []
}
```
(Exact shapes match `AbsenceAnalysisData` in `analytics.service.ts`.)

---

## 6. Roles and Permissions Matrix (inferred)

| Endpoint | ADMIN | TEACHER | STUDENT |
|----------|-------|---------|---------|
| POST /auth/login | ✓ | ✓ | ✓ |
| POST /auth/logout | ✓ | ✓ | ✓ |
| GET /auth/session | ✓ | ✓ | ✓ |
| GET/POST/PUT/DELETE /users* | ✓ | ✗ | ✗ |
| GET /classes | ✓ | ✓ | ✓ (scoped) |
| GET/POST/DELETE /subjects* | ✓ (POST/DEL) / ✓ (GET) | GET only | ✗ |
| GET /grades | ✓ | ✓ | ✓ (self) |
| POST /grades/bulk | ✓ | ✓ | ✗ |
| GET /absences | ✓ | ✓ | ✓ (self) |
| POST /absences | ✓ | ✓ | ✗ |
| POST /absences/{id}/decision | ✓ | ✓ | ✗ |
| POST /absences/{id}/justification | ✗ | ✗ | ✓ |
| GET /notifications | ✓ | ✓ | ✓ (self) |
| PATCH /notifications/{id} | ✓ | ✓ | ✓ (self) |
| POST /notifications/read-all | ✓ | ✓ | ✓ (self) |
| GET /timetable/sessions | ✓ | ✓ | ✓ |
| PUT/DELETE /timetable/sessions* | ✓ | ✓ | ✗ |
| GET/PUT /settings | ✓ | ✗ | ✗ |
| GET /analytics/absences | ✓ | ✓ | ✗ |

---

## 7. Screen-to-API Coverage Matrix (from routes)

| Frontend route/page | Key UI actions | APIs (target) |
|---------------------|----------------|---------------|
| `routes/index.tsx` (login) | Sign in | `POST /auth/login`, then `GET /auth/session` (optional) |
| `routes/_app.dashboard.tsx` | Load dashboard KPIs/lists | `GET /auth/session`, `GET /users`, `GET /classes`, `GET /subjects`, `GET /absences`, `GET /grades`, `GET /analytics/absences` (per role), `GET /settings` (admin threshold context **inferred**) |
| `routes/_app.utilisateurs.tsx` | List/create/activate/delete users | `GET /users`, `POST /users`, `PUT /users/{id}`, `DELETE /users/{id}` |
| `routes/_app.matieres.tsx` | List/create/delete subjects | `GET /subjects`, `POST /subjects`, `DELETE /subjects/{id}`, `GET /users` (teachers list **inferred**) |
| `routes/_app.notes.tsx` | Enter grades by class/subject/type | `GET /classes`, `GET /subjects`, `GET /users`, `GET /grades`, `POST /grades/bulk` |
| `routes/_app.appel.tsx` | Record attendance | `GET /classes`, `GET /subjects`, `GET /users`, `POST /absences` |
| `routes/_app.analyse-absences.tsx` | Absence analytics | `GET /analytics/absences` (or `GET /absences` + client aggregation **inferred**) |
| `routes/_app.mes-notes.tsx` | Student grades | `GET /grades` (scoped), `GET /subjects`, `GET /classes` (**inferred**) |
| `routes/_app.mes-absences.tsx` | Student absences + justify | `GET /absences` (self), `POST /absences/{id}/justification` |
| `routes/_app.emploi-du-temps.tsx` | View/edit timetable | `GET /timetable/sessions`, `PUT /timetable/sessions`, `DELETE /timetable/sessions/{id}`, `GET /classes`, `GET /subjects`, `GET /users` |
| `routes/_app.notifications.tsx` | List/toggle/read-all | `GET /notifications`, `PATCH /notifications/{id}`, `POST /notifications/read-all` |
| `routes/_app.settings` / related UI | Threshold + reset | `GET /settings`, `PUT /settings`; reset is client-only today (**inferred** server reset not required) |

---

## 8. Mermaid diagrams

### Auth flow (sequence)
```mermaid
sequenceDiagram
  participant U as User (Browser)
  participant FE as EduTrack Frontend
  participant API as EduTrack API
  U->>FE: Enter email/password
  FE->>API: POST /api/auth/login
  API-->>FE: 200 {user, token} or 401
  alt success
    FE->>FE: Store session/token (client)
    FE->>API: GET /api/auth/session (Bearer)
    API-->>FE: 200 user
    FE-->>U: Redirect to dashboard
  else failure
    FE-->>U: Show error
  end
```

### Main business flow: record attendance (appel)
```mermaid
sequenceDiagram
  participant T as Teacher
  participant FE as Frontend
  participant API as API
  T->>FE: Select class, subject, date, mark students
  FE->>API: POST /api/absences {classId,subjectId,date,marks}
  API-->>FE: 201/200 created absences
  FE-->>T: Confirmation + refresh list
```

### Main business flow: enter grades (bulk save)
```mermaid
sequenceDiagram
  participant T as Teacher/Admin
  participant FE as Frontend
  participant API as API
  T->>FE: Enter values for DS/EXAM/TP
  FE->>API: POST /api/grades/bulk {classId,subjectId,type,values}
  API-->>FE: 200 OK
  FE-->>T: Saved confirmation
```

### Main business flow: student justifies absence
```mermaid
sequenceDiagram
  participant S as Student
  participant FE as Frontend
  participant API as API
  S->>FE: Submit justification reason
  FE->>API: POST /api/absences/{id}/justification {reason}
  API-->>FE: 200 updated absence (status en attente)
  FE-->>S: Confirmation
```

---

## 9. Data Contracts (shared)

### Enums
- `Role`: `"ADMIN" | "TEACHER" | "STUDENT"`
- `EvalType`: `"DS" | "EXAM" | "TP"`
- `AttendanceMark` (input): `"Présent" | "Absent" | "Retard"`
- `AbsenceKind` (stored): `"Absent" | "Retard"`
- `AbsenceStatus`: `"non justifiée" | "en attente" | "justifiée"`
- `Semester`: `1 | 2`

### TypeScript-aligned interfaces (reference)
See `FrontEnd/Edu-Track/src/data/seed.ts`, `src/models/*`, `src/services/*.ts`.

---

## 10. Gaps and Assumptions

- **No backend controllers for EduTrack exist** in `Backend/EduTrack-api` (only `WeatherForecastController`). All EduTrack endpoints above are **inferred from frontend service contracts** and marked “used by frontend now (intent)”.
- **Auth mechanism** not implemented; document assumes JWT Bearer unless team chooses cookies.
- **Pagination/filtering/sorting** not used by frontend; recommendations are **inferred**.
- **Notification payload fields** (e.g. `createdAt`, full shape) inferred from typical UI usage.
- **Timetable `day`/`room`** fields inferred from common scheduling UIs.
- **`settings/resetAll`** has no clear server API; client-only today.
- **Database design** in `Docs/Database/README.md` describes a **portfolio/CMS** schema (different domain) vs EduTrack frontend describes a **school management** UI (users/classes/subjects/grades/absences/timetable). These are **different products/domains** in this repo; API docs here target the **EduTrack frontend** as implemented.

**Needs confirmation:** final auth strategy (JWT vs cookies), multi-tenancy/school scoping, pagination standards, and whether a separate backend will be built for EduTrack or if the existing .NET API will be repurposed.