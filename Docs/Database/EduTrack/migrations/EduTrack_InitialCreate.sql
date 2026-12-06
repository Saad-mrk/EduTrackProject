DO $EF$
BEGIN
    IF NOT EXISTS(SELECT 1 FROM pg_namespace WHERE nspname = 'edutrack') THEN
        CREATE SCHEMA edutrack;
    END IF;
END $EF$;
CREATE TABLE IF NOT EXISTS edutrack."__EFMigrationsHistory" (
    "MigrationId" character varying(150) NOT NULL,
    "ProductVersion" character varying(32) NOT NULL,
    CONSTRAINT "PK___EFMigrationsHistory" PRIMARY KEY ("MigrationId")
);

START TRANSACTION;

DO $EF$
BEGIN
    IF NOT EXISTS(SELECT 1 FROM edutrack."__EFMigrationsHistory" WHERE "MigrationId" = '20261206200857_EduTrack_InitialCreate') THEN
        IF NOT EXISTS(SELECT 1 FROM pg_namespace WHERE nspname = 'edutrack') THEN
            CREATE SCHEMA edutrack;
        END IF;
    END IF;
END $EF$;

DO $EF$
BEGIN
    IF NOT EXISTS(SELECT 1 FROM edutrack."__EFMigrationsHistory" WHERE "MigrationId" = '20261206200857_EduTrack_InitialCreate') THEN
    CREATE TABLE edutrack.edt_classes (
        "Id" uuid NOT NULL,
        "Name" character varying(120) NOT NULL,
        "Filiere" character varying(120) NOT NULL,
        "CreatedAt" timestamp with time zone NOT NULL,
        "UpdatedAt" timestamp with time zone NOT NULL,
        CONSTRAINT "PK_edt_classes" PRIMARY KEY ("Id")
    );
    END IF;
END $EF$;

DO $EF$
BEGIN
    IF NOT EXISTS(SELECT 1 FROM edutrack."__EFMigrationsHistory" WHERE "MigrationId" = '20261206200857_EduTrack_InitialCreate') THEN
    CREATE TABLE edutrack.edt_settings (
        "Id" uuid NOT NULL,
        "Threshold" integer NOT NULL DEFAULT 5,
        "CreatedAt" timestamp with time zone NOT NULL,
        "UpdatedAt" timestamp with time zone NOT NULL,
        CONSTRAINT "PK_edt_settings" PRIMARY KEY ("Id")
    );
    END IF;
END $EF$;

DO $EF$
BEGIN
    IF NOT EXISTS(SELECT 1 FROM edutrack."__EFMigrationsHistory" WHERE "MigrationId" = '20261206200857_EduTrack_InitialCreate') THEN
    CREATE TABLE edutrack.edt_users (
        "Id" uuid NOT NULL,
        "Name" character varying(200) NOT NULL,
        "Email" character varying(320) NOT NULL,
        "PasswordHash" text NOT NULL,
        "Role" character varying(20) NOT NULL,
        "IsActive" boolean NOT NULL DEFAULT TRUE,
        "ClassId" uuid,
        "ChildId" uuid,
        "CreatedAt" timestamp with time zone NOT NULL,
        "UpdatedAt" timestamp with time zone NOT NULL,
        CONSTRAINT "PK_edt_users" PRIMARY KEY ("Id"),
        CONSTRAINT "FK_edt_users_edt_classes_ClassId" FOREIGN KEY ("ClassId") REFERENCES edutrack.edt_classes ("Id") ON DELETE SET NULL,
        CONSTRAINT "FK_edt_users_edt_users_ChildId" FOREIGN KEY ("ChildId") REFERENCES edutrack.edt_users ("Id") ON DELETE SET NULL
    );
    END IF;
END $EF$;

DO $EF$
BEGIN
    IF NOT EXISTS(SELECT 1 FROM edutrack."__EFMigrationsHistory" WHERE "MigrationId" = '20261206200857_EduTrack_InitialCreate') THEN
    CREATE TABLE edutrack.edt_notifications (
        "Id" uuid NOT NULL,
        "UserId" uuid NOT NULL,
        "Title" character varying(300) NOT NULL,
        "Date" timestamp with time zone NOT NULL,
        "Read" boolean NOT NULL,
        "CreatedAt" timestamp with time zone NOT NULL,
        "UpdatedAt" timestamp with time zone NOT NULL,
        CONSTRAINT "PK_edt_notifications" PRIMARY KEY ("Id"),
        CONSTRAINT "FK_edt_notifications_edt_users_UserId" FOREIGN KEY ("UserId") REFERENCES edutrack.edt_users ("Id") ON DELETE CASCADE
    );
    END IF;
END $EF$;

DO $EF$
BEGIN
    IF NOT EXISTS(SELECT 1 FROM edutrack."__EFMigrationsHistory" WHERE "MigrationId" = '20261206200857_EduTrack_InitialCreate') THEN
    CREATE TABLE edutrack.edt_refresh_tokens (
        "Id" uuid NOT NULL,
        "UserId" uuid NOT NULL,
        "TokenHash" character varying(512) NOT NULL,
        "ExpiresAtUtc" timestamp with time zone NOT NULL,
        "CreatedAtUtc" timestamp with time zone NOT NULL,
        "RevokedAtUtc" timestamp with time zone,
        "ReplacedByTokenHash" text,
        "CreatedByIp" text,
        CONSTRAINT "PK_edt_refresh_tokens" PRIMARY KEY ("Id"),
        CONSTRAINT "FK_edt_refresh_tokens_edt_users_UserId" FOREIGN KEY ("UserId") REFERENCES edutrack.edt_users ("Id") ON DELETE CASCADE
    );
    END IF;
END $EF$;

DO $EF$
BEGIN
    IF NOT EXISTS(SELECT 1 FROM edutrack."__EFMigrationsHistory" WHERE "MigrationId" = '20261206200857_EduTrack_InitialCreate') THEN
    CREATE TABLE edutrack.edt_subjects (
        "Id" uuid NOT NULL,
        "Name" character varying(200) NOT NULL,
        "Coef" numeric(6,2) NOT NULL,
        "Semester" integer NOT NULL,
        "TeacherId" uuid NOT NULL,
        "CreatedAt" timestamp with time zone NOT NULL,
        "UpdatedAt" timestamp with time zone NOT NULL,
        CONSTRAINT "PK_edt_subjects" PRIMARY KEY ("Id"),
        CONSTRAINT "FK_edt_subjects_edt_users_TeacherId" FOREIGN KEY ("TeacherId") REFERENCES edutrack.edt_users ("Id") ON DELETE RESTRICT
    );
    END IF;
END $EF$;

DO $EF$
BEGIN
    IF NOT EXISTS(SELECT 1 FROM edutrack."__EFMigrationsHistory" WHERE "MigrationId" = '20261206200857_EduTrack_InitialCreate') THEN
    CREATE TABLE edutrack.edt_absences (
        "Id" uuid NOT NULL,
        "StudentId" uuid NOT NULL,
        "SubjectId" uuid NOT NULL,
        "Date" date NOT NULL,
        "Kind" character varying(20) NOT NULL,
        "Status" character varying(30) NOT NULL,
        "Reason" character varying(2000),
        "CreatedAt" timestamp with time zone NOT NULL,
        "UpdatedAt" timestamp with time zone NOT NULL,
        CONSTRAINT "PK_edt_absences" PRIMARY KEY ("Id"),
        CONSTRAINT "FK_edt_absences_edt_subjects_SubjectId" FOREIGN KEY ("SubjectId") REFERENCES edutrack.edt_subjects ("Id") ON DELETE CASCADE,
        CONSTRAINT "FK_edt_absences_edt_users_StudentId" FOREIGN KEY ("StudentId") REFERENCES edutrack.edt_users ("Id") ON DELETE CASCADE
    );
    END IF;
END $EF$;

DO $EF$
BEGIN
    IF NOT EXISTS(SELECT 1 FROM edutrack."__EFMigrationsHistory" WHERE "MigrationId" = '20261206200857_EduTrack_InitialCreate') THEN
    CREATE TABLE edutrack.edt_grades (
        "Id" uuid NOT NULL,
        "StudentId" uuid NOT NULL,
        "SubjectId" uuid NOT NULL,
        "Type" character varying(20) NOT NULL,
        "Value" numeric(5,2) NOT NULL,
        "CreatedAt" timestamp with time zone NOT NULL,
        "UpdatedAt" timestamp with time zone NOT NULL,
        CONSTRAINT "PK_edt_grades" PRIMARY KEY ("Id"),
        CONSTRAINT "FK_edt_grades_edt_subjects_SubjectId" FOREIGN KEY ("SubjectId") REFERENCES edutrack.edt_subjects ("Id") ON DELETE CASCADE,
        CONSTRAINT "FK_edt_grades_edt_users_StudentId" FOREIGN KEY ("StudentId") REFERENCES edutrack.edt_users ("Id") ON DELETE CASCADE
    );
    END IF;
END $EF$;

DO $EF$
BEGIN
    IF NOT EXISTS(SELECT 1 FROM edutrack."__EFMigrationsHistory" WHERE "MigrationId" = '20261206200857_EduTrack_InitialCreate') THEN
    CREATE TABLE edutrack.edt_timetable_sessions (
        "Id" uuid NOT NULL,
        "ClassId" uuid NOT NULL,
        "SubjectId" uuid NOT NULL,
        "TeacherId" uuid NOT NULL,
        "Day" integer NOT NULL,
        "Slot" integer NOT NULL,
        "Room" character varying(80) NOT NULL,
        "CreatedAt" timestamp with time zone NOT NULL,
        "UpdatedAt" timestamp with time zone NOT NULL,
        CONSTRAINT "PK_edt_timetable_sessions" PRIMARY KEY ("Id"),
        CONSTRAINT "FK_edt_timetable_sessions_edt_classes_ClassId" FOREIGN KEY ("ClassId") REFERENCES edutrack.edt_classes ("Id") ON DELETE CASCADE,
        CONSTRAINT "FK_edt_timetable_sessions_edt_subjects_SubjectId" FOREIGN KEY ("SubjectId") REFERENCES edutrack.edt_subjects ("Id") ON DELETE CASCADE,
        CONSTRAINT "FK_edt_timetable_sessions_edt_users_TeacherId" FOREIGN KEY ("TeacherId") REFERENCES edutrack.edt_users ("Id") ON DELETE RESTRICT
    );
    END IF;
END $EF$;

DO $EF$
BEGIN
    IF NOT EXISTS(SELECT 1 FROM edutrack."__EFMigrationsHistory" WHERE "MigrationId" = '20261206200857_EduTrack_InitialCreate') THEN
    CREATE INDEX "IX_edt_absences_Date" ON edutrack.edt_absences ("Date");
    END IF;
END $EF$;

DO $EF$
BEGIN
    IF NOT EXISTS(SELECT 1 FROM edutrack."__EFMigrationsHistory" WHERE "MigrationId" = '20261206200857_EduTrack_InitialCreate') THEN
    CREATE INDEX "IX_edt_absences_StudentId" ON edutrack.edt_absences ("StudentId");
    END IF;
END $EF$;

DO $EF$
BEGIN
    IF NOT EXISTS(SELECT 1 FROM edutrack."__EFMigrationsHistory" WHERE "MigrationId" = '20261206200857_EduTrack_InitialCreate') THEN
    CREATE INDEX "IX_edt_absences_SubjectId" ON edutrack.edt_absences ("SubjectId");
    END IF;
END $EF$;

DO $EF$
BEGIN
    IF NOT EXISTS(SELECT 1 FROM edutrack."__EFMigrationsHistory" WHERE "MigrationId" = '20261206200857_EduTrack_InitialCreate') THEN
    CREATE INDEX "IX_edt_classes_Name" ON edutrack.edt_classes ("Name");
    END IF;
END $EF$;

DO $EF$
BEGIN
    IF NOT EXISTS(SELECT 1 FROM edutrack."__EFMigrationsHistory" WHERE "MigrationId" = '20261206200857_EduTrack_InitialCreate') THEN
    CREATE UNIQUE INDEX "IX_edt_grades_StudentId_SubjectId_Type" ON edutrack.edt_grades ("StudentId", "SubjectId", "Type");
    END IF;
END $EF$;

DO $EF$
BEGIN
    IF NOT EXISTS(SELECT 1 FROM edutrack."__EFMigrationsHistory" WHERE "MigrationId" = '20261206200857_EduTrack_InitialCreate') THEN
    CREATE INDEX "IX_edt_grades_SubjectId" ON edutrack.edt_grades ("SubjectId");
    END IF;
END $EF$;

DO $EF$
BEGIN
    IF NOT EXISTS(SELECT 1 FROM edutrack."__EFMigrationsHistory" WHERE "MigrationId" = '20261206200857_EduTrack_InitialCreate') THEN
    CREATE INDEX "IX_edt_notifications_UserId_Date" ON edutrack.edt_notifications ("UserId", "Date");
    END IF;
END $EF$;

DO $EF$
BEGIN
    IF NOT EXISTS(SELECT 1 FROM edutrack."__EFMigrationsHistory" WHERE "MigrationId" = '20261206200857_EduTrack_InitialCreate') THEN
    CREATE UNIQUE INDEX "IX_edt_refresh_tokens_TokenHash" ON edutrack.edt_refresh_tokens ("TokenHash");
    END IF;
END $EF$;

DO $EF$
BEGIN
    IF NOT EXISTS(SELECT 1 FROM edutrack."__EFMigrationsHistory" WHERE "MigrationId" = '20261206200857_EduTrack_InitialCreate') THEN
    CREATE INDEX "IX_edt_refresh_tokens_UserId" ON edutrack.edt_refresh_tokens ("UserId");
    END IF;
END $EF$;

DO $EF$
BEGIN
    IF NOT EXISTS(SELECT 1 FROM edutrack."__EFMigrationsHistory" WHERE "MigrationId" = '20261206200857_EduTrack_InitialCreate') THEN
    CREATE INDEX "IX_edt_subjects_Semester" ON edutrack.edt_subjects ("Semester");
    END IF;
END $EF$;

DO $EF$
BEGIN
    IF NOT EXISTS(SELECT 1 FROM edutrack."__EFMigrationsHistory" WHERE "MigrationId" = '20261206200857_EduTrack_InitialCreate') THEN
    CREATE INDEX "IX_edt_subjects_TeacherId" ON edutrack.edt_subjects ("TeacherId");
    END IF;
END $EF$;

DO $EF$
BEGIN
    IF NOT EXISTS(SELECT 1 FROM edutrack."__EFMigrationsHistory" WHERE "MigrationId" = '20261206200857_EduTrack_InitialCreate') THEN
    CREATE INDEX "IX_edt_timetable_sessions_ClassId" ON edutrack.edt_timetable_sessions ("ClassId");
    END IF;
END $EF$;

DO $EF$
BEGIN
    IF NOT EXISTS(SELECT 1 FROM edutrack."__EFMigrationsHistory" WHERE "MigrationId" = '20261206200857_EduTrack_InitialCreate') THEN
    CREATE INDEX "IX_edt_timetable_sessions_Day" ON edutrack.edt_timetable_sessions ("Day");
    END IF;
END $EF$;

DO $EF$
BEGIN
    IF NOT EXISTS(SELECT 1 FROM edutrack."__EFMigrationsHistory" WHERE "MigrationId" = '20261206200857_EduTrack_InitialCreate') THEN
    CREATE INDEX "IX_edt_timetable_sessions_SubjectId" ON edutrack.edt_timetable_sessions ("SubjectId");
    END IF;
END $EF$;

DO $EF$
BEGIN
    IF NOT EXISTS(SELECT 1 FROM edutrack."__EFMigrationsHistory" WHERE "MigrationId" = '20261206200857_EduTrack_InitialCreate') THEN
    CREATE INDEX "IX_edt_timetable_sessions_TeacherId" ON edutrack.edt_timetable_sessions ("TeacherId");
    END IF;
END $EF$;

DO $EF$
BEGIN
    IF NOT EXISTS(SELECT 1 FROM edutrack."__EFMigrationsHistory" WHERE "MigrationId" = '20261206200857_EduTrack_InitialCreate') THEN
    CREATE INDEX "IX_edt_users_ChildId" ON edutrack.edt_users ("ChildId");
    END IF;
END $EF$;

DO $EF$
BEGIN
    IF NOT EXISTS(SELECT 1 FROM edutrack."__EFMigrationsHistory" WHERE "MigrationId" = '20261206200857_EduTrack_InitialCreate') THEN
    CREATE INDEX "IX_edt_users_ClassId" ON edutrack.edt_users ("ClassId");
    END IF;
END $EF$;

DO $EF$
BEGIN
    IF NOT EXISTS(SELECT 1 FROM edutrack."__EFMigrationsHistory" WHERE "MigrationId" = '20261206200857_EduTrack_InitialCreate') THEN
    CREATE UNIQUE INDEX "IX_edt_users_Email" ON edutrack.edt_users ("Email");
    END IF;
END $EF$;

DO $EF$
BEGIN
    IF NOT EXISTS(SELECT 1 FROM edutrack."__EFMigrationsHistory" WHERE "MigrationId" = '20261206200857_EduTrack_InitialCreate') THEN
    INSERT INTO edutrack."__EFMigrationsHistory" ("MigrationId", "ProductVersion")
    VALUES ('20261206200857_EduTrack_InitialCreate', '9.0.0');
    END IF;
END $EF$;
COMMIT;

