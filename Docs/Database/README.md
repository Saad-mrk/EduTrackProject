# Database Documentation

This directory documents the PostgreSQL database artifacts currently present
in the repository. There are two separate schema concerns; do not treat their
migrations as interchangeable.

## Database Areas

| Area | Schema / history | Artifact | Current owner |
| --- | --- | --- | --- |
| EduTrack school API | `edutrack`; `edutrack.__EFMigrationsHistory` | [EduTrack schema reference](./EduTrack/README.md) and [initial migration SQL](./EduTrack/migrations/EduTrack_InitialCreate.sql) | `EduTrackDbContext` in the API |
| Portfolio content | PostgreSQL default schema; default `__EFMigrationsHistory` | [Initial migration SQL](./migrations/InitialCreate.sql) | SQL artifact only; no matching context is present in the current API project |

Both artifacts target PostgreSQL. They can be hosted on the same PostgreSQL
server, and may share a database if configured to do so, but the EduTrack
context explicitly uses its own `edutrack` schema and migration-history table.
The portfolio SQL uses the default schema and its own default migration-history
table. Choose the database and connection string deliberately; the artifacts
do not configure a shared deployment by themselves.

## EduTrack Schema

The school API persists users, classes, subjects, grades, attendance records,
notifications, timetable sessions, settings, and refresh tokens. The complete
table and relationship reference, database constraints, connection settings,
and migration workflow are in [EduTrack/README.md](./EduTrack/README.md).

The EF model and migrations are maintained in
`Backend/EduTrack-api/EduTrack-api/Data/School`. The SQL file in this directory
is a generated, idempotent deployment script for the initial migration; keep it
in sync by regenerating it from the EF migration rather than editing it as the
model source of truth.

## Portfolio Migration Artifact

[`migrations/InitialCreate.sql`](./migrations/InitialCreate.sql) is an EF-style
initial migration script for portfolio content, including profile, project,
service, skill, language, testimonial, chat, and administrative tables. The
current API project does not contain a matching portfolio `DbContext` or
migration source, so this SQL file is the only schema definition available in
this repository area. Treat it as a migration artifact, not as evidence that
the portfolio schema is provisioned or used by the EduTrack API.

The migration creates these tables, grouped by the names in the SQL artifact:

| Area | Tables |
| --- | --- |
| Administration and audit | `admin_users`, `admin_user_roles`, `roles`, `permissions`, `role_permissions`, `audit_logs` |
| Site profile and localization | `site_profiles`, `site_profile_translations`, `languages`, `spoken_languages`, `spoken_language_translations`, `social_links`, `profile_facts`, `profile_fact_translations`, `profile_stats`, `profile_stat_translations`, `profile_spoken_languages` |
| Projects and technology | `projects`, `project_translations`, `project_links`, `project_stack_items`, `project_categories`, `project_category_map`, `project_category_translations`, `project_highlights`, `project_highlight_translations`, `github_repo_showcases`, `tech_stack_items` |
| Services and skills | `services`, `service_translations`, `service_bullets`, `service_bullet_translations`, `skill_groups`, `skill_group_translations`, `skills` |
| Experience and credentials | `experience_entries`, `experience_entry_translations`, `certificates`, `certificate_translations`, `certificate_issuers`, `timeline_entries`, `timeline_entry_translations` |
| Competitions and case studies | `competitions`, `competition_translations`, `competition_photos`, `competition_photo_translations`, `competition_certificates`, `competition_certificate_translations`, `case_studies`, `case_study_translations`, `case_study_stack_items` |
| Other content and media | `notes`, `note_translations`, `testimonials`, `testimonial_translations`, `availability_chips`, `availability_chip_translations`, `media_assets` |
| Chat | `chat_sessions`, `chat_messages`, `chat_events` |

Use the SQL migration itself for exact column definitions, keys, indexes,
foreign keys, and delete behavior; do not infer those details from this grouped
inventory.

## Change And Deployment Rules

- For EduTrack changes, update the entity/configuration model, create an EF
	migration, review the generated migration, and regenerate the SQL script.
- Back up the target database and inspect generated SQL before applying it to
	a non-development environment.
- Do not apply a script to a database just because it is PostgreSQL. Confirm
	its target database, schema, and migration-history table first.
- Never commit credentials in connection strings. Supply them through user
	secrets or deployment environment variables.
