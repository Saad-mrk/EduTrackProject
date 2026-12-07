CREATE TABLE IF NOT EXISTS "__EFMigrationsHistory" (
    "MigrationId" character varying(150) NOT NULL,
    "ProductVersion" character varying(32) NOT NULL,
    CONSTRAINT "PK___EFMigrationsHistory" PRIMARY KEY ("MigrationId")
);

START TRANSACTION;

DO $EF$
BEGIN
    IF NOT EXISTS(SELECT 1 FROM "__EFMigrationsHistory" WHERE "MigrationId" = '20261206191349_InitialCreate') THEN
    CREATE TABLE admin_user_roles (
        admin_user_id uuid NOT NULL,
        role_id uuid NOT NULL,
        assigned_at timestamp with time zone NOT NULL DEFAULT (now()),
        CONSTRAINT "PK_admin_user_roles" PRIMARY KEY (admin_user_id, role_id)
    );
    END IF;
END $EF$;

DO $EF$
BEGIN
    IF NOT EXISTS(SELECT 1 FROM "__EFMigrationsHistory" WHERE "MigrationId" = '20261206191349_InitialCreate') THEN
    CREATE TABLE admin_users (
        id uuid NOT NULL DEFAULT (gen_random_uuid()),
        email character varying(254) NOT NULL,
        password_hash text NOT NULL,
        display_name character varying(120),
        is_active boolean NOT NULL DEFAULT TRUE,
        created_at timestamp with time zone NOT NULL DEFAULT (now()),
        updated_at timestamp with time zone NOT NULL DEFAULT (now()),
        CONSTRAINT "PK_admin_users" PRIMARY KEY (id)
    );
    END IF;
END $EF$;

DO $EF$
BEGIN
    IF NOT EXISTS(SELECT 1 FROM "__EFMigrationsHistory" WHERE "MigrationId" = '20261206191349_InitialCreate') THEN
    CREATE TABLE audit_logs (
        id uuid NOT NULL DEFAULT (gen_random_uuid()),
        actor_admin_user_id uuid,
        entity_type character varying(60) NOT NULL,
        entity_id character varying(64) NOT NULL,
        action character varying(20) NOT NULL,
        before_json jsonb,
        after_json jsonb,
        created_at timestamp with time zone NOT NULL DEFAULT (now()),
        CONSTRAINT "PK_audit_logs" PRIMARY KEY (id)
    );
    END IF;
END $EF$;

DO $EF$
BEGIN
    IF NOT EXISTS(SELECT 1 FROM "__EFMigrationsHistory" WHERE "MigrationId" = '20261206191349_InitialCreate') THEN
    CREATE TABLE availability_chip_translations (
        availability_chip_id uuid NOT NULL,
        language_code character varying(5) NOT NULL,
        label character varying(100) NOT NULL,
        CONSTRAINT "PK_availability_chip_translations" PRIMARY KEY (availability_chip_id, language_code)
    );
    END IF;
END $EF$;

DO $EF$
BEGIN
    IF NOT EXISTS(SELECT 1 FROM "__EFMigrationsHistory" WHERE "MigrationId" = '20261206191349_InitialCreate') THEN
    CREATE TABLE availability_chips (
        id uuid NOT NULL DEFAULT (gen_random_uuid()),
        site_profile_id uuid NOT NULL,
        code character varying(50) NOT NULL,
        sort_order integer NOT NULL DEFAULT 0,
        is_active boolean NOT NULL DEFAULT TRUE,
        CONSTRAINT "PK_availability_chips" PRIMARY KEY (id)
    );
    END IF;
END $EF$;

DO $EF$
BEGIN
    IF NOT EXISTS(SELECT 1 FROM "__EFMigrationsHistory" WHERE "MigrationId" = '20261206191349_InitialCreate') THEN
    CREATE TABLE case_studies (
        id uuid NOT NULL DEFAULT (gen_random_uuid()),
        site_profile_id uuid NOT NULL,
        slug character varying(80) NOT NULL,
        title character varying(150) NOT NULL,
        sort_order integer NOT NULL DEFAULT 0,
        is_published boolean NOT NULL DEFAULT FALSE,
        CONSTRAINT "PK_case_studies" PRIMARY KEY (id)
    );
    END IF;
END $EF$;

DO $EF$
BEGIN
    IF NOT EXISTS(SELECT 1 FROM "__EFMigrationsHistory" WHERE "MigrationId" = '20261206191349_InitialCreate') THEN
    CREATE TABLE case_study_stack_items (
        case_study_id uuid NOT NULL,
        name character varying(80) NOT NULL,
        sort_order integer NOT NULL DEFAULT 0,
        CONSTRAINT "PK_case_study_stack_items" PRIMARY KEY (case_study_id, name)
    );
    END IF;
END $EF$;

DO $EF$
BEGIN
    IF NOT EXISTS(SELECT 1 FROM "__EFMigrationsHistory" WHERE "MigrationId" = '20261206191349_InitialCreate') THEN
    CREATE TABLE case_study_translations (
        case_study_id uuid NOT NULL,
        language_code character varying(5) NOT NULL,
        summary text NOT NULL,
        problem text NOT NULL,
        solution text NOT NULL,
        outcome text NOT NULL,
        CONSTRAINT "PK_case_study_translations" PRIMARY KEY (case_study_id, language_code)
    );
    END IF;
END $EF$;

DO $EF$
BEGIN
    IF NOT EXISTS(SELECT 1 FROM "__EFMigrationsHistory" WHERE "MigrationId" = '20261206191349_InitialCreate') THEN
    CREATE TABLE certificate_issuers (
        id uuid NOT NULL DEFAULT (gen_random_uuid()),
        name character varying(120) NOT NULL,
        sort_order integer NOT NULL DEFAULT 0,
        is_active boolean NOT NULL DEFAULT TRUE,
        CONSTRAINT "PK_certificate_issuers" PRIMARY KEY (id)
    );
    END IF;
END $EF$;

DO $EF$
BEGIN
    IF NOT EXISTS(SELECT 1 FROM "__EFMigrationsHistory" WHERE "MigrationId" = '20261206191349_InitialCreate') THEN
    CREATE TABLE certificate_translations (
        certificate_id uuid NOT NULL,
        language_code character varying(5) NOT NULL,
        title character varying(200) NOT NULL,
        CONSTRAINT "PK_certificate_translations" PRIMARY KEY (certificate_id, language_code)
    );
    END IF;
END $EF$;

DO $EF$
BEGIN
    IF NOT EXISTS(SELECT 1 FROM "__EFMigrationsHistory" WHERE "MigrationId" = '20261206191349_InitialCreate') THEN
    CREATE TABLE certificates (
        id uuid NOT NULL DEFAULT (gen_random_uuid()),
        site_profile_id uuid NOT NULL,
        issuer_id uuid NOT NULL,
        slug character varying(120) NOT NULL,
        file_media_id uuid,
        thumbnail_media_id uuid,
        file_path text NOT NULL,
        thumbnail_path text,
        verify_url text,
        issued_date date,
        sort_order integer NOT NULL DEFAULT 0,
        is_published boolean NOT NULL DEFAULT TRUE,
        CONSTRAINT "PK_certificates" PRIMARY KEY (id)
    );
    END IF;
END $EF$;

DO $EF$
BEGIN
    IF NOT EXISTS(SELECT 1 FROM "__EFMigrationsHistory" WHERE "MigrationId" = '20261206191349_InitialCreate') THEN
    CREATE TABLE chat_events (
        id bigint GENERATED BY DEFAULT AS IDENTITY,
        created_at timestamp with time zone NOT NULL DEFAULT (CURRENT_TIMESTAMP),
        outcome character varying(30) NOT NULL,
        language character varying(5) NOT NULL,
        message_length integer NOT NULL,
        CONSTRAINT "PK_chat_events" PRIMARY KEY (id)
    );
    END IF;
END $EF$;

DO $EF$
BEGIN
    IF NOT EXISTS(SELECT 1 FROM "__EFMigrationsHistory" WHERE "MigrationId" = '20261206191349_InitialCreate') THEN
    CREATE TABLE chat_messages (
        id uuid NOT NULL DEFAULT (gen_random_uuid()),
        chat_session_id uuid NOT NULL,
        role character varying(20) NOT NULL,
        content text NOT NULL,
        created_at timestamp with time zone NOT NULL DEFAULT (now()),
        CONSTRAINT "PK_chat_messages" PRIMARY KEY (id),
        CONSTRAINT ck_chat_messages_role CHECK (role IN ('user', 'assistant'))
    );
    END IF;
END $EF$;

DO $EF$
BEGIN
    IF NOT EXISTS(SELECT 1 FROM "__EFMigrationsHistory" WHERE "MigrationId" = '20261206191349_InitialCreate') THEN
    CREATE TABLE chat_sessions (
        id uuid NOT NULL DEFAULT (gen_random_uuid()),
        site_profile_id uuid NOT NULL,
        visitor_locale character varying(5),
        origin character varying(255),
        ip_hash character varying(64),
        started_at timestamp with time zone NOT NULL DEFAULT (now()),
        last_activity_at timestamp with time zone NOT NULL DEFAULT (now()),
        CONSTRAINT "PK_chat_sessions" PRIMARY KEY (id)
    );
    END IF;
END $EF$;

DO $EF$
BEGIN
    IF NOT EXISTS(SELECT 1 FROM "__EFMigrationsHistory" WHERE "MigrationId" = '20261206191349_InitialCreate') THEN
    CREATE TABLE competition_certificate_translations (
        competition_certificate_id uuid NOT NULL,
        language_code character varying(5) NOT NULL,
        caption character varying(150) NOT NULL,
        alt_text text NOT NULL,
        CONSTRAINT "PK_competition_certificate_translations" PRIMARY KEY (competition_certificate_id, language_code)
    );
    END IF;
END $EF$;

DO $EF$
BEGIN
    IF NOT EXISTS(SELECT 1 FROM "__EFMigrationsHistory" WHERE "MigrationId" = '20261206191349_InitialCreate') THEN
    CREATE TABLE competition_certificates (
        id uuid NOT NULL DEFAULT (gen_random_uuid()),
        competition_id uuid NOT NULL,
        media_asset_id uuid,
        image_path text NOT NULL,
        sort_order integer NOT NULL DEFAULT 0,
        CONSTRAINT "PK_competition_certificates" PRIMARY KEY (id)
    );
    END IF;
END $EF$;

DO $EF$
BEGIN
    IF NOT EXISTS(SELECT 1 FROM "__EFMigrationsHistory" WHERE "MigrationId" = '20261206191349_InitialCreate') THEN
    CREATE TABLE competition_photo_translations (
        competition_photo_id uuid NOT NULL,
        language_code character varying(5) NOT NULL,
        alt_text text NOT NULL,
        CONSTRAINT "PK_competition_photo_translations" PRIMARY KEY (competition_photo_id, language_code)
    );
    END IF;
END $EF$;

DO $EF$
BEGIN
    IF NOT EXISTS(SELECT 1 FROM "__EFMigrationsHistory" WHERE "MigrationId" = '20261206191349_InitialCreate') THEN
    CREATE TABLE competition_photos (
        id uuid NOT NULL DEFAULT (gen_random_uuid()),
        competition_id uuid NOT NULL,
        media_asset_id uuid,
        image_path text NOT NULL,
        sort_order integer NOT NULL DEFAULT 0,
        CONSTRAINT "PK_competition_photos" PRIMARY KEY (id)
    );
    END IF;
END $EF$;

DO $EF$
BEGIN
    IF NOT EXISTS(SELECT 1 FROM "__EFMigrationsHistory" WHERE "MigrationId" = '20261206191349_InitialCreate') THEN
    CREATE TABLE competition_translations (
        competition_id uuid NOT NULL,
        language_code character varying(5) NOT NULL,
        badge character varying(80) NOT NULL,
        date_label character varying(80) NOT NULL,
        description text NOT NULL,
        CONSTRAINT "PK_competition_translations" PRIMARY KEY (competition_id, language_code)
    );
    END IF;
END $EF$;

DO $EF$
BEGIN
    IF NOT EXISTS(SELECT 1 FROM "__EFMigrationsHistory" WHERE "MigrationId" = '20261206191349_InitialCreate') THEN
    CREATE TABLE competitions (
        id uuid NOT NULL DEFAULT (gen_random_uuid()),
        site_profile_id uuid NOT NULL,
        slug character varying(80) NOT NULL,
        name character varying(150) NOT NULL,
        place character varying(200),
        event_date date,
        sort_order integer NOT NULL DEFAULT 0,
        is_published boolean NOT NULL DEFAULT TRUE,
        CONSTRAINT "PK_competitions" PRIMARY KEY (id)
    );
    END IF;
END $EF$;

DO $EF$
BEGIN
    IF NOT EXISTS(SELECT 1 FROM "__EFMigrationsHistory" WHERE "MigrationId" = '20261206191349_InitialCreate') THEN
    CREATE TABLE experience_entries (
        id uuid NOT NULL DEFAULT (gen_random_uuid()),
        site_profile_id uuid NOT NULL,
        kind character varying(20) NOT NULL,
        org_name character varying(150) NOT NULL,
        date_label character varying(80) NOT NULL,
        sort_order integer NOT NULL DEFAULT 0,
        is_published boolean NOT NULL DEFAULT TRUE,
        CONSTRAINT "PK_experience_entries" PRIMARY KEY (id),
        CONSTRAINT ck_experience_entries_kind CHECK (kind IN ('work', 'education'))
    );
    END IF;
END $EF$;

DO $EF$
BEGIN
    IF NOT EXISTS(SELECT 1 FROM "__EFMigrationsHistory" WHERE "MigrationId" = '20261206191349_InitialCreate') THEN
    CREATE TABLE experience_entry_translations (
        experience_entry_id uuid NOT NULL,
        language_code character varying(5) NOT NULL,
        title character varying(150) NOT NULL,
        detail text,
        CONSTRAINT "PK_experience_entry_translations" PRIMARY KEY (experience_entry_id, language_code)
    );
    END IF;
END $EF$;

DO $EF$
BEGIN
    IF NOT EXISTS(SELECT 1 FROM "__EFMigrationsHistory" WHERE "MigrationId" = '20261206191349_InitialCreate') THEN
    CREATE TABLE github_repo_showcases (
        id uuid NOT NULL DEFAULT (gen_random_uuid()),
        site_profile_id uuid NOT NULL,
        name character varying(120) NOT NULL,
        description text NOT NULL,
        language_name character varying(50),
        url text NOT NULL,
        sort_order integer NOT NULL DEFAULT 0,
        is_featured boolean NOT NULL DEFAULT FALSE,
        CONSTRAINT "PK_github_repo_showcases" PRIMARY KEY (id)
    );
    END IF;
END $EF$;

DO $EF$
BEGIN
    IF NOT EXISTS(SELECT 1 FROM "__EFMigrationsHistory" WHERE "MigrationId" = '20261206191349_InitialCreate') THEN
    CREATE TABLE languages (
        code character varying(5) NOT NULL,
        name character varying(50) NOT NULL,
        native_name character varying(50),
        direction character varying(3) NOT NULL DEFAULT ('ltr'),
        is_default boolean NOT NULL DEFAULT FALSE,
        is_active boolean NOT NULL DEFAULT TRUE,
        CONSTRAINT "PK_languages" PRIMARY KEY (code),
        CONSTRAINT ck_languages_direction CHECK (direction IN ('ltr', 'rtl'))
    );
    END IF;
END $EF$;

DO $EF$
BEGIN
    IF NOT EXISTS(SELECT 1 FROM "__EFMigrationsHistory" WHERE "MigrationId" = '20261206191349_InitialCreate') THEN
    CREATE TABLE media_assets (
        id uuid NOT NULL DEFAULT (gen_random_uuid()),
        asset_key character varying(120) NOT NULL,
        kind character varying(20) NOT NULL,
        file_path text NOT NULL,
        mime_type character varying(100),
        width_px integer,
        height_px integer,
        size_bytes bigint,
        alt_text_default text,
        created_at timestamp with time zone NOT NULL DEFAULT (now()),
        updated_at timestamp with time zone NOT NULL DEFAULT (now()),
        CONSTRAINT "PK_media_assets" PRIMARY KEY (id),
        CONSTRAINT ck_media_assets_kind CHECK (kind IN ('image', 'pdf', 'icon', 'document'))
    );
    END IF;
END $EF$;

DO $EF$
BEGIN
    IF NOT EXISTS(SELECT 1 FROM "__EFMigrationsHistory" WHERE "MigrationId" = '20261206191349_InitialCreate') THEN
    CREATE TABLE note_translations (
        note_id uuid NOT NULL,
        language_code character varying(5) NOT NULL,
        excerpt text NOT NULL,
        CONSTRAINT "PK_note_translations" PRIMARY KEY (note_id, language_code)
    );
    END IF;
END $EF$;

DO $EF$
BEGIN
    IF NOT EXISTS(SELECT 1 FROM "__EFMigrationsHistory" WHERE "MigrationId" = '20261206191349_InitialCreate') THEN
    CREATE TABLE notes (
        id uuid NOT NULL DEFAULT (gen_random_uuid()),
        site_profile_id uuid NOT NULL,
        slug character varying(120) NOT NULL,
        title character varying(200) NOT NULL,
        external_url text,
        published_at date,
        sort_order integer NOT NULL DEFAULT 0,
        is_published boolean NOT NULL DEFAULT FALSE,
        CONSTRAINT "PK_notes" PRIMARY KEY (id)
    );
    END IF;
END $EF$;

DO $EF$
BEGIN
    IF NOT EXISTS(SELECT 1 FROM "__EFMigrationsHistory" WHERE "MigrationId" = '20261206191349_InitialCreate') THEN
    CREATE TABLE permissions (
        id uuid NOT NULL DEFAULT (gen_random_uuid()),
        code character varying(80) NOT NULL,
        description character varying(255),
        CONSTRAINT "PK_permissions" PRIMARY KEY (id)
    );
    END IF;
END $EF$;

DO $EF$
BEGIN
    IF NOT EXISTS(SELECT 1 FROM "__EFMigrationsHistory" WHERE "MigrationId" = '20261206191349_InitialCreate') THEN
    CREATE TABLE profile_fact_translations (
        profile_fact_id uuid NOT NULL,
        language_code character varying(5) NOT NULL,
        label character varying(120) NOT NULL,
        value_text text,
        CONSTRAINT "PK_profile_fact_translations" PRIMARY KEY (profile_fact_id, language_code)
    );
    END IF;
END $EF$;

DO $EF$
BEGIN
    IF NOT EXISTS(SELECT 1 FROM "__EFMigrationsHistory" WHERE "MigrationId" = '20261206191349_InitialCreate') THEN
    CREATE TABLE profile_facts (
        id uuid NOT NULL DEFAULT (gen_random_uuid()),
        site_profile_id uuid NOT NULL,
        key character varying(40) NOT NULL,
        value_text character varying(255),
        value_type character varying(20) NOT NULL DEFAULT ('text'),
        sort_order integer NOT NULL DEFAULT 0,
        CONSTRAINT "PK_profile_facts" PRIMARY KEY (id),
        CONSTRAINT ck_profile_facts_value_type CHECK (value_type IN ('text', 'languages', 'status'))
    );
    END IF;
END $EF$;

DO $EF$
BEGIN
    IF NOT EXISTS(SELECT 1 FROM "__EFMigrationsHistory" WHERE "MigrationId" = '20261206191349_InitialCreate') THEN
    CREATE TABLE profile_spoken_languages (
        site_profile_id uuid NOT NULL,
        spoken_language_id uuid NOT NULL,
        sort_order integer NOT NULL DEFAULT 0,
        CONSTRAINT "PK_profile_spoken_languages" PRIMARY KEY (site_profile_id, spoken_language_id)
    );
    END IF;
END $EF$;

DO $EF$
BEGIN
    IF NOT EXISTS(SELECT 1 FROM "__EFMigrationsHistory" WHERE "MigrationId" = '20261206191349_InitialCreate') THEN
    CREATE TABLE profile_stat_translations (
        profile_stat_id uuid NOT NULL,
        language_code character varying(5) NOT NULL,
        caption character varying(120) NOT NULL,
        CONSTRAINT "PK_profile_stat_translations" PRIMARY KEY (profile_stat_id, language_code)
    );
    END IF;
END $EF$;

DO $EF$
BEGIN
    IF NOT EXISTS(SELECT 1 FROM "__EFMigrationsHistory" WHERE "MigrationId" = '20261206191349_InitialCreate') THEN
    CREATE TABLE profile_stats (
        id uuid NOT NULL DEFAULT (gen_random_uuid()),
        site_profile_id uuid NOT NULL,
        key character varying(30) NOT NULL,
        value character varying(20) NOT NULL,
        sort_order integer NOT NULL DEFAULT 0,
        CONSTRAINT "PK_profile_stats" PRIMARY KEY (id)
    );
    END IF;
END $EF$;

DO $EF$
BEGIN
    IF NOT EXISTS(SELECT 1 FROM "__EFMigrationsHistory" WHERE "MigrationId" = '20261206191349_InitialCreate') THEN
    CREATE TABLE project_categories (
        id uuid NOT NULL DEFAULT (gen_random_uuid()),
        code character varying(30) NOT NULL,
        sort_order integer NOT NULL DEFAULT 0,
        is_active boolean NOT NULL DEFAULT TRUE,
        CONSTRAINT "PK_project_categories" PRIMARY KEY (id)
    );
    END IF;
END $EF$;

DO $EF$
BEGIN
    IF NOT EXISTS(SELECT 1 FROM "__EFMigrationsHistory" WHERE "MigrationId" = '20261206191349_InitialCreate') THEN
    CREATE TABLE project_category_map (
        project_id uuid NOT NULL,
        project_category_id uuid NOT NULL,
        sort_order integer NOT NULL DEFAULT 0,
        CONSTRAINT "PK_project_category_map" PRIMARY KEY (project_id, project_category_id)
    );
    END IF;
END $EF$;

DO $EF$
BEGIN
    IF NOT EXISTS(SELECT 1 FROM "__EFMigrationsHistory" WHERE "MigrationId" = '20261206191349_InitialCreate') THEN
    CREATE TABLE project_category_translations (
        project_category_id uuid NOT NULL,
        language_code character varying(5) NOT NULL,
        label character varying(80) NOT NULL,
        CONSTRAINT "PK_project_category_translations" PRIMARY KEY (project_category_id, language_code)
    );
    END IF;
END $EF$;

DO $EF$
BEGIN
    IF NOT EXISTS(SELECT 1 FROM "__EFMigrationsHistory" WHERE "MigrationId" = '20261206191349_InitialCreate') THEN
    CREATE TABLE project_highlight_translations (
        project_highlight_id uuid NOT NULL,
        language_code character varying(5) NOT NULL,
        text text NOT NULL,
        CONSTRAINT "PK_project_highlight_translations" PRIMARY KEY (project_highlight_id, language_code)
    );
    END IF;
END $EF$;

DO $EF$
BEGIN
    IF NOT EXISTS(SELECT 1 FROM "__EFMigrationsHistory" WHERE "MigrationId" = '20261206191349_InitialCreate') THEN
    CREATE TABLE project_highlights (
        id uuid NOT NULL DEFAULT (gen_random_uuid()),
        project_id uuid NOT NULL,
        sort_order integer NOT NULL DEFAULT 0,
        CONSTRAINT "PK_project_highlights" PRIMARY KEY (id)
    );
    END IF;
END $EF$;

DO $EF$
BEGIN
    IF NOT EXISTS(SELECT 1 FROM "__EFMigrationsHistory" WHERE "MigrationId" = '20261206191349_InitialCreate') THEN
    CREATE TABLE project_links (
        id uuid NOT NULL DEFAULT (gen_random_uuid()),
        project_id uuid NOT NULL,
        type character varying(20) NOT NULL,
        url text NOT NULL,
        sort_order integer NOT NULL DEFAULT 0,
        is_active boolean NOT NULL DEFAULT TRUE,
        CONSTRAINT "PK_project_links" PRIMARY KEY (id),
        CONSTRAINT ck_project_links_type CHECK (type IN ('github', 'live', 'video'))
    );
    END IF;
END $EF$;

DO $EF$
BEGIN
    IF NOT EXISTS(SELECT 1 FROM "__EFMigrationsHistory" WHERE "MigrationId" = '20261206191349_InitialCreate') THEN
    CREATE TABLE project_stack_items (
        id uuid NOT NULL DEFAULT (gen_random_uuid()),
        project_id uuid NOT NULL,
        name character varying(80) NOT NULL,
        sort_order integer NOT NULL DEFAULT 0,
        CONSTRAINT "PK_project_stack_items" PRIMARY KEY (id)
    );
    END IF;
END $EF$;

DO $EF$
BEGIN
    IF NOT EXISTS(SELECT 1 FROM "__EFMigrationsHistory" WHERE "MigrationId" = '20261206191349_InitialCreate') THEN
    CREATE TABLE project_translations (
        project_id uuid NOT NULL,
        language_code character varying(5) NOT NULL,
        summary text NOT NULL,
        description text NOT NULL,
        CONSTRAINT "PK_project_translations" PRIMARY KEY (project_id, language_code)
    );
    END IF;
END $EF$;

DO $EF$
BEGIN
    IF NOT EXISTS(SELECT 1 FROM "__EFMigrationsHistory" WHERE "MigrationId" = '20261206191349_InitialCreate') THEN
    CREATE TABLE projects (
        id uuid NOT NULL DEFAULT (gen_random_uuid()),
        site_profile_id uuid NOT NULL,
        slug character varying(80) NOT NULL,
        title character varying(150) NOT NULL,
        role_label character varying(150),
        status character varying(20) NOT NULL,
        featured boolean NOT NULL DEFAULT FALSE,
        sort_order integer NOT NULL DEFAULT 0,
        is_published boolean NOT NULL DEFAULT TRUE,
        created_at timestamp with time zone NOT NULL DEFAULT (now()),
        updated_at timestamp with time zone NOT NULL DEFAULT (now()),
        CONSTRAINT "PK_projects" PRIMARY KEY (id),
        CONSTRAINT ck_projects_status CHECK (status IN ('live', 'inProgress', 'private', 'demo'))
    );
    END IF;
END $EF$;

DO $EF$
BEGIN
    IF NOT EXISTS(SELECT 1 FROM "__EFMigrationsHistory" WHERE "MigrationId" = '20261206191349_InitialCreate') THEN
    CREATE TABLE role_permissions (
        role_id uuid NOT NULL,
        permission_id uuid NOT NULL,
        granted_at timestamp with time zone NOT NULL DEFAULT (now()),
        CONSTRAINT "PK_role_permissions" PRIMARY KEY (role_id, permission_id)
    );
    END IF;
END $EF$;

DO $EF$
BEGIN
    IF NOT EXISTS(SELECT 1 FROM "__EFMigrationsHistory" WHERE "MigrationId" = '20261206191349_InitialCreate') THEN
    CREATE TABLE roles (
        id uuid NOT NULL DEFAULT (gen_random_uuid()),
        code character varying(50) NOT NULL,
        name character varying(100) NOT NULL,
        CONSTRAINT "PK_roles" PRIMARY KEY (id)
    );
    END IF;
END $EF$;

DO $EF$
BEGIN
    IF NOT EXISTS(SELECT 1 FROM "__EFMigrationsHistory" WHERE "MigrationId" = '20261206191349_InitialCreate') THEN
    CREATE TABLE service_bullet_translations (
        service_bullet_id uuid NOT NULL,
        language_code character varying(5) NOT NULL,
        text text NOT NULL,
        CONSTRAINT "PK_service_bullet_translations" PRIMARY KEY (service_bullet_id, language_code)
    );
    END IF;
END $EF$;

DO $EF$
BEGIN
    IF NOT EXISTS(SELECT 1 FROM "__EFMigrationsHistory" WHERE "MigrationId" = '20261206191349_InitialCreate') THEN
    CREATE TABLE service_bullets (
        id uuid NOT NULL DEFAULT (gen_random_uuid()),
        service_id uuid NOT NULL,
        sort_order integer NOT NULL DEFAULT 0,
        CONSTRAINT "PK_service_bullets" PRIMARY KEY (id)
    );
    END IF;
END $EF$;

DO $EF$
BEGIN
    IF NOT EXISTS(SELECT 1 FROM "__EFMigrationsHistory" WHERE "MigrationId" = '20261206191349_InitialCreate') THEN
    CREATE TABLE service_translations (
        service_id uuid NOT NULL,
        language_code character varying(5) NOT NULL,
        title character varying(150) NOT NULL,
        description text NOT NULL,
        CONSTRAINT "PK_service_translations" PRIMARY KEY (service_id, language_code)
    );
    END IF;
END $EF$;

DO $EF$
BEGIN
    IF NOT EXISTS(SELECT 1 FROM "__EFMigrationsHistory" WHERE "MigrationId" = '20261206191349_InitialCreate') THEN
    CREATE TABLE services (
        id uuid NOT NULL DEFAULT (gen_random_uuid()),
        site_profile_id uuid NOT NULL,
        slug character varying(60) NOT NULL,
        icon_key character varying(40) NOT NULL,
        sort_order integer NOT NULL DEFAULT 0,
        is_active boolean NOT NULL DEFAULT TRUE,
        CONSTRAINT "PK_services" PRIMARY KEY (id)
    );
    END IF;
END $EF$;

DO $EF$
BEGIN
    IF NOT EXISTS(SELECT 1 FROM "__EFMigrationsHistory" WHERE "MigrationId" = '20261206191349_InitialCreate') THEN
    CREATE TABLE site_profile_translations (
        id uuid NOT NULL DEFAULT (gen_random_uuid()),
        site_profile_id uuid NOT NULL,
        language_code character varying(5) NOT NULL,
        hero_eyebrow character varying(120),
        hero_title text,
        hero_pitch text,
        about_lead text,
        about_body text,
        seo_title character varying(200),
        seo_description text,
        created_at timestamp with time zone NOT NULL DEFAULT (now()),
        updated_at timestamp with time zone NOT NULL DEFAULT (now()),
        CONSTRAINT "PK_site_profile_translations" PRIMARY KEY (id)
    );
    END IF;
END $EF$;

DO $EF$
BEGIN
    IF NOT EXISTS(SELECT 1 FROM "__EFMigrationsHistory" WHERE "MigrationId" = '20261206191349_InitialCreate') THEN
    CREATE TABLE site_profiles (
        id uuid NOT NULL DEFAULT (gen_random_uuid()),
        slug character varying(80) NOT NULL,
        full_name character varying(150) NOT NULL,
        headline character varying(200) NOT NULL,
        email character varying(254) NOT NULL,
        phone character varying(30),
        location character varying(120) NOT NULL,
        focus_text character varying(255) NOT NULL,
        avatar_media_id uuid,
        cv_en_media_id uuid,
        cv_fr_media_id uuid,
        github_username character varying(100),
        is_available boolean NOT NULL DEFAULT TRUE,
        created_at timestamp with time zone NOT NULL DEFAULT (now()),
        updated_at timestamp with time zone NOT NULL DEFAULT (now()),
        CONSTRAINT "PK_site_profiles" PRIMARY KEY (id)
    );
    END IF;
END $EF$;

DO $EF$
BEGIN
    IF NOT EXISTS(SELECT 1 FROM "__EFMigrationsHistory" WHERE "MigrationId" = '20261206191349_InitialCreate') THEN
    CREATE TABLE skill_group_translations (
        skill_group_id uuid NOT NULL,
        language_code character varying(5) NOT NULL,
        title character varying(120) NOT NULL,
        CONSTRAINT "PK_skill_group_translations" PRIMARY KEY (skill_group_id, language_code)
    );
    END IF;
END $EF$;

DO $EF$
BEGIN
    IF NOT EXISTS(SELECT 1 FROM "__EFMigrationsHistory" WHERE "MigrationId" = '20261206191349_InitialCreate') THEN
    CREATE TABLE skill_groups (
        id uuid NOT NULL DEFAULT (gen_random_uuid()),
        site_profile_id uuid NOT NULL,
        slug character varying(60) NOT NULL,
        icon_key character varying(40) NOT NULL,
        sort_order integer NOT NULL DEFAULT 0,
        is_active boolean NOT NULL DEFAULT TRUE,
        CONSTRAINT "PK_skill_groups" PRIMARY KEY (id)
    );
    END IF;
END $EF$;

DO $EF$
BEGIN
    IF NOT EXISTS(SELECT 1 FROM "__EFMigrationsHistory" WHERE "MigrationId" = '20261206191349_InitialCreate') THEN
    CREATE TABLE skills (
        id uuid NOT NULL DEFAULT (gen_random_uuid()),
        skill_group_id uuid NOT NULL,
        name character varying(120) NOT NULL,
        sort_order integer NOT NULL DEFAULT 0,
        is_active boolean NOT NULL DEFAULT TRUE,
        CONSTRAINT "PK_skills" PRIMARY KEY (id)
    );
    END IF;
END $EF$;

DO $EF$
BEGIN
    IF NOT EXISTS(SELECT 1 FROM "__EFMigrationsHistory" WHERE "MigrationId" = '20261206191349_InitialCreate') THEN
    CREATE TABLE social_links (
        id uuid NOT NULL DEFAULT (gen_random_uuid()),
        site_profile_id uuid NOT NULL,
        platform character varying(30) NOT NULL,
        label_key character varying(60) NOT NULL,
        display_value character varying(255),
        url text NOT NULL,
        icon_key character varying(40),
        is_contact_card boolean NOT NULL DEFAULT FALSE,
        is_footer boolean NOT NULL DEFAULT FALSE,
        sort_order integer NOT NULL DEFAULT 0,
        is_active boolean NOT NULL DEFAULT TRUE,
        CONSTRAINT "PK_social_links" PRIMARY KEY (id)
    );
    END IF;
END $EF$;

DO $EF$
BEGIN
    IF NOT EXISTS(SELECT 1 FROM "__EFMigrationsHistory" WHERE "MigrationId" = '20261206191349_InitialCreate') THEN
    CREATE TABLE spoken_language_translations (
        spoken_language_id uuid NOT NULL,
        language_code character varying(5) NOT NULL,
        label character varying(80) NOT NULL,
        CONSTRAINT "PK_spoken_language_translations" PRIMARY KEY (spoken_language_id, language_code)
    );
    END IF;
END $EF$;

DO $EF$
BEGIN
    IF NOT EXISTS(SELECT 1 FROM "__EFMigrationsHistory" WHERE "MigrationId" = '20261206191349_InitialCreate') THEN
    CREATE TABLE spoken_languages (
        id uuid NOT NULL DEFAULT (gen_random_uuid()),
        code character varying(30) NOT NULL,
        sort_order integer NOT NULL DEFAULT 0,
        is_active boolean NOT NULL DEFAULT TRUE,
        CONSTRAINT "PK_spoken_languages" PRIMARY KEY (id)
    );
    END IF;
END $EF$;

DO $EF$
BEGIN
    IF NOT EXISTS(SELECT 1 FROM "__EFMigrationsHistory" WHERE "MigrationId" = '20261206191349_InitialCreate') THEN
    CREATE TABLE tech_stack_items (
        id uuid NOT NULL DEFAULT (gen_random_uuid()),
        site_profile_id uuid NOT NULL,
        name character varying(80) NOT NULL,
        sort_order integer NOT NULL DEFAULT 0,
        is_active boolean NOT NULL DEFAULT TRUE,
        CONSTRAINT "PK_tech_stack_items" PRIMARY KEY (id)
    );
    END IF;
END $EF$;

DO $EF$
BEGIN
    IF NOT EXISTS(SELECT 1 FROM "__EFMigrationsHistory" WHERE "MigrationId" = '20261206191349_InitialCreate') THEN
    CREATE TABLE testimonial_translations (
        testimonial_id uuid NOT NULL,
        language_code character varying(5) NOT NULL,
        quote text NOT NULL,
        role_label character varying(150),
        CONSTRAINT "PK_testimonial_translations" PRIMARY KEY (testimonial_id, language_code)
    );
    END IF;
END $EF$;

DO $EF$
BEGIN
    IF NOT EXISTS(SELECT 1 FROM "__EFMigrationsHistory" WHERE "MigrationId" = '20261206191349_InitialCreate') THEN
    CREATE TABLE testimonials (
        id uuid NOT NULL DEFAULT (gen_random_uuid()),
        site_profile_id uuid NOT NULL,
        author_name character varying(120) NOT NULL,
        source_url text,
        sort_order integer NOT NULL DEFAULT 0,
        is_published boolean NOT NULL DEFAULT FALSE,
        CONSTRAINT "PK_testimonials" PRIMARY KEY (id)
    );
    END IF;
END $EF$;

DO $EF$
BEGIN
    IF NOT EXISTS(SELECT 1 FROM "__EFMigrationsHistory" WHERE "MigrationId" = '20261206191349_InitialCreate') THEN
    CREATE TABLE timeline_entries (
        id uuid NOT NULL DEFAULT (gen_random_uuid()),
        site_profile_id uuid NOT NULL,
        entry_key character varying(80) NOT NULL,
        date_label character varying(60) NOT NULL,
        icon_key character varying(40) NOT NULL,
        sort_order integer NOT NULL DEFAULT 0,
        is_published boolean NOT NULL DEFAULT TRUE,
        CONSTRAINT "PK_timeline_entries" PRIMARY KEY (id)
    );
    END IF;
END $EF$;

DO $EF$
BEGIN
    IF NOT EXISTS(SELECT 1 FROM "__EFMigrationsHistory" WHERE "MigrationId" = '20261206191349_InitialCreate') THEN
    CREATE TABLE timeline_entry_translations (
        timeline_entry_id uuid NOT NULL,
        language_code character varying(5) NOT NULL,
        title character varying(200) NOT NULL,
        body text NOT NULL,
        CONSTRAINT "PK_timeline_entry_translations" PRIMARY KEY (timeline_entry_id, language_code)
    );
    END IF;
END $EF$;

DO $EF$
BEGIN
    IF NOT EXISTS(SELECT 1 FROM "__EFMigrationsHistory" WHERE "MigrationId" = '20261206191349_InitialCreate') THEN
    CREATE UNIQUE INDEX "IX_admin_users_email" ON admin_users (email);
    END IF;
END $EF$;

DO $EF$
BEGIN
    IF NOT EXISTS(SELECT 1 FROM "__EFMigrationsHistory" WHERE "MigrationId" = '20261206191349_InitialCreate') THEN
    CREATE UNIQUE INDEX "IX_case_studies_slug" ON case_studies (slug);
    END IF;
END $EF$;

DO $EF$
BEGIN
    IF NOT EXISTS(SELECT 1 FROM "__EFMigrationsHistory" WHERE "MigrationId" = '20261206191349_InitialCreate') THEN
    CREATE UNIQUE INDEX "IX_certificate_issuers_name" ON certificate_issuers (name);
    END IF;
END $EF$;

DO $EF$
BEGIN
    IF NOT EXISTS(SELECT 1 FROM "__EFMigrationsHistory" WHERE "MigrationId" = '20261206191349_InitialCreate') THEN
    CREATE UNIQUE INDEX "IX_certificates_slug" ON certificates (slug);
    END IF;
END $EF$;

DO $EF$
BEGIN
    IF NOT EXISTS(SELECT 1 FROM "__EFMigrationsHistory" WHERE "MigrationId" = '20261206191349_InitialCreate') THEN
    CREATE UNIQUE INDEX "IX_competitions_slug" ON competitions (slug);
    END IF;
END $EF$;

DO $EF$
BEGIN
    IF NOT EXISTS(SELECT 1 FROM "__EFMigrationsHistory" WHERE "MigrationId" = '20261206191349_InitialCreate') THEN
    CREATE UNIQUE INDEX "IX_media_assets_asset_key" ON media_assets (asset_key);
    END IF;
END $EF$;

DO $EF$
BEGIN
    IF NOT EXISTS(SELECT 1 FROM "__EFMigrationsHistory" WHERE "MigrationId" = '20261206191349_InitialCreate') THEN
    CREATE UNIQUE INDEX "IX_notes_slug" ON notes (slug);
    END IF;
END $EF$;

DO $EF$
BEGIN
    IF NOT EXISTS(SELECT 1 FROM "__EFMigrationsHistory" WHERE "MigrationId" = '20261206191349_InitialCreate') THEN
    CREATE UNIQUE INDEX "IX_permissions_code" ON permissions (code);
    END IF;
END $EF$;

DO $EF$
BEGIN
    IF NOT EXISTS(SELECT 1 FROM "__EFMigrationsHistory" WHERE "MigrationId" = '20261206191349_InitialCreate') THEN
    CREATE UNIQUE INDEX "IX_project_categories_code" ON project_categories (code);
    END IF;
END $EF$;

DO $EF$
BEGIN
    IF NOT EXISTS(SELECT 1 FROM "__EFMigrationsHistory" WHERE "MigrationId" = '20261206191349_InitialCreate') THEN
    CREATE UNIQUE INDEX "IX_projects_slug" ON projects (slug);
    END IF;
END $EF$;

DO $EF$
BEGIN
    IF NOT EXISTS(SELECT 1 FROM "__EFMigrationsHistory" WHERE "MigrationId" = '20261206191349_InitialCreate') THEN
    CREATE UNIQUE INDEX "IX_roles_code" ON roles (code);
    END IF;
END $EF$;

DO $EF$
BEGIN
    IF NOT EXISTS(SELECT 1 FROM "__EFMigrationsHistory" WHERE "MigrationId" = '20261206191349_InitialCreate') THEN
    CREATE UNIQUE INDEX "IX_services_slug" ON services (slug);
    END IF;
END $EF$;

DO $EF$
BEGIN
    IF NOT EXISTS(SELECT 1 FROM "__EFMigrationsHistory" WHERE "MigrationId" = '20261206191349_InitialCreate') THEN
    CREATE UNIQUE INDEX "IX_site_profiles_email" ON site_profiles (email);
    END IF;
END $EF$;

DO $EF$
BEGIN
    IF NOT EXISTS(SELECT 1 FROM "__EFMigrationsHistory" WHERE "MigrationId" = '20261206191349_InitialCreate') THEN
    CREATE UNIQUE INDEX "IX_site_profiles_slug" ON site_profiles (slug);
    END IF;
END $EF$;

DO $EF$
BEGIN
    IF NOT EXISTS(SELECT 1 FROM "__EFMigrationsHistory" WHERE "MigrationId" = '20261206191349_InitialCreate') THEN
    CREATE UNIQUE INDEX "IX_spoken_languages_code" ON spoken_languages (code);
    END IF;
END $EF$;

DO $EF$
BEGIN
    IF NOT EXISTS(SELECT 1 FROM "__EFMigrationsHistory" WHERE "MigrationId" = '20261206191349_InitialCreate') THEN
    CREATE UNIQUE INDEX "IX_timeline_entries_entry_key" ON timeline_entries (entry_key);
    END IF;
END $EF$;

DO $EF$
BEGIN
    IF NOT EXISTS(SELECT 1 FROM "__EFMigrationsHistory" WHERE "MigrationId" = '20261206191349_InitialCreate') THEN
    INSERT INTO "__EFMigrationsHistory" ("MigrationId", "ProductVersion")
    VALUES ('20261206191349_InitialCreate', '9.0.0');
    END IF;
END $EF$;
COMMIT;

