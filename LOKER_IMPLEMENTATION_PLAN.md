# LOKER Feature Implementation Plan

## Repository Audit Summary

### Existing Architecture

**Frontend:**
- Next.js 16 (App Router) + React 19 + TypeScript
- Tailwind CSS v4 with custom design tokens
- shadcn/ui components
- Authentication via Bearer tokens (localStorage)
- API client using Axios with interceptors
- Custom hooks pattern (useResumes, useAuth, useAIJob)
- Route structure:
  - `/dashboard` - Main dashboard
  - `/resumes/[id]` - Resume editor
  - `/resumes/analyze` - Resume analysis (Beta)

**Backend:**
- Laravel 12 + Sanctum (API tokens)
- PostgreSQL with UUID primary keys
- Queue system (database driver) for AI jobs
- Services layer: AIService, ResumeService, CreditService, RateLimitService
- Policy-based authorization (ResumePolicy)
- AI integration: Gemini (primary) + OpenAI (fallback)

**Database Models:**
- User (plan, resume_credits)
- Resume (title, template, full_name, phone, address, summary, is_public, public_slug)
- Education, Experience, Skills, Projects, Certificates
- AiJob (type, status, payload, result)
- DailyAiUsage (rate limiting)

**Design System:**
- Primary colors: Teal (#6DAFA7), Mint Green (#B8D8C7), Pastel Yellow (#FFE779)
- Secondary: Light Pink (#F4C2C9), Rose (#E26E85), Soft Orange (#F8AB5D)
- Background: Very Light Mint (#EAF9F3), White (#FFFFFF)
- Text: Charcoal (#22272E), Blue Gray (#63737A)

---

## Implementation Strategy

### Phase 1: Database & Backend Foundation

#### 1.1 Database Migrations

Create two new tables:

**job_search_preferences:**
- id (uuid, primary)
- user_id (uuid, foreign)
- resume_id (uuid, foreign)
- target_position (string, nullable)
- preferred_location (string, nullable)
- employment_types (json, nullable) - array of strings
- experience_level (string, nullable)
- search_keywords (json, nullable) - array of strings
- timestamps

**saved_jobs:**
- id (uuid, primary)
- user_id (uuid, foreign)
- resume_id (uuid, foreign, nullable)
- job_title (string)
- company_name (string, nullable)
- job_url (text)
- source (string) - e.g., 'linkedin'
- location (string, nullable)
- employment_type (string, nullable)
- notes (text, nullable)
- application_status (enum: interested, preparing, applied, interview, rejected, accepted)
- saved_at (timestamp)
- timestamps

#### 1.2 Laravel Models

Create:
- `app/Models/JobSearchPreference.php`
- `app/Models/SavedJob.php`

Add relationships to User and Resume models.

#### 1.3 Backend Services

Create:
- `app/Services/JobDiscoveryService.php` - Core job discovery logic
  - analyzeResumeForJobs(Resume): extracts job search params
  - generateSearchKeywords(Resume): creates LinkedIn search URLs
  - calculateMatchScore(Resume, jobRequirements): compatibility scoring

#### 1.4 Backend Controllers

Create:
- `app/Http/Controllers/JobDiscoveryController.php`
  - `analyzeResume(Resume)` - POST /api/resumes/{resume}/jobs/analyze
  - `updatePreferences(Resume)` - PUT /api/resumes/{resume}/jobs/preferences
  - `getPreferences(Resume)` - GET /api/resumes/{resume}/jobs/preferences
  - `searchJobs(Resume)` - GET /api/resumes/{resume}/jobs/search

Create:
- `app/Http/Controllers/SavedJobController.php`
  - `index()` - GET /api/saved-jobs
  - `store()` - POST /api/saved-jobs
  - `update(SavedJob)` - PATCH /api/saved-jobs/{savedJob}
  - `destroy(SavedJob)` - DELETE /api/saved-jobs/{savedJob}

#### 1.5 Policies

Create:
- `app/Policies/SavedJobPolicy.php` - Ensure users only access their own saved jobs

#### 1.6 API Routes

Add to `routes/api.php`:
```php
Route::middleware('auth:sanctum')->group(function () {
    // Job discovery
    Route::prefix('resumes/{resume}/jobs')->group(function () {
        Route::post('/analyze', [JobDiscoveryController::class, 'analyzeResume']);
        Route::get('/preferences', [JobDiscoveryController::class, 'getPreferences']);
        Route::put('/preferences', [JobDiscoveryController::class, 'updatePreferences']);
        Route::get('/search', [JobDiscoveryController::class, 'searchJobs']);
    });
    
    // Saved jobs
    Route::apiResource('saved-jobs', SavedJobController::class);
});
```

---

### Phase 2: Frontend Types & API Integration

#### 2.1 TypeScript Types

Create `frontend/src/types/job.ts`:
```typescript
export interface JobSearchPreference {
  id: string;
  user_id: string;
  resume_id: string;
  target_position: string | null;
  preferred_location: string | null;
  employment_types: string[] | null;
  experience_level: string | null;
  search_keywords: string[] | null;
  created_at: string;
  updated_at: string;
}

export interface SavedJob {
  id: string;
  user_id: string;
  resume_id: string | null;
  job_title: string;
  company_name: string | null;
  job_url: string;
  source: string;
  location: string | null;
  employment_type: string | null;
  notes: string | null;
  application_status: 'interested' | 'preparing' | 'applied' | 'interview' | 'rejected' | 'accepted';
  saved_at: string;
  created_at: string;
  updated_at: string;
}

export interface JobSearchSuggestion {
  title: string;
  linkedin_url: string;
  relevance_score: number;
  matched_skills: string[];
}

export interface ResumeAnalysisForJobs {
  target_position: string | null;
  skills: string[];
  experience_level: string | null;
  preferred_location: string | null;
  employment_types: string[];
  search_suggestions: JobSearchSuggestion[];
}
```

#### 2.2 Custom Hooks

Create `frontend/src/hooks/useJobDiscovery.ts`:
- Fetch and update job search preferences
- Trigger resume analysis
- Generate search suggestions

Create `frontend/src/hooks/useSavedJobs.ts`:
- Fetch saved jobs
- Save/update/delete jobs
- Update application status

---

### Phase 3: Frontend UI Components

#### 3.1 Loker Dashboard Page

Create `frontend/src/app/loker/page.tsx`:
- Page header with title "Temukan Karier Berikutnya"
- Resume selector dropdown
- Job preferences form (location, employment type, experience level)
- Job recommendations section
- Recently viewed section
- Saved jobs quick view

#### 3.2 UI Components

Create `frontend/src/components/loker/`:

**ResumeSelector.tsx:**
- Dropdown to select which resume to use for job discovery
- Shows resume title and last updated date

**JobPreferencesForm.tsx:**
- Target position input
- Location input (with suggestions: Malang, Jakarta, Remote, etc.)
- Employment type multi-select
- Experience level select
- Save preferences button

**JobSearchSuggestionCard.tsx:**
- Display job search suggestion
- Matched skills badges
- Relevance score indicator
- "Cari di LinkedIn" button (opens in new tab)

**SavedJobCard.tsx:**
- Job title, company, location
- Source badge (LinkedIn)
- Application status dropdown
- Notes textarea
- Actions: Edit, Delete

**EmptyJobState.tsx:**
- Empty state when no resume is selected
- CTA to create or select resume

**JobAnalysisLoading.tsx:**
- Loading skeleton during AI analysis

#### 3.3 Filter Components

Create `frontend/src/components/loker/JobFilters.tsx`:
- Employment type filters (Full-time, Part-time, Internship, Contract, Freelance, Remote)
- Experience level filters (Internship, Entry-level, Junior, Mid-level, Senior)
- Location filter
- Clear all filters button

---

### Phase 4: Sidebar Integration

Update `frontend/src/components/layout/Sidebar.tsx`:
- Add "Loker" navigation item with Briefcase icon
- Position between "Resume Saya" and "Analisis Resume"
- Highlight when active

```tsx
import { Briefcase } from 'lucide-react';

// Add to nav items:
<Link
  href="/loker"
  className={navItemClass(pathname === '/loker')}
  aria-current={pathname === '/loker' ? 'page' : undefined}
>
  <Briefcase className="h-4 w-4 shrink-0" aria-hidden="true" />
  Loker
</Link>
```

---

### Phase 5: Resume Analysis Integration

#### 5.1 JobDiscoveryService (Backend)

Implement AI-powered resume analysis:

```php
public function analyzeResumeForJobs(Resume $resume): array
{
    $resume->loadMissing(['education', 'experience', 'skills', 'projects', 'certificates']);
    
    // Extract target position from resume title or most recent experience
    $targetPosition = $this->extractTargetPosition($resume);
    
    // Extract skills
    $skills = $resume->skills->pluck('name')->toArray();
    
    // Determine experience level based on experience entries
    $experienceLevel = $this->determineExperienceLevel($resume);
    
    // Extract location preference from address
    $preferredLocation = $this->extractLocation($resume);
    
    // Generate search keywords using AI
    $searchKeywords = $this->generateSearchKeywords($resume, $targetPosition, $skills);
    
    return [
        'target_position' => $targetPosition,
        'skills' => $skills,
        'experience_level' => $experienceLevel,
        'preferred_location' => $preferredLocation,
        'employment_types' => ['Full-time', 'Remote'],
        'search_suggestions' => $this->buildSearchSuggestions($searchKeywords, $skills),
    ];
}
```

#### 5.2 LinkedIn URL Generator

Create helper method to generate LinkedIn Jobs search URLs:

```php
private function buildLinkedInSearchUrl(string $keyword, ?string $location = null): string
{
    $params = [
        'keywords' => $keyword,
        'location' => $location ?? 'Indonesia',
        'f_TPR' => 'r604800', // Past week
    ];
    
    return 'https://www.linkedin.com/jobs/search/?' . http_build_query($params);
}
```

---

### Phase 6: Saved Jobs & Application Tracking

#### 6.1 Saved Jobs Page

Create `frontend/src/app/loker/saved/page.tsx`:
- List all saved jobs grouped by application status
- Status filter tabs
- Search within saved jobs
- Bulk actions (delete multiple)

#### 6.2 Application Status Workflow

Implement status transitions:
- Interested → Preparing Application
- Preparing Application → Applied
- Applied → Interview / Rejected
- Interview → Accepted / Rejected

Add timestamp tracking for each status change.

#### 6.3 Notes & Reminders

Allow users to:
- Add notes to saved jobs
- Mark reminders for follow-up
- Attach documents (cover letter, tailored resume)

---

### Phase 7: Security & Validation

#### 7.1 Backend Validation

Implement validation rules:
- Job preferences: validate employment types against enum
- Saved jobs: validate URLs
- Ownership checks: ensure users only access their own data

#### 7.2 URL Sanitization

Validate external URLs before saving:
- Check URL format
- Verify domain is from trusted sources
- Prevent XSS attacks

#### 7.3 Rate Limiting

Add rate limits for:
- Resume analysis: 20 times per day for free users
- Job search suggestions: 50 times per day for free users
- No limits for Pro users

---

### Phase 8: Testing

#### 8.1 Backend Tests

Create:
- `tests/Feature/JobDiscoveryTest.php`
- `tests/Feature/SavedJobTest.php`
- `tests/Unit/JobDiscoveryServiceTest.php`

Test cases:
- Resume analysis extraction
- Search keyword generation
- LinkedIn URL generation
- Saved job CRUD operations
- Authorization checks

#### 8.2 Frontend Tests

Create:
- Component tests for job cards
- Integration tests for job discovery flow
- Form validation tests

---

### Phase 9: Documentation

#### 9.1 User Guide

Create documentation:
- How to use Loker feature
- How to interpret job recommendations
- Tips for improving match scores

#### 9.2 API Documentation

Document new endpoints:
- Request/response formats
- Authentication requirements
- Rate limits

---

## Implementation Order

1. **Database Migrations** (Day 1)
   - Create job_search_preferences table
   - Create saved_jobs table

2. **Backend Models & Services** (Day 1-2)
   - JobSearchPreference model
   - SavedJob model
   - JobDiscoveryService
   - LinkedIn URL generator

3. **Backend Controllers & Routes** (Day 2)
   - JobDiscoveryController
   - SavedJobController
   - API routes

4. **Frontend Types & Hooks** (Day 2-3)
   - TypeScript types
   - useJobDiscovery hook
   - useSavedJobs hook

5. **Frontend Components** (Day 3-4)
   - Loker dashboard page
   - Job preference form
   - Job suggestion cards
   - Saved job cards

6. **Sidebar Integration** (Day 4)
   - Add Loker navigation item

7. **Testing & Refinement** (Day 5)
   - Backend tests
   - Frontend tests
   - Bug fixes

8. **Documentation** (Day 5)
   - User guide
   - API documentation

---

## MVP Scope (Initial Release)

**Included:**
- Resume-based job search analysis
- LinkedIn Jobs search URL generation
- Job search preferences management
- Saved jobs with manual status tracking
- Basic filters (employment type, location, experience level)

**Excluded (Future Enhancements):**
- Direct LinkedIn API integration (requires partnership)
- Automated job scraping
- Email notifications for new jobs
- Resume-job compatibility AI scoring
- Automated application status tracking
- Job alerts and recommendations engine

---

## Known Limitations

1. **No Direct LinkedIn Integration:** We generate search URLs but don't retrieve actual job listings
2. **Manual Status Tracking:** Application statuses must be updated manually by users
3. **No Real-time Job Data:** We don't store or display actual job postings
4. **Limited to LinkedIn:** Initial version only supports LinkedIn Jobs
5. **No Company Data:** Company information is manually entered by users

---

## Future Improvements

1. **Job Board Integrations:** Add support for Indeed, Glassdoor, JobStreet
2. **AI-Powered Matching:** Implement ML-based job-resume compatibility scoring
3. **Resume Optimization:** Suggest resume improvements based on target jobs
4. **Application Tracker:** Integrate with email to auto-detect application confirmations
5. **Interview Prep:** Add AI-powered interview question generator based on job description
6. **Networking Suggestions:** Suggest LinkedIn connections based on target companies
7. **Salary Insights:** Display salary ranges for suggested positions
8. **Career Path Visualization:** Show career progression paths based on current resume

---

## Environment Variables

No new environment variables required for MVP. Future enhancements may need:
- `LINKEDIN_API_KEY` (if partnership secured)
- `JOB_BOARD_API_KEYS` (for other job boards)

---

## Migration Commands

```bash
# Backend
cd backend
php artisan make:migration create_job_search_preferences_table
php artisan make:migration create_saved_jobs_table
php artisan migrate

# Create models
php artisan make:model JobSearchPreference
php artisan make:model SavedJob

# Create controllers
php artisan make:controller JobDiscoveryController
php artisan make:controller SavedJobController

# Create service
php artisan make:service JobDiscoveryService

# Create policy
php artisan make:policy SavedJobPolicy --model=SavedJob
```

---

## Success Metrics

- Users can analyze their resume and receive relevant job search suggestions
- Users can save jobs and track application status
- LinkedIn search URLs correctly encode job parameters
- No unauthorized access to other users' saved jobs
- All tests pass
- No breaking changes to existing features

---

## Risk Mitigation

**Risk:** LinkedIn may change their URL structure
**Mitigation:** Isolate LinkedIn integration in a dedicated service/adapter for easy updates

**Risk:** Users expect actual job listings, not search URLs
**Mitigation:** Clear UI copy explaining that we generate search queries, not display actual jobs

**Risk:** Resume analysis produces irrelevant keywords
**Mitigation:** Allow users to edit and customize search preferences before searching

**Risk:** Saved jobs accumulate without cleanup
**Mitigation:** Add archive feature and optional auto-cleanup after 90 days

---

## Next Steps

1. Review and approve this implementation plan
2. Create feature branch: `feature/loker-job-discovery`
3. Begin Phase 1: Database migrations
4. Proceed incrementally through each phase
5. Test thoroughly after each phase
6. Deploy to staging for user testing
7. Gather feedback and iterate
8. Deploy to production

---

**Estimated Timeline:** 5-7 working days for MVP
**Estimated LOC:** ~2000 lines (backend + frontend)
**Breaking Changes:** None
**Dependencies:** None (uses existing stack)
