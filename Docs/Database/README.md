# Database

Database conception reference for the **Mohammed Bourass portfolio** frontend (`C:\Users\USER\Desktop\My thing\MyPrtoflio`). This README replaces the previous placeholder and is based on a read-only analysis of the frontend codebase (no backend code, no SQL scripts, no migrations).

## Project Understanding
- **What the app is:** A static single-page portfolio website for **Mohammed Bourass** (Software Engineer, ENSA Fes Computer Science student, Fes, Morocco). It presents profile, services, skills, projects, competitions, case studies, learning journey, quote, certificates, GitHub activity, testimonials, notes, experience/education, and contact channels. The UI is multilingual (**EN/FR/AR**, RTL for Arabic), supports dark/light theme, has a command palette, and includes an AI chat widget.
- **Frontend evidence (read):** `src/App.tsx`, `src/components/*`, `src/data/*`, `src/i18n/en.json|fr.json|ar.json`, `src/lib/i18n.ts`, `src/lib/assets.ts`, `src/hooks/useGithubActivity.ts`, `src/types/github.ts`, `worker/worker.js`, `worker/schema.sql`, `index.html`, `public/*`.
- **Actors/roles:**
  - **Visitor (anonymous):** browses sections, switches language/theme, filters projects, opens project modal/lightbox, downloads CV, copies email, opens external/contact links, uses command palette, asks chat assistant questions.
  - **Portfolio owner / content admin (inferred, no UI):** would manage profile/content/media/translations in a backend CMS.
  - **AI chat service (Cloudflare Worker):** receives messages, applies fixed profile prompt/rate limit, returns reply/links; optionally logs anonymous event to D1.
  - **GitHub API (external):** supplies live activity data; frontend falls back to static curated repos.
- **Target DBMS (chosen):** **PostgreSQL 15+**. Naming: **snake_case**, **plural table names**. PK strategy: **UUID** (`uuid` default `gen_random_uuid()`), except the actual worker D1 analytics table keeps its existing bigint identity shape.

## Entities
| Entity | Purpose | Frontend evidence |
|---|---|---|
| site_profile | Owner/site identity | `src/data/profile.ts`, hero/about/footer/contact, `index.html` Person schema |
| site_profile_translation | Localized profile/SEO/hero/about/footer text | `src/i18n/*.json` (`hero/about/footer`) |
| language | UI locale | `src/lib/i18n.ts`, language switcher (`en,fr,ar`) |
| media_asset | Images/PDFs/icons/files | `public/*`, CV/profile/certificates/competition/OG/favicon |
| social_link | Social/contact channels | `profile.ts`, contact cards/footer/social icons |
| spoken_language | Human languages spoken | `profile.languages`, About fact chips |
| profile_spoken_language | Profile-to-spoken-language link | About languages row |
| availability_chip | Availability badges (PFE 6 months, Freelance, etc.) | `App.tsx` AvailabilityStatus, `i18n.availability.chips` |
| profile_stat | Hero stats (`06/40/05/09`) | `profile.stats`, StatsRow |
| tech_stack_item | Hero stack strip | `profile.stack` |
| profile_fact | About facts rows | `profile.facts` |
| service | Offered service card | `src/data/services.ts` |
| service_bullet | Service bullet item | `services.bullets` |
| skill_group | Skill category | `src/data/skills.ts` |
| skill | Skill chip | `skills.items` |
| project_category | Project filter category | `ProjectsSection.tsx` filters |
| project | Portfolio project | `src/data/projects.ts`, ProjectsSection/modal |
| project_link | GitHub/live/video link | `project.links` |
| project_highlight | Modal highlight bullet | `project.highlights` |
| project_stack_item | Project tech tag | `project.stack` |
| case_study | Case study card (empty now) | `src/data/caseStudies.ts`, CaseStudiesSection |
| competition | Competition/hackathon entry | `src/data/competitions.ts`, CompetitionsSection |
| competition_photo | Receiving/event photo | competition `photos[]`, lightbox |
| competition_certificate | Competition certificate image | competition `certificates[]`, lightbox |
| timeline_entry | Learning journey item | `src/data/timeline.ts`, Journey section |
| certificate_issuer | Certificate grouping issuer | `certificates.ts`, issuerOrder |
| certificate | Certificate PDF/card | `certificates.ts`, CertificatesSection |
| github_repo_showcase | Curated/static fallback repo | `src/data/github.ts`, GitHub section |
| testimonial | Testimonial card (empty now) | `src/data/testimonials.ts` |
| note | Note/article card (empty now) | `src/data/notes.ts` |
| experience_entry | Work/education row (visible) | `App.tsx` Experience section |
| chat_event | Anonymous chat analytics (actual) | `worker/schema.sql`, `worker/worker.js` |
| chat_session/message | Persisted conversation (inferred) | `ChatWidget.tsx` sends history/messages |
| admin_user/role/permission/audit_log | CMS/auth/audit (inferred) | no admin UI; required for backend CMS |

## Relationships
| From table | To table | Type (1-1 / 1-N / N-N) | FK column | Junction table (if N-N) | ON DELETE / ON UPDATE | Mandatory or optional | Why (source screen/field) |
|---|---|---|---|---|---|---|---|
| site_profiles | media_assets | N-1 | avatar_media_id |  | SET NULL / CASCADE | optional | Hero/profile photo (`Profile-*.webp`, GitHub avatar fallback) |
| site_profiles | media_assets | N-1 | cv_en_media_id |  | SET NULL / CASCADE | optional | Hero CV EN download (`D_ENGLISH.pdf`) |
| site_profiles | media_assets | N-1 | cv_fr_media_id |  | SET NULL / CASCADE | optional | Hero CV FR download (`CV_FRENSH.pdf`) |
| site_profile_translations | site_profiles | N-1 | site_profile_id |  | CASCADE / CASCADE | mandatory | Localized hero/about/footer/SEO text |
| site_profile_translations | languages | N-1 | language_code |  | RESTRICT / CASCADE | mandatory | EN/FR/AR locale |
| social_links | site_profiles | N-1 | site_profile_id |  | CASCADE / CASCADE | mandatory | Contact cards/footer/social icons |
| profile_spoken_languages | site_profiles | N-N | site_profile_id | profile_spoken_languages | CASCADE / CASCADE | mandatory | About "Languages" fact |
| profile_spoken_languages | spoken_languages | N-N | spoken_language_id | profile_spoken_languages | RESTRICT / CASCADE | mandatory | Arabic/French/English/Darija/Rifia chips |
| spoken_language_translations | spoken_languages | N-1 | spoken_language_id |  | CASCADE / CASCADE | mandatory | Localized language label |
| spoken_language_translations | languages | N-1 | language_code |  | RESTRICT / CASCADE | mandatory | UI locale |
| availability_chips | site_profiles | N-1 | site_profile_id |  | CASCADE / CASCADE | mandatory | Availability status chips |
| availability_chip_translations | availability_chips | N-1 | availability_chip_id |  | CASCADE / CASCADE | mandatory | Localized chip labels |
| availability_chip_translations | languages | N-1 | language_code |  | RESTRICT / CASCADE | mandatory | UI locale |
| profile_stats | site_profiles | N-1 | site_profile_id |  | CASCADE / CASCADE | mandatory | Stats row values |
| profile_stat_translations | profile_stats | N-1 | profile_stat_id |  | CASCADE / CASCADE | mandatory | Stat captions (`PFE/ERP/TEAM/MENU`) |
| profile_stat_translations | languages | N-1 | language_code |  | RESTRICT / CASCADE | mandatory | UI locale |
| tech_stack_items | site_profiles | N-1 | site_profile_id |  | CASCADE / CASCADE | mandatory | Hero stack strip |
| profile_facts | site_profiles | N-1 | site_profile_id |  | CASCADE / CASCADE | mandatory | About facts card |
| profile_fact_translations | profile_facts | N-1 | profile_fact_id |  | CASCADE / CASCADE | mandatory | Fact label/value localization |
| profile_fact_translations | languages | N-1 | language_code |  | RESTRICT / CASCADE | mandatory | UI locale |
| services | site_profiles | N-1 | site_profile_id |  | CASCADE / CASCADE | mandatory | Services section |
| service_translations | services | N-1 | service_id |  | CASCADE / CASCADE | mandatory | Service title/description |
| service_translations | languages | N-1 | language_code |  | RESTRICT / CASCADE | mandatory | UI locale |
| service_bullets | services | N-1 | service_id |  | CASCADE / CASCADE | mandatory | Service bullet list |
| service_bullet_translations | service_bullets | N-1 | service_bullet_id |  | CASCADE / CASCADE | mandatory | Bullet text localization |
| service_bullet_translations | languages | N-1 | language_code |  | RESTRICT / CASCADE | mandatory | UI locale |
| skill_groups | site_profiles | N-1 | site_profile_id |  | CASCADE / CASCADE | mandatory | Skills section |
| skill_group_translations | skill_groups | N-1 | skill_group_id |  | CASCADE / CASCADE | mandatory | Group title |
| skill_group_translations | languages | N-1 | language_code |  | RESTRICT / CASCADE | mandatory | UI locale |
| skills | skill_groups | N-1 | skill_group_id |  | CASCADE / CASCADE | mandatory | Skill chips |
| project_category_translations | project_categories | N-1 | project_category_id |  | CASCADE / CASCADE | mandatory | Filter labels |
| project_category_translations | languages | N-1 | language_code |  | RESTRICT / CASCADE | mandatory | UI locale |
| projects | site_profiles | N-1 | site_profile_id |  | CASCADE / CASCADE | mandatory | Projects section |
| project_translations | projects | N-1 | project_id |  | CASCADE / CASCADE | mandatory | Project summary/description |
| project_translations | languages | N-1 | language_code |  | RESTRICT / CASCADE | mandatory | UI locale |
| project_category_map | projects | N-N | project_id | project_category_map | CASCADE / CASCADE | mandatory | Project can be backend+web etc. |
| project_category_map | project_categories | N-N | project_category_id | project_category_map | RESTRICT / CASCADE | mandatory | Filter taxonomy |
| project_highlights | projects | N-1 | project_id |  | CASCADE / CASCADE | optional | Modal highlights |
| project_highlight_translations | project_highlights | N-1 | project_highlight_id |  | CASCADE / CASCADE | mandatory when highlight exists | Highlight text |
| project_highlight_translations | languages | N-1 | language_code |  | RESTRICT / CASCADE | mandatory | UI locale |
| project_links | projects | N-1 | project_id |  | CASCADE / CASCADE | optional | GitHub/live/video buttons |
| project_stack_items | projects | N-1 | project_id |  | CASCADE / CASCADE | optional | Stack chips |
| case_studies | site_profiles | N-1 | site_profile_id |  | CASCADE / CASCADE | optional | Case studies section (empty) |
| case_study_translations | case_studies | N-1 | case_study_id |  | CASCADE / CASCADE | mandatory when case study exists | Localized case study fields |
| case_study_translations | languages | N-1 | language_code |  | RESTRICT / CASCADE | mandatory | UI locale |
| case_study_stack_items | case_studies | N-1 | case_study_id |  | CASCADE / CASCADE | optional | Case study stack chips |
| competitions | site_profiles | N-1 | site_profile_id |  | CASCADE / CASCADE | mandatory | Competitions section |
| competition_translations | competitions | N-1 | competition_id |  | CASCADE / CASCADE | mandatory | Badge/date/description |
| competition_translations | languages | N-1 | language_code |  | RESTRICT / CASCADE | mandatory | UI locale |
| competition_photos | competitions | N-1 | competition_id |  | CASCADE / CASCADE | optional | Photos row/lightbox |
| competition_photos | media_assets | N-1 | media_asset_id |  | SET NULL / CASCADE | optional | Image file metadata |
| competition_photo_translations | competition_photos | N-1 | competition_photo_id |  | CASCADE / CASCADE | mandatory when photo exists | Alt text |
| competition_photo_translations | languages | N-1 | language_code |  | RESTRICT / CASCADE | mandatory | UI locale |
| competition_certificates | competitions | N-1 | competition_id |  | CASCADE / CASCADE | optional | Certificate images row |
| competition_certificates | media_assets | N-1 | media_asset_id |  | SET NULL / CASCADE | optional | Image file metadata |
| competition_certificate_translations | competition_certificates | N-1 | competition_certificate_id |  | CASCADE / CASCADE | mandatory when cert image exists | Caption/alt |
| competition_certificate_translations | languages | N-1 | language_code |  | RESTRICT / CASCADE | mandatory | UI locale |
| timeline_entries | site_profiles | N-1 | site_profile_id |  | CASCADE / CASCADE | mandatory | Journey section |
| timeline_entry_translations | timeline_entries | N-1 | timeline_entry_id |  | CASCADE / CASCADE | mandatory | Title/body localization |
| timeline_entry_translations | languages | N-1 | language_code |  | RESTRICT / CASCADE | mandatory | UI locale |
| certificates | site_profiles | N-1 | site_profile_id |  | CASCADE / CASCADE | mandatory | Certificates section |
| certificates | certificate_issuers | N-1 | issuer_id |  | RESTRICT / CASCADE | mandatory | Grouped by issuer |
| certificates | media_assets | N-1 | file_media_id |  | SET NULL / CASCADE | optional | PDF file |
| certificates | media_assets | N-1 | thumbnail_media_id |  | SET NULL / CASCADE | optional | Thumbnail image |
| certificate_translations | certificates | N-1 | certificate_id |  | CASCADE / CASCADE | mandatory | Certificate title localization |
| certificate_translations | languages | N-1 | language_code |  | RESTRICT / CASCADE | mandatory | UI locale |
| github_repo_showcases | site_profiles | N-1 | site_profile_id |  | CASCADE / CASCADE | optional | Static fallback / curated repos |
| testimonials | site_profiles | N-1 | site_profile_id |  | CASCADE / CASCADE | optional | Testimonials section (empty) |
| testimonial_translations | testimonials | N-1 | testimonial_id |  | CASCADE / CASCADE | mandatory when testimonial exists | Quote/role localization |
| testimonial_translations | languages | N-1 | language_code |  | RESTRICT / CASCADE | mandatory | UI locale |
| notes | site_profiles | N-1 | site_profile_id |  | CASCADE / CASCADE | optional | Notes section (empty) |
| note_translations | notes | N-1 | note_id |  | CASCADE / CASCADE | mandatory when note exists | Excerpt localization |
| note_translations | languages | N-1 | language_code |  | RESTRICT / CASCADE | mandatory | UI locale |
| experience_entries | site_profiles | N-1 | site_profile_id |  | CASCADE / CASCADE | mandatory | Experience & education section |
| experience_entry_translations | experience_entries | N-1 | experience_entry_id |  | CASCADE / CASCADE | mandatory | Role/detail localization |
| experience_entry_translations | languages | N-1 | language_code |  | RESTRICT / CASCADE | mandatory | UI locale |
| chat_sessions | site_profiles | N-1 | site_profile_id |  | CASCADE / CASCADE | optional inferred | Widget tied to site/profile |
| chat_sessions | languages | N-1 | visitor_locale |  | SET NULL / CASCADE | optional | Detected visitor language |
| chat_messages | chat_sessions | N-1 | chat_session_id |  | CASCADE / CASCADE | mandatory inferred | Message history sent to worker |
| chat_events | (none) | standalone |  |  |  |  | Actual worker D1 analytics row |
| admin_user_roles | admin_users | N-N | admin_user_id | admin_user_roles | CASCADE / CASCADE | mandatory inferred | CMS RBAC |
| admin_user_roles | roles | N-N | role_id | admin_user_roles | CASCADE / CASCADE | mandatory inferred | CMS RBAC |
| role_permissions | roles | N-N | role_id | role_permissions | CASCADE / CASCADE | mandatory inferred | CMS RBAC |
| role_permissions | permissions | N-N | permission_id | role_permissions | CASCADE / CASCADE | mandatory inferred | CMS RBAC |
| audit_logs | admin_users | N-1 | actor_admin_user_id |  | SET NULL / CASCADE | optional inferred | Who changed content |

**N-N junction extra columns:** `profile_spoken_languages.sort_order`, `project_category_map.sort_order`, `case_study_stack_items.sort_order`, `admin_user_roles.assigned_at`, `role_permissions.granted_at`. No quantity/price fields exist in UI.

## Charts and Diagrams
### 4.1 Global ERD (all tables)
One-line: Full logical schema for the portfolio backend, including actual worker analytics and inferred CMS/chat persistence.

```mermaid
erDiagram
  LANGUAGES ||--o{ SITE_PROFILE_TRANSLATIONS : localizes
  LANGUAGES ||--o{ SPOKEN_LANGUAGE_TRANSLATIONS : localizes
  LANGUAGES ||--o{ AVAILABILITY_CHIP_TRANSLATIONS : localizes
  LANGUAGES ||--o{ PROFILE_STAT_TRANSLATIONS : localizes
  LANGUAGES ||--o{ PROFILE_FACT_TRANSLATIONS : localizes
  LANGUAGES ||--o{ SERVICE_TRANSLATIONS : localizes
  LANGUAGES ||--o{ SERVICE_BULLET_TRANSLATIONS : localizes
  LANGUAGES ||--o{ SKILL_GROUP_TRANSLATIONS : localizes
  LANGUAGES ||--o{ PROJECT_CATEGORY_TRANSLATIONS : localizes
  LANGUAGES ||--o{ PROJECT_TRANSLATIONS : localizes
  LANGUAGES ||--o{ PROJECT_HIGHLIGHT_TRANSLATIONS : localizes
  LANGUAGES ||--o{ CASE_STUDY_TRANSLATIONS : localizes
  LANGUAGES ||--o{ COMPETITION_TRANSLATIONS : localizes
  LANGUAGES ||--o{ COMPETITION_PHOTO_TRANSLATIONS : localizes
  LANGUAGES ||--o{ COMPETITION_CERTIFICATE_TRANSLATIONS : localizes
  LANGUAGES ||--o{ TIMELINE_ENTRY_TRANSLATIONS : localizes
  LANGUAGES ||--o{ CERTIFICATE_TRANSLATIONS : localizes
  LANGUAGES ||--o{ TESTIMONIAL_TRANSLATIONS : localizes
  LANGUAGES ||--o{ NOTE_TRANSLATIONS : localizes
  LANGUAGES ||--o{ EXPERIENCE_ENTRY_TRANSLATIONS : localizes
  LANGUAGES ||--o{ CHAT_SESSIONS : visitor_locale

  MEDIA_ASSETS ||--o{ SITE_PROFILES : avatar_cv
  SITE_PROFILES ||--o{ SITE_PROFILE_TRANSLATIONS : has
  SITE_PROFILES ||--o{ SOCIAL_LINKS : has
  SITE_PROFILES ||--o{ AVAILABILITY_CHIPS : has
  SITE_PROFILES ||--o{ PROFILE_STATS : has
  SITE_PROFILES ||--o{ TECH_STACK_ITEMS : has
  SITE_PROFILES ||--o{ PROFILE_FACTS : has
  SITE_PROFILES ||--o{ SERVICES : has
  SITE_PROFILES ||--o{ SKILL_GROUPS : has
  SITE_PROFILES ||--o{ PROJECTS : has
  SITE_PROFILES ||--o{ CASE_STUDIES : has
  SITE_PROFILES ||--o{ COMPETITIONS : has
  SITE_PROFILES ||--o{ TIMELINE_ENTRIES : has
  SITE_PROFILES ||--o{ CERTIFICATES : has
  SITE_PROFILES ||--o{ GITHUB_REPO_SHOWCASES : has
  SITE_PROFILES ||--o{ TESTIMONIALS : has
  SITE_PROFILES ||--o{ NOTES : has
  SITE_PROFILES ||--o{ EXPERIENCE_ENTRIES : has
  SITE_PROFILES ||--o{ CHAT_SESSIONS : has

  SPOKEN_LANGUAGES ||--o{ SPOKEN_LANGUAGE_TRANSLATIONS : has
  SITE_PROFILES ||--o{ PROFILE_SPOKEN_LANGUAGES : speaks
  SPOKEN_LANGUAGES ||--o{ PROFILE_SPOKEN_LANGUAGES : is

  SERVICES ||--o{ SERVICE_TRANSLATIONS : has
  SERVICES ||--o{ SERVICE_BULLETS : has
  SERVICE_BULLETS ||--o{ SERVICE_BULLET_TRANSLATIONS : has
  SKILL_GROUPS ||--o{ SKILL_GROUP_TRANSLATIONS : has
  SKILL_GROUPS ||--o{ SKILLS : contains

  PROJECTS ||--o{ PROJECT_TRANSLATIONS : has
  PROJECTS ||--o{ PROJECT_HIGHLIGHTS : has
  PROJECT_HIGHLIGHTS ||--o{ PROJECT_HIGHLIGHT_TRANSLATIONS : has
  PROJECTS ||--o{ PROJECT_LINKS : has
  PROJECTS ||--o{ PROJECT_STACK_ITEMS : has
  PROJECT_CATEGORIES ||--o{ PROJECT_CATEGORY_TRANSLATIONS : has
  PROJECTS ||--o{ PROJECT_CATEGORY_MAP : categorized
  PROJECT_CATEGORIES ||--o{ PROJECT_CATEGORY_MAP : category

  CASE_STUDIES ||--o{ CASE_STUDY_TRANSLATIONS : has
  CASE_STUDIES ||--o{ CASE_STUDY_STACK_ITEMS : has
  COMPETITIONS ||--o{ COMPETITION_TRANSLATIONS : has
  COMPETITIONS ||--o{ COMPETITION_PHOTOS : has
  COMPETITION_PHOTOS ||--o{ COMPETITION_PHOTO_TRANSLATIONS : has
  COMPETITIONS ||--o{ COMPETITION_CERTIFICATES : has
  COMPETITION_CERTIFICATES ||--o{ COMPETITION_CERTIFICATE_TRANSLATIONS : has
  MEDIA_ASSETS ||--o{ COMPETITION_PHOTOS : file
  MEDIA_ASSETS ||--o{ COMPETITION_CERTIFICATES : file

  TIMELINE_ENTRIES ||--o{ TIMELINE_ENTRY_TRANSLATIONS : has
  CERTIFICATE_ISSUERS ||--o{ CERTIFICATES : issues
  CERTIFICATES ||--o{ CERTIFICATE_TRANSLATIONS : has
  MEDIA_ASSETS ||--o{ CERTIFICATES : pdf_thumb
  TESTIMONIALS ||--o{ TESTIMONIAL_TRANSLATIONS : has
  NOTES ||--o{ NOTE_TRANSLATIONS : has
  EXPERIENCE_ENTRIES ||--o{ EXPERIENCE_ENTRY_TRANSLATIONS : has

  CHAT_SESSIONS ||--o{ CHAT_MESSAGES : contains
  ADMIN_USERS ||--o{ ADMIN_USER_ROLES : assigned
  ROLES ||--o{ ADMIN_USER_ROLES : has
  ROLES ||--o{ ROLE_PERMISSIONS : grants
  PERMISSIONS ||--o{ ROLE_PERMISSIONS : includes
  ADMIN_USERS ||--o{ AUDIT_LOGS : acts

  SITE_PROFILES { uuid id PK string slug UK string full_name string email }
  MEDIA_ASSETS { uuid id PK string asset_key UK string file_path }
  PROJECTS { uuid id PK uuid site_profile_id FK string slug UK string status }
  CHAT_EVENTS { bigint id PK timestamptz created_at string outcome string language int message_length }
```

### 4.2 Module ERD - Profile & Contact
One-line: Owner identity, localized profile text, contact/social channels, and availability/stack/facts.

```mermaid
erDiagram
  SITE_PROFILES ||--o{ SITE_PROFILE_TRANSLATIONS : has
  SITE_PROFILES ||--o{ SOCIAL_LINKS : has
  SITE_PROFILES ||--o{ AVAILABILITY_CHIPS : has
  AVAILABILITY_CHIPS ||--o{ AVAILABILITY_CHIP_TRANSLATIONS : has
  SITE_PROFILES ||--o{ PROFILE_STATS : has
  PROFILE_STATS ||--o{ PROFILE_STAT_TRANSLATIONS : has
  SITE_PROFILES ||--o{ TECH_STACK_ITEMS : has
  SITE_PROFILES ||--o{ PROFILE_FACTS : has
  PROFILE_FACTS ||--o{ PROFILE_FACT_TRANSLATIONS : has
  SITE_PROFILES ||--o{ PROFILE_SPOKEN_LANGUAGES : speaks
  SPOKEN_LANGUAGES ||--o{ PROFILE_SPOKEN_LANGUAGES : is
  SPOKEN_LANGUAGES ||--o{ SPOKEN_LANGUAGE_TRANSLATIONS : has
  MEDIA_ASSETS ||--o{ SITE_PROFILES : avatar_cv
  LANGUAGES ||--o{ SITE_PROFILE_TRANSLATIONS : locale
  SITE_PROFILES { uuid id PK string full_name string email string phone string location }
  SOCIAL_LINKS { uuid id PK uuid site_profile_id FK string platform string url bool is_contact_card }
  PROFILE_STATS { uuid id PK uuid site_profile_id FK string key string value }
  PROFILE_FACTS { uuid id PK uuid site_profile_id FK string key string value_text }
```

### 4.3 Module ERD - Services, Skills, Experience
One-line: Service catalog, skill groups, and work/education entries shown on the page.

```mermaid
erDiagram
  SITE_PROFILES ||--o{ SERVICES : offers
  SERVICES ||--o{ SERVICE_TRANSLATIONS : has
  SERVICES ||--o{ SERVICE_BULLETS : has
  SERVICE_BULLETS ||--o{ SERVICE_BULLET_TRANSLATIONS : has
  SITE_PROFILES ||--o{ SKILL_GROUPS : has
  SKILL_GROUPS ||--o{ SKILL_GROUP_TRANSLATIONS : has
  SKILL_GROUPS ||--o{ SKILLS : contains
  SITE_PROFILES ||--o{ EXPERIENCE_ENTRIES : has
  EXPERIENCE_ENTRIES ||--o{ EXPERIENCE_ENTRY_TRANSLATIONS : has
  SERVICES { uuid id PK string slug UK string icon_key }
  SERVICE_BULLETS { uuid id PK uuid service_id FK int sort_order }
  SKILL_GROUPS { uuid id PK string slug string icon_key }
  SKILLS { uuid id PK uuid skill_group_id FK string name }
  EXPERIENCE_ENTRIES { uuid id PK string kind string org_name string date_label }
```

### 4.4 Module ERD - Projects & Case Studies
One-line: Project cards/modal data, category filters, links, highlights, and optional case studies.

```mermaid
erDiagram
  SITE_PROFILES ||--o{ PROJECTS : owns
  PROJECTS ||--o{ PROJECT_TRANSLATIONS : has
  PROJECTS ||--o{ PROJECT_CATEGORY_MAP : classified
  PROJECT_CATEGORIES ||--o{ PROJECT_CATEGORY_MAP : category
  PROJECT_CATEGORIES ||--o{ PROJECT_CATEGORY_TRANSLATIONS : has
  PROJECTS ||--o{ PROJECT_HIGHLIGHTS : has
  PROJECT_HIGHLIGHTS ||--o{ PROJECT_HIGHLIGHT_TRANSLATIONS : has
  PROJECTS ||--o{ PROJECT_LINKS : has
  PROJECTS ||--o{ PROJECT_STACK_ITEMS : has
  SITE_PROFILES ||--o{ CASE_STUDIES : owns
  CASE_STUDIES ||--o{ CASE_STUDY_TRANSLATIONS : has
  CASE_STUDIES ||--o{ CASE_STUDY_STACK_ITEMS : has
  PROJECTS { uuid id PK string slug UK string status bool featured }
  PROJECT_CATEGORY_MAP { uuid project_id PKFK uuid project_category_id PKFK int sort_order }
  PROJECT_LINKS { uuid id PK uuid project_id FK string type string url }
  CASE_STUDIES { uuid id PK string slug UK bool is_published }
```

### 4.5 Module ERD - Competitions, Timeline, Certificates, Notes
One-line: Proof/achievement content and supporting media.

```mermaid
erDiagram
  SITE_PROFILES ||--o{ COMPETITIONS : has
  COMPETITIONS ||--o{ COMPETITION_TRANSLATIONS : has
  COMPETITIONS ||--o{ COMPETITION_PHOTOS : has
  COMPETITION_PHOTOS ||--o{ COMPETITION_PHOTO_TRANSLATIONS : has
  COMPETITIONS ||--o{ COMPETITION_CERTIFICATES : has
  COMPETITION_CERTIFICATES ||--o{ COMPETITION_CERTIFICATE_TRANSLATIONS : has
  MEDIA_ASSETS ||--o{ COMPETITION_PHOTOS : file
  MEDIA_ASSETS ||--o{ COMPETITION_CERTIFICATES : file
  SITE_PROFILES ||--o{ TIMELINE_ENTRIES : has
  TIMELINE_ENTRIES ||--o{ TIMELINE_ENTRY_TRANSLATIONS : has
  CERTIFICATE_ISSUERS ||--o{ CERTIFICATES : issues
  SITE_PROFILES ||--o{ CERTIFICATES : owns
  CERTIFICATES ||--o{ CERTIFICATE_TRANSLATIONS : has
  MEDIA_ASSETS ||--o{ CERTIFICATES : file
  SITE_PROFILES ||--o{ TESTIMONIALS : has
  TESTIMONIALS ||--o{ TESTIMONIAL_TRANSLATIONS : has
  SITE_PROFILES ||--o{ NOTES : has
  NOTES ||--o{ NOTE_TRANSLATIONS : has
  COMPETITIONS { uuid id PK string slug UK string name string place }
  CERTIFICATES { uuid id PK string slug UK uuid issuer_id FK string verify_url }
  TIMELINE_ENTRIES { uuid id PK string date_label string icon_key }
  NOTES { uuid id PK string slug UK date published_at }
```

### 4.6 Module ERD - Chat & CMS/Auth (inferred/actual)
One-line: Actual anonymous chat analytics plus inferred conversation persistence and CMS RBAC.

```mermaid
erDiagram
  SITE_PROFILES ||--o{ CHAT_SESSIONS : owns
  CHAT_SESSIONS ||--o{ CHAT_MESSAGES : contains
  LANGUAGES ||--o{ CHAT_SESSIONS : locale
  ADMIN_USERS ||--o{ ADMIN_USER_ROLES : has
  ROLES ||--o{ ADMIN_USER_ROLES : assigned
  ROLES ||--o{ ROLE_PERMISSIONS : has
  PERMISSIONS ||--o{ ROLE_PERMISSIONS : granted
  ADMIN_USERS ||--o{ AUDIT_LOGS : writes
  CHAT_EVENTS { bigint id PK timestamptz created_at string outcome string language int message_length }
  CHAT_SESSIONS { uuid id PK uuid site_profile_id FK string visitor_locale string ip_hash }
  CHAT_MESSAGES { uuid id PK uuid chat_session_id FK string role text content }
  ADMIN_USERS { uuid id PK string email UK bool is_active }
```

### 4.7 State/lifecycle - Project status (UI)
One-line: Project status is the only explicit status lifecycle shown in the UI (`status-badge`).

```mermaid
stateDiagram-v2
  [*] --> inProgress: project created
  inProgress --> live: deployed/public
  inProgress --> demo: demo available
  inProgress --> private: restricted
  demo --> live: published
  private --> live: made public
  live --> private: access restricted
  live --> inProgress: major rework
  demo --> inProgress: rework
  private --> inProgress: rework
```

### 4.8 State/lifecycle - Chat request outcome (actual worker flow)
One-line: Not a DB status column on a content entity; this shows recorded request outcomes in the worker flow.

```mermaid
stateDiagram-v2
  [*] --> received
  received --> rejected: invalid method/origin/body
  received --> rate_limited: >10/min/IP
  received --> cv_shortcut: CV intent
  received --> contact_shortcut: contact intent
  received --> ai_answered: AI success
  received --> ai_error: AI failure
  ai_error --> fallback_reply
  cv_shortcut --> [*]
  contact_shortcut --> [*]
  ai_answered --> [*]
  fallback_reply --> [*]
  rate_limited --> [*]
  rejected --> [*]
```

### 4.9 Data flow diagram (main frontend actions)
One-line: How main user actions read/write backend tables (or external services in current implementation).

```mermaid
flowchart LR
  V[Visitor] --> UI[Portfolio SPA]
  UI -->|load page| R1[(site_profiles + translations + sections)]
  UI -->|filter projects| R2[(projects + categories + translations)]
  UI -->|open project modal| R3[(project_links/highlights/stack)]
  UI -->|open certificates| R4[(certificates + issuers + media_assets)]
  UI -->|view competitions| R5[(competitions + photos + certificates + media_assets)]
  UI -->|download CV| R6[(media_assets/profile CV URLs)]
  UI -->|copy email / mailto / social click| R7[(social_links/site_profile)]
  UI -->|chat question| W[Worker /api]
  W -->|validate+prompt| AI[Workers AI]
  W -->|insert anonymous event| D1[(chat_events)]
  W -->|optional persist| C1[(chat_sessions/chat_messages)]
  UI -->|GitHub section| GH[GitHub API]
  GH -->|optional cache| GHC[(github_activity_snapshots)]
  ADM[Admin CMS inferred] -->|CRUD content| R1
  ADM -->|CRUD content| R2
  ADM -->|CRUD content| R4
  ADM -->|CRUD content| R5
```

### 4.10 Dependency / creation order
One-line: Parent/reference tables first, then content tables, then junction/translation/child tables.

```mermaid
flowchart TD
  A[languages\nmedia_assets\ncertificate_issuers\nproject_categories\nspoken_languages\nroles\npermissions\nadmin_users] --> B[site_profiles]
  B --> C[site_profile_translations\nsocial_links\navailability_chips\nprofile_stats\ntech_stack_items\nprofile_facts\nservices\nskill_groups\nprojects\ncase_studies\ncompetitions\ntimeline_entries\ncertificates\ngithub_repo_showcases\ntestimonials\nnotes\nexperience_entries\nchat_sessions]
  C --> D[availability_chip_translations\nprofile_stat_translations\nprofile_fact_translations\nservice_translations\nservice_bullets\nskill_group_translations\nskills\nproject_translations\nproject_links\nproject_highlights\nproject_stack_items\nproject_category_map\ncase_study_translations\ncase_study_stack_items\ncompetition_translations\ncompetition_photos\ncompetition_certificates\ntimeline_entry_translations\ncertificate_translations\ntestimonial_translations\nnote_translations\nexperience_entry_translations\nchat_messages]
  D --> E[service_bullet_translations\nproject_highlight_translations\ncompetition_photo_translations\ncompetition_certificate_translations]
  A --> F[admin_user_roles\nrole_permissions]
  B --> G[profile_spoken_languages]
  A --> G
  F --> H[audit_logs]
  X[chat_events standalone]
```

### 4.11 Role/permission diagram
One-line: Inferred CMS RBAC model (no frontend admin UI).

```mermaid
flowchart LR
  U[admin_users] --- UR[admin_user_roles] --- R[roles] --- RP[role_permissions] --- P[permissions]
  U --> AL[audit_logs]
  R -->|example| R1[admin]
  R -->|example| R2[editor]
  P -->|example| P1[content.read]
  P -->|example| P2[content.publish]
  P -->|example| P3[media.manage]
```

## Business Rules
- Locale is limited to `en`, `fr`, `ar`; Arabic renders RTL (`dir=rtl`), others LTR.
- Language/theme preferences are persisted client-side (`localStorage`); default language uses saved value then browser (`fr/ar/en` fallback), default theme dark.
- One primary portfolio owner is displayed; all content belongs to that profile.
- Project status values are exactly `live`, `inProgress`, `private`, `demo` and drive badge label/color.
- Project filter categories are `all`, `backend`, `web`, `mobile`, `desktop`, `early`; a project may belong to multiple categories.
- Projects are shown 3 at a time with show more/less; changing filter resets expansion.
- Project links render only when present/valid URL (`github/live/video`); modal closes on X, backdrop click, Escape.
- Competition images open in lightbox; lightbox closes on X, backdrop click, Escape; body scroll is locked while modal/lightbox open.
- Competition certificate images must not be cropped (`object-fit: contain` in UI rule); photos are display images.
- Certificates are grouped by issuer and sorted by configured issuer order; unknown issuers go after known ones.
- Certificate card shows thumbnail if available, else placeholder; file is PDF downloadable/openable; optional verify URL opens externally.
- CV download is locale-specific: FR uses French CV, EN/AR uses English CV (current code behavior).
- Contact email CTA uses Gmail compose URL; copy button copies raw email and shows “Copied!” for 2s; fallback to mailto on clipboard failure.
- Phone contact card is hidden when phone is placeholder/optional.
- GitHub section shows live API data when available; on error/rate limit shows fallback/static repos and retry.
- Chat widget: question max 300 chars, min 3s between sends, history limited to last 5 non-greeting/non-error messages, 15s timeout.
- Worker accepts only POST from allowed origin; rejects invalid/long payloads; rate limit 10 requests/min/IP (in-memory).
- Worker returns CV shortcut for CV intent; contact shortcut for contact/booking intent with WhatsApp/Telegram/email links; AI answers must be profile-grounded.
- Case studies, testimonials, and notes sections render nothing when arrays are empty.
- No cart/order/payment/booking submission workflow exists in frontend; contact is external link-based.

## Cross-Cutting Concerns
- **Authentication/authorization:** No end-user auth. Inferred admin RBAC for CMS (`admin_users/roles/permissions`).
- **i18n/l10n:** Translation tables per entity + `languages` lookup; supports EN/FR/AR and RTL direction.
- **Media/files:** `media_assets` stores path/mime/size/dimensions/alt; binaries served from `public/` or object storage/CDN.
- **Audit fields:** All content tables should carry `created_at`, `updated_at`; CMS-managed tables also `created_by`, `updated_by`, optional `deleted_at`.
- **Soft delete:** Recommended for content tables (`is_published` + `deleted_at`); hard delete acceptable only for pure junction rows.
- **Settings/config:** site/domain/chat endpoint/GitHub username/feature flags can live in `site_profiles` or a `site_settings` table (inferred if expanded).
- **Notifications/logs:** `chat_events` actual anonymous telemetry; `audit_logs` inferred.
- **Privacy/security:** Do not store raw chat messages/IPs in analytics table; store hashes only if session persistence is added. Never expose secrets.
- **External integrations:** GitHub REST API, Cloudflare Worker AI, Telegram alert on AI error, D1 optional analytics.

## Tables

### 1. `languages`
| name | data type | nullable | default | PK/FK/UNIQUE | description |
|---|---|---|---|---|---|
| code | varchar(5) | no |  | PK | `en`, `fr`, `ar` |
| name | varchar(50) | no |  |  | English name |
| native_name | varchar(50) | yes |  |  | Native name |
| direction | varchar(3) | no | 'ltr' | CHECK | `ltr` or `rtl` |
| is_default | boolean | no | false |  | Default UI locale |
| is_active | boolean | no | true |  | Available in switcher |

- FKs: none.
- Indexes: partial unique `(is_default)` where `is_default=true`.
- Source screens: header/footer language switcher, `<html lang/dir>` behavior (`App.tsx`, `src/lib/i18n.ts`).

### 2. `media_assets`
| name | data type | nullable | default | PK/FK/UNIQUE | description |
|---|---|---|---|---|---|
| id | uuid | no | gen_random_uuid() | PK | Asset id |
| asset_key | varchar(120) | no |  | UNIQUE | Stable key |
| kind | varchar(20) | no |  | CHECK | image/pdf/icon/document |
| file_path | text | no |  |  | Public/CDN path |
| mime_type | varchar(100) | yes |  |  | MIME type |
| width_px | int | yes |  |  | Image width |
| height_px | int | yes |  |  | Image height |
| size_bytes | bigint | yes |  |  | File size |
| alt_text_default | text | yes |  |  | Fallback alt |
| created_at | timestamptz | no | now() |  |  |
| updated_at | timestamptz | no | now() |  |  |

- FKs: none.
- Indexes: unique(`asset_key`), index(`kind`).
- Source screens: hero photo, CV downloads, certificate PDFs/thumbs, competition images, favicon/OG (`public/*`, `index.html`).

### 3. `site_profiles`
| name | data type | nullable | default | PK/FK/UNIQUE | description |
|---|---|---|---|---|---|
| id | uuid | no | gen_random_uuid() | PK |  |
| slug | varchar(80) | no |  | UNIQUE | Profile slug |
| full_name | varchar(150) | no |  |  | Display name |
| headline | varchar(200) | no |  |  | Role/title line |
| email | varchar(254) | no |  | UNIQUE | Contact/copy email |
| phone | varchar(30) | yes |  |  | Optional phone |
| location | varchar(120) | no |  |  | About fact |
| focus_text | varchar(255) | no |  |  | About fact |
| avatar_media_id | uuid | yes |  | FK | Profile image |
| cv_en_media_id | uuid | yes |  | FK | English CV |
| cv_fr_media_id | uuid | yes |  | FK | French CV |
| github_username | varchar(100) | yes |  |  | GitHub section/fetch |
| is_available | boolean | no | true |  | Open-to-work indicator |
| created_at | timestamptz | no | now() |  |  |
| updated_at | timestamptz | no | now() |  |  |

- FKs: `avatar_media_id` -> `media_assets(id)` ON DELETE SET NULL; `cv_en_media_id` -> `media_assets(id)` ON DELETE SET NULL; `cv_fr_media_id` -> `media_assets(id)` ON DELETE SET NULL.
- Indexes: unique(`slug`), unique(`email`).
- Source screens: hero, about, contact, footer, command palette CV action (`src/data/profile.ts`).

### 4. `site_profile_translations`
| name | data type | nullable | default | PK/FK/UNIQUE | description |
|---|---|---|---|---|---|
| id | uuid | no | gen_random_uuid() | PK |  |
| site_profile_id | uuid | no |  | FK | Profile |
| language_code | varchar(5) | no |  | FK | Locale |
| hero_eyebrow | varchar(120) | yes |  |  | Hero eyebrow |
| hero_title | text | yes |  |  | Hero title |
| hero_pitch | text | yes |  |  | Hero pitch |
| about_lead | text | yes |  |  | About lead |
| about_body | text | yes |  |  | About body |
| seo_title | varchar(200) | yes |  |  | Meta title |
| seo_description | text | yes |  |  | Meta description |
| created_at | timestamptz | no | now() |  |  |
| updated_at | timestamptz | no | now() |  |  |

- FKs: `site_profile_id` -> `site_profiles(id)` ON DELETE CASCADE; `language_code` -> `languages(code)` ON DELETE RESTRICT.
- Indexes: unique(`site_profile_id`,`language_code`).
- Source screens: hero/about/footer/SEO copy (`src/i18n/*.json`, `index.html`).

### 5. `social_links`
| name | data type | nullable | default | PK/FK/UNIQUE | description |
|---|---|---|---|---|---|
| id | uuid | no | gen_random_uuid() | PK |  |
| site_profile_id | uuid | no |  | FK | Owner |
| platform | varchar(30) | no |  |  | github/linkedin/youtube/telegram/instagram/email/whatsapp/mostaql/workana |
| label_key | varchar(60) | no |  |  | i18n label key |
| display_value | varchar(255) | yes |  |  | Card display value |
| url | text | no |  |  | Destination URL |
| icon_key | varchar(40) | yes |  |  | Icon name |
| is_contact_card | boolean | no | false |  | Show in contact grid |
| is_footer | boolean | no | false |  | Show in footer/social area |
| sort_order | int | no | 0 |  | Display order |
| is_active | boolean | no | true |  |  |

- FKs: `site_profile_id` -> `site_profiles(id)` ON DELETE CASCADE.
- Indexes: unique(`site_profile_id`,`platform`), index(`site_profile_id`,`sort_order`).
- Source screens: hero social icons, contact cards, footer links.

### 6. `spoken_languages`
| name | data type | nullable | default | PK/FK/UNIQUE | description |
|---|---|---|---|---|---|
| id | uuid | no | gen_random_uuid() | PK |  |
| code | varchar(30) | no |  | UNIQUE | ar/fr/en/darija/rifia |
| sort_order | int | no | 0 |  |  |
| is_active | boolean | no | true |  |  |

- FKs: none.
- Indexes: unique(`code`).
- Source screens: About facts "Languages" chips.

### 7. `spoken_language_translations`
| name | data type | nullable | default | PK/FK/UNIQUE | description |
|---|---|---|---|---|---|
| spoken_language_id | uuid | no |  | PK/FK |  |
| language_code | varchar(5) | no |  | PK/FK |  |
| label | varchar(80) | no |  |  | Localized label |

- FKs: `spoken_language_id` -> `spoken_languages(id)` ON DELETE CASCADE; `language_code` -> `languages(code)` ON DELETE RESTRICT.
- Indexes: composite PK (`spoken_language_id`,`language_code`).
- Source screens: About language chips (`i18n.about.languageNames`).

### 8. `profile_spoken_languages`
| name | data type | nullable | default | PK/FK/UNIQUE | description |
|---|---|---|---|---|---|
| site_profile_id | uuid | no |  | PK/FK |  |
| spoken_language_id | uuid | no |  | PK/FK |  |
| sort_order | int | no | 0 |  | Display order |

- FKs: `site_profile_id` -> `site_profiles(id)` ON DELETE CASCADE; `spoken_language_id` -> `spoken_languages(id)` ON DELETE RESTRICT.
- Indexes: composite PK (`site_profile_id`,`spoken_language_id`), index(`site_profile_id`,`sort_order`).
- Source screens: About facts language list.

### 9. `availability_chips`
| name | data type | nullable | default | PK/FK/UNIQUE | description |
|---|---|---|---|---|---|
| id | uuid | no | gen_random_uuid() | PK |  |
| site_profile_id | uuid | no |  | FK |  |
| code | varchar(50) | no |  |  | pfe/freelance/cdi_cdd/collab |
| sort_order | int | no | 0 |  |  |
| is_active | boolean | no | true |  |  |

- FKs: `site_profile_id` -> `site_profiles(id)` ON DELETE CASCADE.
- Indexes: unique(`site_profile_id`,`code`).
- Source screens: hero availability, about status, contact availability.

### 10. `availability_chip_translations`
| name | data type | nullable | default | PK/FK/UNIQUE | description |
|---|---|---|---|---|---|
| availability_chip_id | uuid | no |  | PK/FK |  |
| language_code | varchar(5) | no |  | PK/FK |  |
| label | varchar(100) | no |  |  | Chip text |

- FKs: `availability_chip_id` -> `availability_chips(id)` ON DELETE CASCADE; `language_code` -> `languages(code)` ON DELETE RESTRICT.
- Indexes: composite PK.
- Source screens: availability chips (`i18n.availability.chips`).

### 11. `profile_stats`
| name | data type | nullable | default | PK/FK/UNIQUE | description |
|---|---|---|---|---|---|
| id | uuid | no | gen_random_uuid() | PK |  |
| site_profile_id | uuid | no |  | FK |  |
| key | varchar(30) | no |  |  | pfe/erp/team/menu |
| value | varchar(20) | no |  |  | Display value |
| sort_order | int | no | 0 |  |  |

- FKs: `site_profile_id` -> `site_profiles(id)` ON DELETE CASCADE.
- Indexes: unique(`site_profile_id`,`key`), index(`site_profile_id`,`sort_order`).
- Source screens: stats row below hero.

### 12. `profile_stat_translations`
| name | data type | nullable | default | PK/FK/UNIQUE | description |
|---|---|---|---|---|---|
| profile_stat_id | uuid | no |  | PK/FK |  |
| language_code | varchar(5) | no |  | PK/FK |  |
| caption | varchar(120) | no |  |  | Stat caption |

- FKs: `profile_stat_id` -> `profile_stats(id)` ON DELETE CASCADE; `language_code` -> `languages(code)` ON DELETE RESTRICT.
- Indexes: composite PK.
- Source screens: stats captions (`i18n.stats`).

### 13. `tech_stack_items`
| name | data type | nullable | default | PK/FK/UNIQUE | description |
|---|---|---|---|---|---|
| id | uuid | no | gen_random_uuid() | PK |  |
| site_profile_id | uuid | no |  | FK |  |
| name | varchar(80) | no |  |  | Tech label |
| sort_order | int | no | 0 |  |  |
| is_active | boolean | no | true |  |  |

- FKs: `site_profile_id` -> `site_profiles(id)` ON DELETE CASCADE.
- Indexes: unique(`site_profile_id`,`name`).
- Source screens: hero stack ticker.

### 14. `profile_facts`
| name | data type | nullable | default | PK/FK/UNIQUE | description |
|---|---|---|---|---|---|
| id | uuid | no | gen_random_uuid() | PK |  |
| site_profile_id | uuid | no |  | FK |  |
| key | varchar(40) | no |  |  | location/languages/focus/status |
| value_text | varchar(255) | yes |  |  | Raw value when simple |
| value_type | varchar(20) | no | 'text' | CHECK | text/languages/status |
| sort_order | int | no | 0 |  |  |

- FKs: `site_profile_id` -> `site_profiles(id)` ON DELETE CASCADE.
- Indexes: unique(`site_profile_id`,`key`).
- Source screens: About facts card.

### 15. `profile_fact_translations`
| name | data type | nullable | default | PK/FK/UNIQUE | description |
|---|---|---|---|---|---|
| profile_fact_id | uuid | no |  | PK/FK |  |
| language_code | varchar(5) | no |  | PK/FK |  |
| label | varchar(120) | no |  |  | Fact label |
| value_text | text | yes |  |  | Localized value |

- FKs: `profile_fact_id` -> `profile_facts(id)` ON DELETE CASCADE; `language_code` -> `languages(code)` ON DELETE RESTRICT.
- Indexes: composite PK.
- Source screens: About facts labels/values.

### 16. `services`
| name | data type | nullable | default | PK/FK/UNIQUE | description |
|---|---|---|---|---|---|
| id | uuid | no | gen_random_uuid() | PK |  |
| site_profile_id | uuid | no |  | FK |  |
| slug | varchar(60) | no |  | UNIQUE | websites/mobile/architecture/desktop/api |
| icon_key | varchar(40) | no |  |  | UI icon |
| sort_order | int | no | 0 |  |  |
| is_active | boolean | no | true |  |  |

- FKs: `site_profile_id` -> `site_profiles(id)` ON DELETE CASCADE.
- Indexes: unique(`slug`), index(`site_profile_id`,`sort_order`).
- Source screens: Services section cards.

### 17. `service_translations`
| name | data type | nullable | default | PK/FK/UNIQUE | description |
|---|---|---|---|---|---|
| service_id | uuid | no |  | PK/FK |  |
| language_code | varchar(5) | no |  | PK/FK |  |
| title | varchar(150) | no |  |  |  |
| description | text | no |  |  |  |

- FKs: `service_id` -> `services(id)` ON DELETE CASCADE; `language_code` -> `languages(code)` ON DELETE RESTRICT.
- Indexes: composite PK.
- Source screens: service card title/description.

### 18. `service_bullets`
| name | data type | nullable | default | PK/FK/UNIQUE | description |
|---|---|---|---|---|---|
| id | uuid | no | gen_random_uuid() | PK |  |
| service_id | uuid | no |  | FK |  |
| sort_order | int | no | 0 |  |  |

- FKs: `service_id` -> `services(id)` ON DELETE CASCADE.
- Indexes: index(`service_id`,`sort_order`).
- Source screens: service bullet list.

### 19. `service_bullet_translations`
| name | data type | nullable | default | PK/FK/UNIQUE | description |
|---|---|---|---|---|---|
| service_bullet_id | uuid | no |  | PK/FK |  |
| language_code | varchar(5) | no |  | PK/FK |  |
| text | text | no |  |  |  |

- FKs: `service_bullet_id` -> `service_bullets(id)` ON DELETE CASCADE; `language_code` -> `languages(code)` ON DELETE RESTRICT.
- Indexes: composite PK.
- Source screens: localized service bullets.

### 20. `skill_groups`
| name | data type | nullable | default | PK/FK/UNIQUE | description |
|---|---|---|---|---|---|
| id | uuid | no | gen_random_uuid() | PK |  |
| site_profile_id | uuid | no |  | FK |  |
| slug | varchar(60) | no |  |  | group key |
| icon_key | varchar(40) | no |  |  |  |
| sort_order | int | no | 0 |  |  |
| is_active | boolean | no | true |  |  |

- FKs: `site_profile_id` -> `site_profiles(id)` ON DELETE CASCADE.
- Indexes: unique(`site_profile_id`,`slug`), index(`site_profile_id`,`sort_order`).
- Source screens: Skills section groups.

### 21. `skill_group_translations`
| name | data type | nullable | default | PK/FK/UNIQUE | description |
|---|---|---|---|---|---|
| skill_group_id | uuid | no |  | PK/FK |  |
| language_code | varchar(5) | no |  | PK/FK |  |
| title | varchar(120) | no |  |  | Group title |

- FKs: `skill_group_id` -> `skill_groups(id)` ON DELETE CASCADE; `language_code` -> `languages(code)` ON DELETE RESTRICT.
- Indexes: composite PK.
- Source screens: skill group title (`i18n.skills.groupTitles`).

### 22. `skills`
| name | data type | nullable | default | PK/FK/UNIQUE | description |
|---|---|---|---|---|---|
| id | uuid | no | gen_random_uuid() | PK |  |
| skill_group_id | uuid | no |  | FK |  |
| name | varchar(120) | no |  |  | Skill name |
| sort_order | int | no | 0 |  |  |
| is_active | boolean | no | true |  |  |

- FKs: `skill_group_id` -> `skill_groups(id)` ON DELETE CASCADE.
- Indexes: unique(`skill_group_id`,`name`), index(`skill_group_id`,`sort_order`).
- Source screens: skill chips.

### 23. `project_categories`
| name | data type | nullable | default | PK/FK/UNIQUE | description |
|---|---|---|---|---|---|
| id | uuid | no | gen_random_uuid() | PK |  |
| code | varchar(30) | no |  | UNIQUE | backend/web/mobile/desktop/early |
| sort_order | int | no | 0 |  |  |
| is_active | boolean | no | true |  |  |

- FKs: none.
- Indexes: unique(`code`), index(`sort_order`).
- Source screens: Projects filter tabs.

### 24. `project_category_translations`
| name | data type | nullable | default | PK/FK/UNIQUE | description |
|---|---|---|---|---|---|
| project_category_id | uuid | no |  | PK/FK |  |
| language_code | varchar(5) | no |  | PK/FK |  |
| label | varchar(80) | no |  |  | Filter label |

- FKs: `project_category_id` -> `project_categories(id)` ON DELETE CASCADE; `language_code` -> `languages(code)` ON DELETE RESTRICT.
- Indexes: composite PK.
- Source screens: Projects filter labels (`i18n.projects`).

### 25. `projects`
| name | data type | nullable | default | PK/FK/UNIQUE | description |
|---|---|---|---|---|---|
| id | uuid | no | gen_random_uuid() | PK |  |
| site_profile_id | uuid | no |  | FK | Owner |
| slug | varchar(80) | no |  | UNIQUE | Stable id |
| title | varchar(150) | no |  |  | Project name |
| role_label | varchar(150) | yes |  |  | Modal role |
| status | varchar(20) | no |  | CHECK | live/inProgress/private/demo |
| featured | boolean | no | false |  | Featured flag |
| sort_order | int | no | 0 |  | Display order |
| is_published | boolean | no | true |  | Visibility |
| created_at | timestamptz | no | now() |  |  |
| updated_at | timestamptz | no | now() |  |  |

- FKs: `site_profile_id` -> `site_profiles(id)` ON DELETE CASCADE.
- Indexes: unique(`slug`), index(`status`), index(`is_published`,`sort_order`).
- Source screens: Projects grid/modal (`src/data/projects.ts`).

### 26. `project_translations`
| name | data type | nullable | default | PK/FK/UNIQUE | description |
|---|---|---|---|---|---|
| project_id | uuid | no |  | PK/FK |  |
| language_code | varchar(5) | no |  | PK/FK |  |
| summary | text | no |  |  | Card summary |
| description | text | no |  |  | Modal description |

- FKs: `project_id` -> `projects(id)` ON DELETE CASCADE; `language_code` -> `languages(code)` ON DELETE RESTRICT.
- Indexes: composite PK.
- Source screens: project card and modal text.

### 27. `project_category_map`
| name | data type | nullable | default | PK/FK/UNIQUE | description |
|---|---|---|---|---|---|
| project_id | uuid | no |  | PK/FK |  |
| project_category_id | uuid | no |  | PK/FK |  |
| sort_order | int | no | 0 |  | Category order |

- FKs: `project_id` -> `projects(id)` ON DELETE CASCADE; `project_category_id` -> `project_categories(id)` ON DELETE RESTRICT.
- Indexes: composite PK (`project_id`,`project_category_id`), index(`project_category_id`).
- Source screens: project category badges/filter matching.

### 28. `project_highlights`
| name | data type | nullable | default | PK/FK/UNIQUE | description |
|---|---|---|---|---|---|
| id | uuid | no | gen_random_uuid() | PK |  |
| project_id | uuid | no |  | FK |  |
| sort_order | int | no | 0 |  |  |

- FKs: `project_id` -> `projects(id)` ON DELETE CASCADE.
- Indexes: index(`project_id`,`sort_order`).
- Source screens: project modal highlights list.

### 29. `project_highlight_translations`
| name | data type | nullable | default | PK/FK/UNIQUE | description |
|---|---|---|---|---|---|
| project_highlight_id | uuid | no |  | PK/FK |  |
| language_code | varchar(5) | no |  | PK/FK |  |
| text | text | no |  |  |  |

- FKs: `project_highlight_id` -> `project_highlights(id)` ON DELETE CASCADE; `language_code` -> `languages(code)` ON DELETE RESTRICT.
- Indexes: composite PK.
- Source screens: project modal highlights.

### 30. `project_links`
| name | data type | nullable | default | PK/FK/UNIQUE | description |
|---|---|---|---|---|---|
| id | uuid | no | gen_random_uuid() | PK |  |
| project_id | uuid | no |  | FK |  |
| type | varchar(20) | no |  | CHECK | github/live/video |
| url | text | no |  |  | Link URL |
| sort_order | int | no | 0 |  |  |
| is_active | boolean | no | true |  |  |

- FKs: `project_id` -> `projects(id)` ON DELETE CASCADE.
- Indexes: unique(`project_id`,`type`).
- Source screens: project card icons and modal buttons.

### 31. `project_stack_items`
| name | data type | nullable | default | PK/FK/UNIQUE | description |
|---|---|---|---|---|---|
| id | uuid | no | gen_random_uuid() | PK |  |
| project_id | uuid | no |  | FK |  |
| name | varchar(80) | no |  |  | Tech label |
| sort_order | int | no | 0 |  |  |

- FKs: `project_id` -> `projects(id)` ON DELETE CASCADE.
- Indexes: unique(`project_id`,`name`), index(`project_id`,`sort_order`).
- Source screens: project stack chips.

### 32. `case_studies`
| name | data type | nullable | default | PK/FK/UNIQUE | description |
|---|---|---|---|---|---|
| id | uuid | no | gen_random_uuid() | PK |  |
| site_profile_id | uuid | no |  | FK |  |
| slug | varchar(80) | no |  | UNIQUE |  |
| title | varchar(150) | no |  |  |  |
| sort_order | int | no | 0 |  |  |
| is_published | boolean | no | false |  | Hidden when empty |

- FKs: `site_profile_id` -> `site_profiles(id)` ON DELETE CASCADE.
- Indexes: unique(`slug`), index(`site_profile_id`,`is_published`,`sort_order`).
- Source screens: Case Studies section (currently empty).

### 33. `case_study_translations`
| name | data type | nullable | default | PK/FK/UNIQUE | description |
|---|---|---|---|---|---|
| case_study_id | uuid | no |  | PK/FK |  |
| language_code | varchar(5) | no |  | PK/FK |  |
| summary | text | no |  |  |  |
| problem | text | no |  |  |  |
| solution | text | no |  |  |  |
| outcome | text | no |  |  |  |

- FKs: `case_study_id` -> `case_studies(id)` ON DELETE CASCADE; `language_code` -> `languages(code)` ON DELETE RESTRICT.
- Indexes: composite PK.
- Source screens: case study cards.

### 34. `case_study_stack_items`
| name | data type | nullable | default | PK/FK/UNIQUE | description |
|---|---|---|---|---|---|
| case_study_id | uuid | no |  | PK/FK |  |
| name | varchar(80) | no |  | PK | Stack label |
| sort_order | int | no | 0 |  |  |

- FKs: `case_study_id` -> `case_studies(id)` ON DELETE CASCADE.
- Indexes: composite PK (`case_study_id`,`name`).
- Source screens: case study stack chips.

### 35. `competitions`
| name | data type | nullable | default | PK/FK/UNIQUE | description |
|---|---|---|---|---|---|
| id | uuid | no | gen_random_uuid() | PK |  |
| site_profile_id | uuid | no |  | FK |  |
| slug | varchar(80) | no |  | UNIQUE |  |
| name | varchar(150) | no |  |  | Event name |
| place | varchar(200) | yes |  |  | Venue |
| event_date | date | yes |  |  | Actual date if known |
| sort_order | int | no | 0 |  |  |
| is_published | boolean | no | true |  |  |

- FKs: `site_profile_id` -> `site_profiles(id)` ON DELETE CASCADE.
- Indexes: unique(`slug`), index(`site_profile_id`,`is_published`,`sort_order`).
- Source screens: Competitions section (`src/data/competitions.ts`).

### 36. `competition_translations`
| name | data type | nullable | default | PK/FK/UNIQUE | description |
|---|---|---|---|---|---|
| competition_id | uuid | no |  | PK/FK |  |
| language_code | varchar(5) | no |  | PK/FK |  |
| badge | varchar(80) | no |  |  | e.g. 3rd Place |
| date_label | varchar(80) | no |  |  | Localized display date |
| description | text | no |  |  |  |

- FKs: `competition_id` -> `competitions(id)` ON DELETE CASCADE; `language_code` -> `languages(code)` ON DELETE RESTRICT.
- Indexes: composite PK.
- Source screens: competition badge/date/description.

### 37. `competition_photos`
| name | data type | nullable | default | PK/FK/UNIQUE | description |
|---|---|---|---|---|---|
| id | uuid | no | gen_random_uuid() | PK |  |
| competition_id | uuid | no |  | FK |  |
| media_asset_id | uuid | yes |  | FK |  |
| image_path | text | no |  |  | Path/URL |
| sort_order | int | no | 0 |  |  |

- FKs: `competition_id` -> `competitions(id)` ON DELETE CASCADE; `media_asset_id` -> `media_assets(id)` ON DELETE SET NULL.
- Indexes: index(`competition_id`,`sort_order`).
- Source screens: competition photos grid/lightbox.

### 38. `competition_photo_translations`
| name | data type | nullable | default | PK/FK/UNIQUE | description |
|---|---|---|---|---|---|
| competition_photo_id | uuid | no |  | PK/FK |  |
| language_code | varchar(5) | no |  | PK/FK |  |
| alt_text | text | no |  |  |  |

- FKs: `competition_photo_id` -> `competition_photos(id)` ON DELETE CASCADE; `language_code` -> `languages(code)` ON DELETE RESTRICT.
- Indexes: composite PK.
- Source screens: competition photo alt/lightbox labels.

### 39. `competition_certificates`
| name | data type | nullable | default | PK/FK/UNIQUE | description |
|---|---|---|---|---|---|
| id | uuid | no | gen_random_uuid() | PK |  |
| competition_id | uuid | no |  | FK |  |
| media_asset_id | uuid | yes |  | FK |  |
| image_path | text | no |  |  | Path/URL |
| sort_order | int | no | 0 |  |  |

- FKs: `competition_id` -> `competitions(id)` ON DELETE CASCADE; `media_asset_id` -> `media_assets(id)` ON DELETE SET NULL.
- Indexes: index(`competition_id`,`sort_order`).
- Source screens: competition certificate images.

### 40. `competition_certificate_translations`
| name | data type | nullable | default | PK/FK/UNIQUE | description |
|---|---|---|---|---|---|
| competition_certificate_id | uuid | no |  | PK/FK |  |
| language_code | varchar(5) | no |  | PK/FK |  |
| caption | varchar(150) | no |  |  |  |
| alt_text | text | no |  |  |  |

- FKs: `competition_certificate_id` -> `competition_certificates(id)` ON DELETE CASCADE; `language_code` -> `languages(code)` ON DELETE RESTRICT.
- Indexes: composite PK.
- Source screens: competition certificate captions/alt.

### 41. `timeline_entries`
| name | data type | nullable | default | PK/FK/UNIQUE | description |
|---|---|---|---|---|---|
| id | uuid | no | gen_random_uuid() | PK |  |
| site_profile_id | uuid | no |  | FK |  |
| entry_key | varchar(80) | no |  | UNIQUE | Stable key |
| date_label | varchar(60) | no |  |  | Display date |
| icon_key | varchar(40) | no |  |  | Icon |
| sort_order | int | no | 0 |  |  |
| is_published | boolean | no | true |  |  |

- FKs: `site_profile_id` -> `site_profiles(id)` ON DELETE CASCADE.
- Indexes: unique(`entry_key`), index(`site_profile_id`,`sort_order`).
- Source screens: Learning journey timeline.

### 42. `timeline_entry_translations`
| name | data type | nullable | default | PK/FK/UNIQUE | description |
|---|---|---|---|---|---|
| timeline_entry_id | uuid | no |  | PK/FK |  |
| language_code | varchar(5) | no |  | PK/FK |  |
| title | varchar(200) | no |  |  |  |
| body | text | no |  |  |  |

- FKs: `timeline_entry_id` -> `timeline_entries(id)` ON DELETE CASCADE; `language_code` -> `languages(code)` ON DELETE RESTRICT.
- Indexes: composite PK.
- Source screens: timeline card title/body.

### 43. `certificate_issuers`
| name | data type | nullable | default | PK/FK/UNIQUE | description |
|---|---|---|---|---|---|
| id | uuid | no | gen_random_uuid() | PK |  |
| name | varchar(120) | no |  | UNIQUE | Flutter/Oracle/HackerRank... |
| sort_order | int | no | 0 |  | UI order |
| is_active | boolean | no | true |  |  |

- FKs: none.
- Indexes: unique(`name`), index(`sort_order`).
- Source screens: certificate issuer groups and order.

### 44. `certificates`
| name | data type | nullable | default | PK/FK/UNIQUE | description |
|---|---|---|---|---|---|
| id | uuid | no | gen_random_uuid() | PK |  |
| site_profile_id | uuid | no |  | FK |  |
| issuer_id | uuid | no |  | FK |  |
| slug | varchar(120) | no |  | UNIQUE |  |
| file_media_id | uuid | yes |  | FK | PDF |
| thumbnail_media_id | uuid | yes |  | FK | Thumbnail |
| file_path | text | no |  |  | Public path |
| thumbnail_path | text | yes |  |  | Public path |
| verify_url | text | yes |  |  | Optional verification |
| issued_date | date | yes |  |  | Optional |
| sort_order | int | no | 0 |  |  |
| is_published | boolean | no | true |  |  |

- FKs: `site_profile_id` -> `site_profiles(id)` ON DELETE CASCADE; `issuer_id` -> `certificate_issuers(id)` ON DELETE RESTRICT; `file_media_id` -> `media_assets(id)` ON DELETE SET NULL; `thumbnail_media_id` -> `media_assets(id)` ON DELETE SET NULL.
- Indexes: unique(`slug`), index(`issuer_id`,`sort_order`), index(`is_published`).
- Source screens: Certificates section cards/buttons.

### 45. `certificate_translations`
| name | data type | nullable | default | PK/FK/UNIQUE | description |
|---|---|---|---|---|---|
| certificate_id | uuid | no |  | PK/FK |  |
| language_code | varchar(5) | no |  | PK/FK |  |
| title | varchar(200) | no |  |  |  |

- FKs: `certificate_id` -> `certificates(id)` ON DELETE CASCADE; `language_code` -> `languages(code)` ON DELETE RESTRICT.
- Indexes: composite PK.
- Source screens: certificate title.

### 46. `github_repo_showcases`
| name | data type | nullable | default | PK/FK/UNIQUE | description |
|---|---|---|---|---|---|
| id | uuid | no | gen_random_uuid() | PK |  |
| site_profile_id | uuid | no |  | FK |  |
| name | varchar(120) | no |  |  | Repo name |
| description | text | no |  |  |  |
| language_name | varchar(50) | yes |  |  |  |
| url | text | no |  |  | GitHub URL |
| sort_order | int | no | 0 |  |  |
| is_featured | boolean | no | false |  |  |

- FKs: `site_profile_id` -> `site_profiles(id)` ON DELETE CASCADE.
- Indexes: unique(`site_profile_id`,`name`), index(`site_profile_id`,`is_featured`,`sort_order`).
- Source screens: GitHub section fallback/static repo cards (`src/data/github.ts`).

### 47. `testimonials`
| name | data type | nullable | default | PK/FK/UNIQUE | description |
|---|---|---|---|---|---|
| id | uuid | no | gen_random_uuid() | PK |  |
| site_profile_id | uuid | no |  | FK |  |
| author_name | varchar(120) | no |  |  |  |
| source_url | text | yes |  |  |  |
| sort_order | int | no | 0 |  |  |
| is_published | boolean | no | false |  |  |

- FKs: `site_profile_id` -> `site_profiles(id)` ON DELETE CASCADE.
- Indexes: index(`site_profile_id`,`is_published`,`sort_order`).
- Source screens: Testimonials section (currently empty).

### 48. `testimonial_translations`
| name | data type | nullable | default | PK/FK/UNIQUE | description |
|---|---|---|---|---|---|
| testimonial_id | uuid | no |  | PK/FK |  |
| language_code | varchar(5) | no |  | PK/FK |  |
| quote | text | no |  |  |  |
| role_label | varchar(150) | yes |  |  |  |

- FKs: `testimonial_id` -> `testimonials(id)` ON DELETE CASCADE; `language_code` -> `languages(code)` ON DELETE RESTRICT.
- Indexes: composite PK.
- Source screens: testimonial quote/role.

### 49. `notes`
| name | data type | nullable | default | PK/FK/UNIQUE | description |
|---|---|---|---|---|---|
| id | uuid | no | gen_random_uuid() | PK |  |
| site_profile_id | uuid | no |  | FK |  |
| slug | varchar(120) | no |  | UNIQUE |  |
| title | varchar(200) | no |  |  |  |
| external_url | text | yes |  |  |  |
| published_at | date | yes |  |  |  |
| sort_order | int | no | 0 |  |  |
| is_published | boolean | no | false |  |  |

- FKs: `site_profile_id` -> `site_profiles(id)` ON DELETE CASCADE.
- Indexes: unique(`slug`), index(`site_profile_id`,`is_published`,`published_at`).
- Source screens: Notes section (currently empty).

### 50. `note_translations`
| name | data type | nullable | default | PK/FK/UNIQUE | description |
|---|---|---|---|---|---|
| note_id | uuid | no |  | PK/FK |  |
| language_code | varchar(5) | no |  | PK/FK |  |
| excerpt | text | no |  |  |  |

- FKs: `note_id` -> `notes(id)` ON DELETE CASCADE; `language_code` -> `languages(code)` ON DELETE RESTRICT.
- Indexes: composite PK.
- Source screens: note excerpt.

### 51. `experience_entries`
| name | data type | nullable | default | PK/FK/UNIQUE | description |
|---|---|---|---|---|---|
| id | uuid | no | gen_random_uuid() | PK |  |
| site_profile_id | uuid | no |  | FK |  |
| kind | varchar(20) | no |  | CHECK | work/education |
| org_name | varchar(150) | no |  |  | Teltra/ENSAF etc. |
| date_label | varchar(80) | no |  |  | Display range |
| sort_order | int | no | 0 |  |  |
| is_published | boolean | no | true |  |  |

- FKs: `site_profile_id` -> `site_profiles(id)` ON DELETE CASCADE.
- Indexes: index(`site_profile_id`,`kind`,`sort_order`).
- Source screens: Experience & education section.

### 52. `experience_entry_translations`
| name | data type | nullable | default | PK/FK/UNIQUE | description |
|---|---|---|---|---|---|
| experience_entry_id | uuid | no |  | PK/FK |  |
| language_code | varchar(5) | no |  | PK/FK |  |
| title | varchar(150) | no |  |  | Role/degree title |
| detail | text | yes |  |  | Description |

- FKs: `experience_entry_id` -> `experience_entries(id)` ON DELETE CASCADE; `language_code` -> `languages(code)` ON DELETE RESTRICT.
- Indexes: composite PK.
- Source screens: experience/education title and detail.

### 53. `chat_events` (actual)
| name | data type | nullable | default | PK/FK/UNIQUE | description |
|---|---|---|---|---|---|
| id | bigint identity | no |  | PK |  |
| created_at | timestamptz | no | CURRENT_TIMESTAMP |  | Event time |
| outcome | varchar(30) | no |  |  | ok/cv/contact/rate_limited/ai_error |
| language | varchar(5) | no |  |  | Detected locale |
| message_length | integer | no |  |  | 0-300 |

- FKs: none.
- Indexes: index(`created_at`), index(`outcome`).
- Source screens: chat widget backend logging (`worker/schema.sql`, `worker/worker.js`).

### 54. `chat_sessions` (inferred)
| name | data type | nullable | default | PK/FK/UNIQUE | description |
|---|---|---|---|---|---|
| id | uuid | no | gen_random_uuid() | PK |  |
| site_profile_id | uuid | no |  | FK |  |
| visitor_locale | varchar(5) | yes |  | FK |  |
| origin | varchar(255) | yes |  |  |  |
| ip_hash | char(64) | yes |  |  | Hashed IP only |
| started_at | timestamptz | no | now() |  |  |
| last_activity_at | timestamptz | no | now() |  |  |

- FKs: `site_profile_id` -> `site_profiles(id)` ON DELETE CASCADE; `visitor_locale` -> `languages(code)` ON DELETE SET NULL.
- Indexes: index(`last_activity_at`).
- Source screens: chat widget session persistence (inferred).

### 55. `chat_messages` (inferred)
| name | data type | nullable | default | PK/FK/UNIQUE | description |
|---|---|---|---|---|---|
| id | uuid | no | gen_random_uuid() | PK |  |
| chat_session_id | uuid | no |  | FK |  |
| role | varchar(20) | no |  | CHECK | user/assistant |
| content | text | no |  |  | Message text |
| created_at | timestamptz | no | now() |  |  |

- FKs: `chat_session_id` -> `chat_sessions(id)` ON DELETE CASCADE.
- Indexes: index(`chat_session_id`,`created_at`).
- Source screens: chat history/messages sent by widget.

### 56. `admin_users` (inferred)
| name | data type | nullable | default | PK/FK/UNIQUE | description |
|---|---|---|---|---|---|
| id | uuid | no | gen_random_uuid() | PK |  |
| email | varchar(254) | no |  | UNIQUE |  |
| password_hash | text | no |  |  |  |
| display_name | varchar(120) | yes |  |  |  |
| is_active | boolean | no | true |  |  |
| created_at | timestamptz | no | now() |  |  |
| updated_at | timestamptz | no | now() |  |  |

- FKs: none.
- Indexes: unique(`email`).
- Source screens: no admin UI (CMS inference).

### 57. `roles` (inferred)
| name | data type | nullable | default | PK/FK/UNIQUE | description |
|---|---|---|---|---|---|
| id | uuid | no | gen_random_uuid() | PK |  |
| code | varchar(50) | no |  | UNIQUE | admin/editor |
| name | varchar(100) | no |  |  |  |

- FKs: none.
- Indexes: unique(`code`).
- Source screens: no admin UI (CMS inference).

### 58. `permissions` (inferred)
| name | data type | nullable | default | PK/FK/UNIQUE | description |
|---|---|---|---|---|---|
| id | uuid | no | gen_random_uuid() | PK |  |
| code | varchar(80) | no |  | UNIQUE | content.edit etc. |
| description | varchar(255) | yes |  |  |  |

- FKs: none.
- Indexes: unique(`code`).
- Source screens: no admin UI (CMS inference).

### 59. `admin_user_roles` (inferred)
| name | data type | nullable | default | PK/FK/UNIQUE | description |
|---|---|---|---|---|---|
| admin_user_id | uuid | no |  | PK/FK |  |
| role_id | uuid | no |  | PK/FK |  |
| assigned_at | timestamptz | no | now() |  | Extra N-N column |

- FKs: `admin_user_id` -> `admin_users(id)` ON DELETE CASCADE; `role_id` -> `roles(id)` ON DELETE CASCADE.
- Indexes: composite PK, index(`role_id`).
- Source screens: no admin UI (CMS inference).

### 60. `role_permissions` (inferred)
| name | data type | nullable | default | PK/FK/UNIQUE | description |
|---|---|---|---|---|---|
| role_id | uuid | no |  | PK/FK |  |
| permission_id | uuid | no |  | PK/FK |  |
| granted_at | timestamptz | no | now() |  | Extra N-N column |

- FKs: `role_id` -> `roles(id)` ON DELETE CASCADE; `permission_id` -> `permissions(id)` ON DELETE CASCADE.
- Indexes: composite PK, index(`permission_id`).
- Source screens: no admin UI (CMS inference).

### 61. `audit_logs` (inferred)
| name | data type | nullable | default | PK/FK/UNIQUE | description |
|---|---|---|---|---|---|
| id | uuid | no | gen_random_uuid() | PK |  |
| actor_admin_user_id | uuid | yes |  | FK |  |
| entity_type | varchar(60) | no |  |  | table/entity name |
| entity_id | varchar(64) | no |  |  |  |
| action | varchar(20) | no |  |  | create/update/delete/publish |
| before_json | jsonb | yes |  |  |  |
| after_json | jsonb | yes |  |  |  |
| created_at | timestamptz | no | now() |  |  |

- FKs: `actor_admin_user_id` -> `admin_users(id)` ON DELETE SET NULL.
- Indexes: index(`entity_type`,`entity_id`), index(`created_at`).
- Source screens: no admin UI (CMS inference).

## Design Decisions
| # | Decision | Options considered | Choice | Reason | Consequence / trade-off | Status |
|---|---|---|---|---|---|---|
| 1 | Primary key strategy | auto-increment int/bigint vs UUID | UUID for CMS/content tables; bigint identity kept for existing `chat_events` | UUIDs avoid collisions across environments/imports; chat_events already exists as D1 schema | Slightly larger indexes; easy merges | Final |
| 2 | Soft delete vs hard delete | hard delete everywhere; soft delete everywhere | Soft delete for content entities (`is_published` + optional `deleted_at`); hard delete for pure junction rows | Portfolio content may be unpublished/restored; junction rows have no lifecycle | Needs delete filters in queries | Needs my confirmation |
| 3 | Enum/status storage | PostgreSQL enum type vs CHECK constraint vs lookup table | CHECK constraints for small fixed sets (`project.status`, `experience.kind`, chat roles); lookup tables for user-managed taxonomies (`project_categories`, `certificate_issuers`, `languages`) | Statuses are code-driven; taxonomies need labels/order | Enum changes require migration | Final |
| 4 | i18n model | JSONB per row vs translation tables | Translation tables per entity | Normalized/3NF, queryable by locale, fits existing EN/FR/AR structure | More joins/tables | Final |
| 5 | Media storage | store binary in DB vs store path/metadata | Store file metadata/path in DB; binaries in `public/` or object storage | Matches current static assets and CDN-friendly delivery | Need storage sync/cleanup | Final |
| 6 | Prices/currency | money columns vs decimal+currency | No monetary tables | No e-commerce/payment/pricing UI exists | Revisit if services/pricing added | Final |
| 7 | Dates/time zones | timestamptz everywhere vs local text | `timestamptz` for system timestamps; `date`/`date_label` for human display dates | Timeline/competition dates are displayed as localized text; real dates may be partial | Some displayed dates remain text | Final |
| 8 | Multi-tenancy/ownership | single-tenant hardcoded vs profile-owned rows | Single owner with `site_profile_id` FK on content | Current site has one owner but model stays extensible | Slight extra FK overhead | Final |
| 9 | Audit fields | none vs full audit | `created_at/updated_at` on content tables; `created_by/updated_by/deleted_at` for CMS-managed tables; `audit_logs` for admin actions | Supports future CMS safely | Requires admin identity context | Needs my confirmation |
| 10 | Indexing strategy | minimal vs heavy | Index FKs, unique slugs/codes, `(is_published, sort_order)`, `(issuer_id, sort_order)`, `project_category_map` composite PK, `chat_events(created_at,outcome)` | Matches main reads: section lists, filters, grouped certificates, recent chat analytics | Write overhead minimal | Final |
| 11 | Denormalization | full normalization vs some denormalized fields | Mostly normalized (3NF). Keep small denormalized `file_path/thumbnail_path` alongside media FK | Preserves current static path behavior while allowing media registry migration | Dual source of truth risk; can remove later | Needs my confirmation |
| 12 | Chat storage | store raw messages vs anonymous metrics | Keep actual anonymous `chat_events`; only add chat_sessions/messages if product requires history | Worker currently stores no raw question/IP; privacy-first | No server-side conversation history today | Final |

## Coverage Matrix
| Frontend page/section/form/list | Tables feeding it |
|---|---|
| Header/nav/language/theme/command palette | `languages`, `site_profiles`, `site_profile_translations` (labels), static section config |
| Hero (name/title/pitch/availability/CV/social/stack/photo) | `site_profiles`, `site_profile_translations`, `media_assets`, `availability_chips`, `availability_chip_translations`, `tech_stack_items`, `social_links` |
| Stats row | `profile_stats`, `profile_stat_translations` |
| About (lead/body/facts/strengths/languages) | `site_profile_translations`, `profile_facts`, `profile_fact_translations`, `spoken_languages`, `spoken_language_translations`, `profile_spoken_languages`, `availability_chips` |
| Services cards + quote mailto | `services`, `service_translations`, `service_bullets`, `service_bullet_translations`, `social_links` |
| Skills | `skill_groups`, `skill_group_translations`, `skills` |
| Projects grid/filter/modal | `projects`, `project_translations`, `project_categories`, `project_category_translations`, `project_category_map`, `project_highlights`, `project_highlight_translations`, `project_links`, `project_stack_items` |
| Competitions | `competitions`, `competition_translations`, `competition_photos`, `competition_photo_translations`, `competition_certificates`, `competition_certificate_translations`, `media_assets` |
| Case studies (conditional) | `case_studies`, `case_study_translations`, `case_study_stack_items` |
| Journey timeline | `timeline_entries`, `timeline_entry_translations` |
| Quote | `site_profile_translations` or static localized content (no dedicated table in UI) |
| Certificates | `certificate_issuers`, `certificates`, `certificate_translations`, `media_assets` |
| GitHub activity | `github_repo_showcases`, `site_profiles` (github username), optional `github_activity_snapshots` (inferred) |
| Testimonials (conditional) | `testimonials`, `testimonial_translations` |
| Notes (conditional) | `notes`, `note_translations` |
| Experience & education | `experience_entries`, `experience_entry_translations` |
| Contact/copy email/social | `site_profiles`, `social_links`, `availability_chips`, `availability_chip_translations` |
| Chat widget / worker | `chat_events` (actual), `chat_sessions`/`chat_messages` (inferred) |
| SEO/metadata | `site_profiles`, `site_profile_translations`, `media_assets`, `social_links` |

## Assumptions and Inferred Tables
### Assumptions
- PostgreSQL/snake_case/plural chosen because the user gave placeholders.
- Single-site owner (`mohammed-bourass`) but schema keeps `site_profile_id` for extensibility.
- No backend/API code or migrations were created (read-only analysis).
- Experience content should be normalized into DB tables even though currently hardcoded in `App.tsx`.
- Project role/highlights are treated as translatable in DB although current data is mostly English.
- “Case studies/testimonials/notes” are real planned entities (present in code/types/sections) but currently empty.
- No cart/order/payment/booking entities exist because no such UI/flow exists.

### Inferred tables (not visible in UI)
- `chat_sessions`, `chat_messages` — only if server-side chat history is persisted (current worker is stateless).
- `admin_users`, `roles`, `permissions`, `admin_user_roles`, `role_permissions` — CMS access control.
- `audit_logs` — admin/content audit trail.
- `github_activity_snapshots` (optional) — backend cache for GitHub API to avoid rate limits.
- `site_settings` (optional) — global config if not kept on `site_profiles`.
- `contact_submissions` (optional) — only if a real contact form is added; current contact is mailto/external links/copy only.

### Ambiguities noted
- Experience section has localized role/detail in i18n but org/date are hardcoded in JSX; modeled as DB-managed entries.
- Phone and some social links are optional placeholders (`[PHONE_OPTIONAL]`, empty Mostaql/Workana).
- Certificate `issued_date` exists in type but is not currently rendered.
- GitHub live stats come from external API; DB only needs curated fallback unless caching is added.
