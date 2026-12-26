# Loker Feature - System Architecture

## High-Level Architecture

```
┌─────────────────────────────────────────────────────────────────────┐
│                         USER INTERFACE                               │
│  ┌────────────────┐  ┌────────────────┐  ┌────────────────┐        │
│  │  /loker        │  │  /loker/saved  │  │   Sidebar      │        │
│  │  (Main Page)   │  │  (Saved Jobs)  │  │  Navigation    │        │
│  └────────────────┘  └────────────────┘  └────────────────┘        │
└─────────────────────────────────────────────────────────────────────┘
                              │
                              │ React Components
                              ↓
┌─────────────────────────────────────────────────────────────────────┐
│                      FRONTEND COMPONENTS                             │
│  ┌────────────────────────────────────────────────────────────┐    │
│  │  ResumeSelector  │  JobPreferencesForm  │  SavedJobCard    │    │
│  │  EmptyJobState   │  JobSearchSuggestionCard  │  ...        │    │
│  └────────────────────────────────────────────────────────────┘    │
└─────────────────────────────────────────────────────────────────────┘
                              │
                              │ Custom Hooks
                              ↓
┌─────────────────────────────────────────────────────────────────────┐
│                       REACT HOOKS LAYER                              │
│  ┌──────────────────────┐         ┌──────────────────────┐         │
│  │  useJobDiscovery()   │         │   useSavedJobs()     │         │
│  │  - analyzeResume     │         │   - fetchSavedJobs   │         │
│  │  - getPreferences    │         │   - saveJob          │         │
│  │  - updatePreferences │         │   - updateJob        │         │
│  │  - searchJobs        │         │   - deleteJob        │         │
│  └──────────────────────┘         └──────────────────────┘         │
└─────────────────────────────────────────────────────────────────────┘
                              │
                              │ Axios API Client
                              ↓
┌─────────────────────────────────────────────────────────────────────┐
│                         API LAYER                                    │
│  ┌────────────────────────────────────────────────────────────┐    │
│  │  POST   /api/resumes/{resume}/jobs/analyze                 │    │
│  │  GET    /api/resumes/{resume}/jobs/preferences             │    │
│  │  PUT    /api/resumes/{resume}/jobs/preferences             │    │
│  │  GET    /api/resumes/{resume}/jobs/search                  │    │
│  │  ─────────────────────────────────────────────────────────  │    │
│  │  GET    /api/saved-jobs                                     │    │
│  │  POST   /api/saved-jobs                                     │    │
│  │  PATCH  /api/saved-jobs/{savedJob}                         │    │
│  │  DELETE /api/saved-jobs/{savedJob}                         │    │
│  └────────────────────────────────────────────────────────────┘    │
└─────────────────────────────────────────────────────────────────────┘
                              │
                              │ Laravel Sanctum Auth
                              ↓
┌─────────────────────────────────────────────────────────────────────┐
│                      CONTROLLER LAYER                                │
│  ┌──────────────────────┐         ┌──────────────────────┐         │
│  │ JobDiscoveryController│        │  SavedJobController  │         │
│  │  - analyzeResume     │         │   - index            │         │
│  │  - getPreferences    │         │   - store            │         │
│  │  - updatePreferences │         │   - show             │         │
│  │  - searchJobs        │         │   - update           │         │
│  └──────────────────────┘         │   - destroy          │         │
│                                    └──────────────────────┘         │
└─────────────────────────────────────────────────────────────────────┘
                              │
                              │ Authorization (Policies)
                              ↓
┌─────────────────────────────────────────────────────────────────────┐
│                       SERVICE LAYER                                  │
│  ┌────────────────────────────────────────────────────────────┐    │
│  │               JobDiscoveryService                           │    │
│  │  ┌────────────────────────────────────────────────────┐    │    │
│  │  │  analyzeResumeForJobs()                             │    │    │
│  │  │  ├─ extractTargetPosition()                        │    │    │
│  │  │  ├─ determineExperienceLevel()                     │    │    │
│  │  │  ├─ extractLocation()                              │    │    │
│  │  │  ├─ generateSearchKeywords()                       │    │    │
│  │  │  └─ buildSearchSuggestions()                       │    │    │
│  │  │                                                      │    │    │
│  │  │  savePreferences()                                  │    │    │
│  │  │  getPreferences()                                   │    │    │
│  │  └────────────────────────────────────────────────────┘    │    │
│  └────────────────────────────────────────────────────────────┘    │
└─────────────────────────────────────────────────────────────────────┘
                              │
                              │ Eloquent ORM
                              ↓
┌─────────────────────────────────────────────────────────────────────┐
│                         MODEL LAYER                                  │
│  ┌────────────────┐  ┌────────────────┐  ┌────────────────┐        │
│  │     Resume     │  │ JobSearchPref  │  │   SavedJob     │        │
│  │  - education   │  │  - resume_id   │  │  - job_title   │        │
│  │  - experience  │  │  - target_pos  │  │  - company     │        │
│  │  - skills      │  │  - location    │  │  - status      │        │
│  │  - projects    │  │  - emp_types   │  │  - notes       │        │
│  └────────────────┘  └────────────────┘  └────────────────┘        │
└─────────────────────────────────────────────────────────────────────┘
                              │
                              │ Database Queries
                              ↓
┌─────────────────────────────────────────────────────────────────────┐
│                      DATABASE LAYER                                  │
│                        PostgreSQL 15+                                │
│  ┌────────────────────────────────────────────────────────────┐    │
│  │  users  │  resumes  │  education  │  experience  │  skills │    │
│  │  ─────────────────────────────────────────────────────────  │    │
│  │  job_search_preferences  │  saved_jobs                      │    │
│  └────────────────────────────────────────────────────────────┘    │
└─────────────────────────────────────────────────────────────────────┘
                              │
                              │ External Integration
                              ↓
┌─────────────────────────────────────────────────────────────────────┐
│                    EXTERNAL SERVICES                                 │
│  ┌────────────────────────────────────────────────────────────┐    │
│  │                 LinkedIn Jobs                               │    │
│  │  (Opened in new tab with pre-filled search parameters)     │    │
│  └────────────────────────────────────────────────────────────┘    │
└─────────────────────────────────────────────────────────────────────┘
```

---

## Data Flow Diagram

### 1. Resume Analysis Flow

```
User clicks "Analisis Resume"
         │
         ↓
Frontend: analyzeResume(resumeId) hook
         │
         ↓
API: POST /api/resumes/{resume}/jobs/analyze
         │
         ↓
Controller: JobDiscoveryController@analyzeResume
         │
         ↓
Service: JobDiscoveryService->analyzeResumeForJobs()
         │
         ├─→ Load resume with relations (education, experience, skills)
         │
         ├─→ extractTargetPosition()
         │    └─ Check resume title → Check latest experience
         │
         ├─→ determineExperienceLevel()
         │    └─ Calculate total months of experience
         │       └─ Map to level (Entry/Junior/Mid/Senior)
         │
         ├─→ extractLocation()
         │    └─ Parse city from address field
         │
         ├─→ generateSearchKeywords()
         │    └─ Create position variations
         │       └─ Add skill-based keywords
         │
         └─→ buildSearchSuggestions()
              └─ Generate LinkedIn URLs
                 └─ Calculate relevance scores
         │
         ↓
Return JSON response with analysis
         │
         ↓
Frontend: Display preferences form + search suggestions
         │
         ↓
User: Review and optionally customize
```

### 2. Save Job Flow

```
User clicks "Simpan" on job suggestion
         │
         ↓
Frontend: saveJob(jobData) hook
         │
         ↓
API: POST /api/saved-jobs
         │
         ↓
Controller: SavedJobController@store
         │
         ├─→ Validate input (title, URL, etc.)
         │
         ├─→ Validate resume ownership (if resume_id provided)
         │
         └─→ Create SavedJob record
              └─ user_id = auth()->id()
              └─ application_status = 'interested'
              └─ saved_at = now()
         │
         ↓
Return JSON response with saved job
         │
         ↓
Frontend: Update local state (optimistic update)
         │
         ↓
Display: "Tersimpan" confirmation
```

### 3. Update Application Status Flow

```
User changes status dropdown in SavedJobCard
         │
         ↓
Frontend: updateJob(jobId, { application_status }) hook
         │
         ↓
API: PATCH /api/saved-jobs/{savedJob}
         │
         ↓
Controller: SavedJobController@update
         │
         ├─→ Authorize: SavedJobPolicy@update
         │    └─ Check: savedJob.user_id === auth()->id()
         │
         ├─→ Validate: application_status in allowed values
         │
         └─→ Update SavedJob record
              └─ application_status = new value
              └─ updated_at = now()
         │
         ↓
Return JSON response with updated job
         │
         ↓
Frontend: Update local state
         │
         ↓
Display: Updated status badge
```

---

## Component Hierarchy

```
App Layout
└── Sidebar
    ├── Dashboard (existing)
    ├── Resume Saya (existing)
    ├── Loker ← NEW
    │   ├── /loker (Main Page)
    │   │   ├── Header Section
    │   │   ├── Resume Selector
    │   │   │   └── ResumeSelector Component
    │   │   │       └── Select Dropdown
    │   │   │
    │   │   ├── Analysis Trigger
    │   │   │   └── "Analisis Resume" Button
    │   │   │
    │   │   ├── Preferences Section
    │   │   │   └── JobPreferencesForm Component
    │   │   │       ├── Target Position Input
    │   │   │       ├── Location Input
    │   │   │       ├── Employment Types (Chips)
    │   │   │       ├── Experience Level Select
    │   │   │       └── Save Button
    │   │   │
    │   │   ├── Search Suggestions
    │   │   │   └── JobSearchSuggestionCard (multiple)
    │   │   │       ├── Job Title
    │   │   │       ├── Matched Skills Badges
    │   │   │       ├── Relevance Score Bar
    │   │   │       ├── "Cari di LinkedIn" Button
    │   │   │       └── "Simpan" Button
    │   │   │
    │   │   └── Saved Jobs Preview
    │   │       └── SavedJobsPreview Component
    │   │           └── Mini SavedJob Cards (3 max)
    │   │
    │   └── /loker/saved (Saved Jobs Page)
    │       ├── Header Section
    │       ├── Status Filter Tabs
    │       └── SavedJobCard (multiple)
    │           ├── Job Details
    │           ├── Status Dropdown
    │           ├── Notes Textarea (inline edit)
    │           ├── "Buka Lowongan" Button
    │           └── "Hapus" Button
    │
    ├── Analisis Resume (existing)
    └── Keluar (existing)
```

---

## Database Schema Diagram

```
┌──────────────────────────┐
│         users            │
│──────────────────────────│
│ id (uuid) PK             │
│ name                     │
│ email                    │
│ plan (free/pro)          │
│ resume_credits           │
└──────────────────────────┘
            │
            │ 1:N
            ↓
┌──────────────────────────┐
│        resumes           │
│──────────────────────────│
│ id (uuid) PK             │
│ user_id FK → users       │
│ title                    │
│ full_name                │
│ phone                    │
│ address                  │
│ summary                  │
└──────────────────────────┘
            │
            │ 1:N
            ├───────────────────────────┐
            ↓                           ↓
┌──────────────────────────┐  ┌──────────────────────────┐
│   education              │  │      experience          │
│──────────────────────────│  │──────────────────────────│
│ id (uuid) PK             │  │ id (uuid) PK             │
│ resume_id FK → resumes   │  │ resume_id FK → resumes   │
│ institution              │  │ company                  │
│ degree                   │  │ position                 │
│ field_of_study           │  │ start_date               │
│ start_date               │  │ end_date                 │
│ end_date                 │  │ description              │
└──────────────────────────┘  └──────────────────────────┘

            │ 1:N
            ├───────────────────────────┐
            ↓                           ↓
┌──────────────────────────┐  ┌──────────────────────────┐
│        skills            │  │       projects           │
│──────────────────────────│  │──────────────────────────│
│ id (uuid) PK             │  │ id (uuid) PK             │
│ resume_id FK → resumes   │  │ resume_id FK → resumes   │
│ name                     │  │ name                     │
│ level                    │  │ description              │
└──────────────────────────┘  │ tech_stack               │
                               └──────────────────────────┘

            │ 1:1 (NEW)
            ↓
┌──────────────────────────────────┐
│   job_search_preferences         │
│──────────────────────────────────│
│ id (uuid) PK                     │
│ user_id FK → users               │
│ resume_id FK → resumes           │
│ target_position                  │
│ preferred_location               │
│ employment_types (json)          │
│ experience_level                 │
│ search_keywords (json)           │
│ UNIQUE (user_id, resume_id)      │
└──────────────────────────────────┘

            │ 1:N (NEW)
            ↓
┌──────────────────────────────────┐
│          saved_jobs              │
│──────────────────────────────────│
│ id (uuid) PK                     │
│ user_id FK → users               │
│ resume_id FK → resumes (NULL)    │
│ job_title                        │
│ company_name                     │
│ job_url                          │
│ source (linkedin)                │
│ location                         │
│ employment_type                  │
│ notes                            │
│ application_status (enum)        │
│ saved_at                         │
│ INDEX (user_id, app_status)      │
│ INDEX (user_id, created_at)      │
└──────────────────────────────────┘
```

---

## State Management Flow

```
┌─────────────────────────────────────────────────────────┐
│                   React Component                        │
│                                                           │
│  const { analyzeResume, isAnalyzing } = useJobDiscovery()│
│                                                           │
│  User clicks "Analisis Resume"                           │
│         │                                                 │
│         ↓                                                 │
│  handleAnalyzeResume()                                   │
│         │                                                 │
└─────────│─────────────────────────────────────────────────┘
          │
          ↓
┌─────────────────────────────────────────────────────────┐
│                 useJobDiscovery Hook                     │
│                                                           │
│  const [isAnalyzing, setIsAnalyzing] = useState(false)   │
│  const [error, setError] = useState(null)                │
│                                                           │
│  analyzeResume(resumeId)                                 │
│    ├─ setIsAnalyzing(true)                              │
│    ├─ apiClient.post('/api/resumes/.../analyze')        │
│    ├─ setAnalysis(result)                               │
│    └─ setIsAnalyzing(false)                             │
│                                                           │
└─────────│─────────────────────────────────────────────────┘
          │
          ↓
┌─────────────────────────────────────────────────────────┐
│                   API Client                             │
│                                                           │
│  axios.post(url, data, {                                 │
│    headers: {                                            │
│      Authorization: Bearer ${token}                      │
│    }                                                     │
│  })                                                      │
│                                                           │
└─────────│─────────────────────────────────────────────────┘
          │
          ↓
┌─────────────────────────────────────────────────────────┐
│                Laravel Backend                           │
│                                                           │
│  Middleware: auth:sanctum                                │
│  Policy: authorize('view', $resume)                      │
│  Service: analyzeResumeForJobs()                         │
│  Response: JSON with analysis                            │
│                                                           │
└─────────│─────────────────────────────────────────────────┘
          │
          ↓
┌─────────────────────────────────────────────────────────┐
│              Component Re-renders                        │
│                                                           │
│  - Loading state: false                                  │
│  - Analysis data: populated                              │
│  - Preferences form: displayed                           │
│  - Search suggestions: rendered                          │
│                                                           │
└─────────────────────────────────────────────────────────┘
```

---

## Security Architecture

```
┌─────────────────────────────────────────────────────────┐
│                   Frontend Layer                         │
│                                                           │
│  ✓ Bearer token stored in localStorage                   │
│  ✓ Axios interceptor adds Authorization header           │
│  ✓ 401 responses redirect to /login                      │
│  ✓ React auto-escapes JSX (XSS prevention)               │
│                                                           │
└─────────│─────────────────────────────────────────────────┘
          │
          ↓
┌─────────────────────────────────────────────────────────┐
│               Authentication Layer                       │
│                                                           │
│  ✓ Laravel Sanctum validates Bearer token                │
│  ✓ Middleware: auth:sanctum on all routes                │
│  ✓ Token expires after inactivity                        │
│                                                           │
└─────────│─────────────────────────────────────────────────┘
          │
          ↓
┌─────────────────────────────────────────────────────────┐
│               Authorization Layer                        │
│                                                           │
│  ✓ ResumePolicy: user_id === resume.user_id              │
│  ✓ SavedJobPolicy: user_id === savedJob.user_id          │
│  ✓ Controller: $this->authorize('view', $resume)         │
│                                                           │
└─────────│─────────────────────────────────────────────────┘
          │
          ↓
┌─────────────────────────────────────────────────────────┐
│               Validation Layer                           │
│                                                           │
│  ✓ Request validation rules (required, url, max length)  │
│  ✓ Array validation (employment_types, keywords)         │
│  ✓ Enum validation (application_status)                  │
│  ✓ URL sanitization for external links                   │
│                                                           │
└─────────│─────────────────────────────────────────────────┘
          │
          ↓
┌─────────────────────────────────────────────────────────┐
│                 Database Layer                           │
│                                                           │
│  ✓ Eloquent ORM with parameter binding                   │
│  ✓ No raw SQL queries (SQL injection prevention)         │
│  ✓ Foreign key constraints                               │
│  ✓ Cascade deletes for data consistency                  │
│                                                           │
└─────────────────────────────────────────────────────────┘
```

---

## Performance Optimization Opportunities

```
Current State (MVP):
├─ Synchronous resume analysis (< 1s)
├─ No caching
├─ Direct database queries
└─ No pagination

Future Optimizations:
├─ Cache analysis results (1 hour TTL)
│   └─ Redis cache for frequently accessed data
│
├─ Move analysis to queue
│   └─ Async processing with job status polling
│
├─ Add database query optimization
│   └─ Eager loading with specific columns
│   └─ Database indexes on common filters
│
├─ Implement pagination
│   └─ For users with >100 saved jobs
│
└─ CDN for static assets
    └─ Faster frontend load times
```

---

## Deployment Architecture

```
┌─────────────────────────────────────────────────────────┐
│                     Vercel (Frontend)                    │
│                                                           │
│  Next.js 16 App                                          │
│  - Static assets served via CDN                          │
│  - Server-side rendering for SEO                         │
│  - Environment: NEXT_PUBLIC_API_URL                      │
│                                                           │
└─────────│─────────────────────────────────────────────────┘
          │
          │ HTTPS API calls
          ↓
┌─────────────────────────────────────────────────────────┐
│                   Railway (Backend)                      │
│                                                           │
│  Laravel 12 API + Queue Worker                           │
│  - Service 1: Web server (php-fpm + nginx)               │
│  - Service 2: Queue worker (php artisan queue:work)      │
│  - Environment: DB_*, API_KEYS, etc.                     │
│                                                           │
└─────────│─────────────────────────────────────────────────┘
          │
          │ Database connection
          ↓
┌─────────────────────────────────────────────────────────┐
│              Railway PostgreSQL Database                 │
│                                                           │
│  PostgreSQL 15+                                          │
│  - Automated backups                                     │
│  - Connection pooling                                    │
│                                                           │
└─────────────────────────────────────────────────────────┘
```

---

## Error Handling Flow

```
Error occurs in backend
         │
         ├─→ Validation Error (422)
         │    └─ Return { success: false, message, errors: {...} }
         │
         ├─→ Authorization Error (403)
         │    └─ Return { success: false, message: "Unauthorized" }
         │
         ├─→ Not Found (404)
         │    └─ Return { success: false, message: "Resource not found" }
         │
         └─→ Server Error (500)
              └─ Log to file
              └─ Return { success: false, message: "Server error" }
         │
         ↓
Axios interceptor catches error
         │
         ├─→ 401: Redirect to /login
         ├─→ 403: Show error alert
         ├─→ 422: Show validation errors
         └─→ 500: Show generic error message
         │
         ↓
Component displays error state
         │
         └─→ Alert component with error message
              └─ User can dismiss or retry
```

---

This architecture document provides a visual representation of the Loker feature's system design, data flow, component hierarchy, and technical implementation details.

**Key Takeaways:**
1. **Clean separation of concerns** - Frontend, API, Service, Model layers
2. **Policy-based security** - Authorization at every level
3. **Type-safe communication** - TypeScript interfaces match Laravel models
4. **Scalable design** - Easy to add new job boards or features
5. **Performance-conscious** - Optimization opportunities identified

For implementation details, refer to:
- LOKER_FEATURE_DOCUMENTATION.md
- IMPLEMENTATION_REPORT.md
- LOKER_README.md
