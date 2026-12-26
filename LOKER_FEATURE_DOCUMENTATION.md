# Loker Feature Documentation

## Overview

**Loker** is an AI-powered job discovery feature integrated into AlResumeBuilder. It analyzes user resumes and generates personalized job search recommendations through LinkedIn Jobs.

**Core Concept:** "Create Your CV. Discover Your Career."

The resume created by the user becomes the primary source of information for personalized job discovery.

---

## Features Implemented

### 1. Resume-Based Job Analysis
- **Automatic extraction** of job search parameters from resume content
- **Target position identification** from resume title or recent experience
- **Skills mapping** from resume skills section
- **Experience level calculation** based on work history
- **Location extraction** from address field
- **Search keyword generation** optimized for job boards

### 2. Job Search Preferences Management
- **Customizable preferences** for each resume
- **Target position** input
- **Preferred location** specification
- **Employment type** multi-select (Full-time, Part-time, Internship, Contract, Freelance, Remote)
- **Experience level** selection
- **Persistent storage** of preferences

### 3. LinkedIn Jobs Integration
- **Safe URL generation** for LinkedIn Jobs search
- **Parameter encoding** for position, location, and filters
- **New tab opening** for seamless external navigation
- **No scraping or unauthorized API access**

### 4. Saved Jobs & Application Tracking
- **Save interesting jobs** with one click
- **Manual status tracking** with 6 statuses:
  - Interested
  - Preparing Application
  - Applied
  - Interview
  - Rejected
  - Accepted
- **Notes system** for each saved job
- **Company and location** information
- **Filtering by status** and resume

### 5. User Interface
- **Modern, cohesive design** matching AlResumeBuilder aesthetic
- **Responsive layouts** for mobile and desktop
- **Clear empty states** guiding users to create resumes
- **Loading states** during AI analysis
- **Error handling** with user-friendly messages

---

## Architecture

### Database Schema

#### `job_search_preferences` table
```
- id (uuid, primary key)
- user_id (uuid, foreign key → users)
- resume_id (uuid, foreign key → resumes)
- target_position (string, nullable)
- preferred_location (string, nullable)
- employment_types (json array, nullable)
- experience_level (string, nullable)
- search_keywords (json array, nullable)
- timestamps
- unique constraint on (user_id, resume_id)
```

#### `saved_jobs` table
```
- id (uuid, primary key)
- user_id (uuid, foreign key → users)
- resume_id (uuid, foreign key → resumes, nullable)
- job_title (string, required)
- company_name (string, nullable)
- job_url (text, required)
- source (string, default 'linkedin')
- location (string, nullable)
- employment_type (string, nullable)
- notes (text, nullable)
- application_status (enum, default 'interested')
- saved_at (timestamp)
- timestamps
- indexes on (user_id, application_status) and (user_id, created_at)
```

### Backend Components

#### Models
- **JobSearchPreference** - Stores user job search preferences per resume
- **SavedJob** - Stores saved job listings with tracking status

#### Services
- **JobDiscoveryService** - Core business logic
  - `analyzeResumeForJobs()` - Extracts job parameters from resume
  - `extractTargetPosition()` - Identifies target job title
  - `determineExperienceLevel()` - Calculates experience level
  - `extractLocation()` - Parses location from address
  - `generateSearchKeywords()` - Creates search term variations
  - `buildSearchSuggestions()` - Generates LinkedIn URLs
  - `savePreferences()` - Persists user preferences
  - `getPreferences()` - Retrieves saved preferences

#### Controllers
- **JobDiscoveryController**
  - `analyzeResume()` - POST /api/resumes/{resume}/jobs/analyze
  - `getPreferences()` - GET /api/resumes/{resume}/jobs/preferences
  - `updatePreferences()` - PUT /api/resumes/{resume}/jobs/preferences
  - `searchJobs()` - GET /api/resumes/{resume}/jobs/search

- **SavedJobController**
  - `index()` - GET /api/saved-jobs
  - `store()` - POST /api/saved-jobs
  - `show()` - GET /api/saved-jobs/{savedJob}
  - `update()` - PATCH /api/saved-jobs/{savedJob}
  - `destroy()` - DELETE /api/saved-jobs/{savedJob}

#### Policies
- **SavedJobPolicy** - Authorization for saved job operations
  - `view()` - User can only view their own saved jobs
  - `update()` - User can only update their own saved jobs
  - `delete()` - User can only delete their own saved jobs

### Frontend Components

#### Pages
- **`/loker`** - Main job discovery dashboard
- **`/loker/saved`** - Saved jobs management page

#### Custom Hooks
- **useJobDiscovery** - Job analysis and preferences management
  - `analyzeResume(resumeId)` - Analyze resume for jobs
  - `getPreferences(resumeId)` - Fetch preferences
  - `updatePreferences(resumeId, data)` - Save preferences
  - `searchJobs(resumeId)` - Get search suggestions

- **useSavedJobs** - Saved jobs CRUD operations
  - `fetchSavedJobs()` - Load all saved jobs
  - `saveJob(data)` - Save a new job
  - `updateJob(id, updates)` - Update job details/status
  - `deleteJob(id)` - Delete a saved job

#### UI Components
- **ResumeSelector** - Resume picker dropdown
- **JobPreferencesForm** - Editable job search preferences
- **JobSearchSuggestionCard** - Job search recommendation card
- **SavedJobCard** - Saved job item with status tracking
- **SavedJobsPreview** - Quick preview of saved jobs
- **EmptyJobState** - Empty state when no resumes exist

---

## User Workflow

### First-Time User Flow

1. **User creates a resume** in AlResumeBuilder
2. **User fills in:**
   - Personal information
   - Education
   - Work experience
   - Skills
   - Projects
   - Certifications
3. **User navigates to Loker** from sidebar
4. **System auto-selects** the user's first resume
5. **User clicks "Analisis Resume"**
6. **AI analyzes resume** and extracts:
   - Target position
   - Relevant skills
   - Experience level
   - Location preference
7. **System generates search keywords** and suggestions
8. **User can customize preferences:**
   - Edit target position
   - Change location
   - Select employment types
   - Adjust experience level
9. **User clicks "Cari di LinkedIn"** on a suggestion
10. **LinkedIn Jobs opens** in new tab with pre-filled search
11. **User finds interesting job** on LinkedIn
12. **User clicks "Simpan"** on the suggestion card
13. **Job is saved** with status "Interested"
14. **User navigates to "Lowongan Tersimpan"**
15. **User updates status** as application progresses
16. **User adds notes** to track details

### Returning User Flow

1. **User opens Loker**
2. **Previously analyzed resume** auto-loads with preferences
3. **Search suggestions** appear immediately
4. **User can:**
   - Use existing suggestions
   - Edit preferences and re-analyze
   - View saved jobs
   - Track application progress

---

## API Endpoints

### Job Discovery Endpoints

#### Analyze Resume for Jobs
```
POST /api/resumes/{resume}/jobs/analyze

Headers:
  Authorization: Bearer {token}

Response:
{
  "success": true,
  "data": {
    "analysis": {
      "target_position": "Front-End Developer",
      "skills": ["HTML", "CSS", "JavaScript", "React"],
      "experience_level": "Junior",
      "preferred_location": "Malang",
      "employment_types": ["Full-time", "Remote"],
      "search_keywords": ["Front-End Developer", "Junior Front-End Developer", "React Developer"],
      "search_suggestions": [
        {
          "title": "Junior Front-End Developer",
          "linkedin_url": "https://www.linkedin.com/jobs/search/?keywords=...",
          "relevance_score": 85,
          "matched_skills": ["React", "JavaScript"]
        }
      ]
    }
  },
  "message": "Resume berhasil dianalisis untuk pencarian kerja."
}
```

#### Get Job Search Preferences
```
GET /api/resumes/{resume}/jobs/preferences

Headers:
  Authorization: Bearer {token}

Response:
{
  "success": true,
  "data": {
    "preferences": {
      "id": "uuid",
      "resume_id": "uuid",
      "target_position": "Front-End Developer",
      "preferred_location": "Malang",
      "employment_types": ["Full-time", "Remote"],
      "experience_level": "Junior",
      "search_keywords": ["..."],
      "created_at": "2024-02-01T10:00:00Z",
      "updated_at": "2024-02-01T10:00:00Z"
    }
  }
}
```

#### Update Job Search Preferences
```
PUT /api/resumes/{resume}/jobs/preferences

Headers:
  Authorization: Bearer {token}
  Content-Type: application/json

Body:
{
  "target_position": "Senior React Developer",
  "preferred_location": "Jakarta",
  "employment_types": ["Full-time", "Remote"],
  "experience_level": "Senior",
  "search_keywords": ["Senior React Developer", "React Engineer"]
}

Response:
{
  "success": true,
  "data": {
    "preferences": { ... }
  },
  "message": "Preferensi pencarian berhasil disimpan."
}
```

### Saved Jobs Endpoints

#### List Saved Jobs
```
GET /api/saved-jobs?status=interested&resume_id=uuid

Headers:
  Authorization: Bearer {token}

Response:
{
  "success": true,
  "data": {
    "saved_jobs": [
      {
        "id": "uuid",
        "job_title": "Junior Front-End Developer",
        "company_name": "Tech Startup",
        "job_url": "https://...",
        "source": "linkedin",
        "location": "Jakarta",
        "employment_type": "Full-time",
        "notes": "Great company culture",
        "application_status": "interested",
        "saved_at": "2024-02-01T10:00:00Z",
        "resume": {
          "id": "uuid",
          "title": "My Resume"
        }
      }
    ]
  }
}
```

#### Save a Job
```
POST /api/saved-jobs

Headers:
  Authorization: Bearer {token}
  Content-Type: application/json

Body:
{
  "resume_id": "uuid",
  "job_title": "Junior Front-End Developer",
  "company_name": "Tech Startup",
  "job_url": "https://www.linkedin.com/jobs/view/...",
  "source": "linkedin",
  "location": "Jakarta",
  "employment_type": "Full-time",
  "notes": "Found through Loker suggestion"
}

Response:
{
  "success": true,
  "data": {
    "saved_job": { ... }
  },
  "message": "Lowongan berhasil disimpan."
}
```

#### Update Saved Job
```
PATCH /api/saved-jobs/{savedJob}

Headers:
  Authorization: Bearer {token}
  Content-Type: application/json

Body:
{
  "application_status": "applied",
  "notes": "Submitted application on 2024-02-01"
}

Response:
{
  "success": true,
  "data": {
    "saved_job": { ... }
  },
  "message": "Lowongan berhasil diperbarui."
}
```

#### Delete Saved Job
```
DELETE /api/saved-jobs/{savedJob}

Headers:
  Authorization: Bearer {token}

Response:
{
  "success": true,
  "data": {},
  "message": "Lowongan berhasil dihapus."
}
```

---

## Security & Privacy

### Authentication & Authorization
- All endpoints require `auth:sanctum` middleware
- **Policy-based authorization** ensures users only access their own data
- **Resume ownership validation** in job discovery endpoints
- **Saved job ownership validation** in CRUD operations

### Data Protection
- **No external data scraping** - only generates search URLs
- **Resume data stays private** - never sent to third-party services
- **User consent implicit** - analysis happens on user request
- **No tracking pixels** or external analytics on job pages

### Input Validation
- **URL validation** for saved job links
- **XSS prevention** through Laravel's built-in sanitization
- **SQL injection protection** via Eloquent ORM
- **Array validation** for employment types and keywords

### Rate Limiting
- Current implementation: **No specific rate limits** (relies on existing AI rate limits)
- Recommended for production:
  - Resume analysis: 20 times/day for free users
  - Job search: 50 times/day for free users
  - No limits for Pro users

---

## Testing

### Manual Testing Checklist

#### Backend
- [x] Migrations run successfully
- [x] Models load correctly
- [x] Routes are registered
- [x] Controllers are accessible
- [x] Policies enforce ownership

#### Frontend
- [x] Loker page renders
- [x] Resume selector works
- [x] Analysis button triggers backend call
- [x] Preferences form saves data
- [x] Search suggestions display correctly
- [x] LinkedIn URLs open in new tab
- [x] Save job functionality works
- [x] Saved jobs page displays jobs
- [x] Status updates persist
- [x] Notes can be edited
- [x] Delete removes job
- [x] Sidebar navigation item appears

### Automated Testing

#### Backend Tests (Recommended)
```php
// tests/Feature/JobDiscoveryTest.php
- test_user_can_analyze_resume_for_jobs()
- test_user_cannot_analyze_other_users_resume()
- test_analysis_extracts_target_position()
- test_analysis_calculates_experience_level()
- test_user_can_save_preferences()
- test_user_can_update_preferences()
- test_preferences_are_unique_per_resume()

// tests/Feature/SavedJobTest.php
- test_user_can_save_job()
- test_user_can_list_saved_jobs()
- test_user_can_update_job_status()
- test_user_can_delete_saved_job()
- test_user_cannot_access_other_users_saved_jobs()
- test_saved_job_requires_valid_url()
```

#### Frontend Tests (Recommended)
```typescript
// components/loker/__tests__/ResumeSelector.test.tsx
// components/loker/__tests__/JobPreferencesForm.test.tsx
// components/loker/__tests__/SavedJobCard.test.tsx
```

---

## Known Limitations

### Current MVP Limitations

1. **No Direct LinkedIn API Integration**
   - Generates search URLs only
   - Cannot retrieve actual job listings
   - No real-time job data

2. **Manual Status Tracking**
   - Users must manually update application status
   - No automatic tracking from LinkedIn or company systems

3. **LinkedIn-Only**
   - Initial version only supports LinkedIn Jobs
   - Other job boards (Indeed, Glassdoor) not yet supported

4. **Basic Analysis**
   - No AI-powered job-resume compatibility scoring
   - No skill gap analysis with recommendations

5. **No Company Data**
   - Company information manually entered by user
   - No automatic company profile enrichment

6. **No Notifications**
   - No email alerts for new job matches
   - No application deadline reminders

### Technical Debt

1. **No rate limiting** on job discovery endpoints
2. **No caching** of analysis results
3. **No queue jobs** for heavy analysis (currently synchronous)
4. **No comprehensive test suite** (needs to be written)

---

## Future Enhancements

### Phase 2: Enhanced Job Discovery
- **Indeed integration** - Support for Indeed Jobs
- **Glassdoor integration** - Company reviews and salaries
- **JobStreet integration** - Regional job boards

### Phase 3: AI-Powered Matching
- **Compatibility scoring** - ML-based job-resume match percentage
- **Skill gap analysis** - Identify missing skills for target jobs
- **Resume optimization** - AI suggestions to improve match score

### Phase 4: Automation & Notifications
- **Email integration** - Auto-detect application confirmations
- **Status tracking** - Automatic status updates from emails
- **Job alerts** - Daily/weekly email with new matches
- **Deadline reminders** - Notifications for application deadlines

### Phase 5: Advanced Features
- **Interview prep** - AI-generated interview questions
- **Salary insights** - Salary range estimates
- **Career path visualization** - Progression suggestions
- **Networking recommendations** - LinkedIn connection suggestions
- **Application templates** - Cover letter templates per company

---

## Configuration

### Environment Variables

**No new environment variables required for MVP.**

Future enhancements may need:
```env
# LinkedIn API (if partnership secured)
LINKEDIN_CLIENT_ID=your-client-id
LINKEDIN_CLIENT_SECRET=your-client-secret

# Other job boards
INDEED_API_KEY=your-api-key
GLASSDOOR_PARTNER_ID=your-partner-id

# Feature flags
LOKER_ENABLED=true
LOKER_RATE_LIMIT_FREE=20
LOKER_RATE_LIMIT_PRO=unlimited
```

---

## Deployment

### Database Migration

```bash
cd backend
php artisan migrate
```

### Frontend Build

```bash
cd frontend
npm run build
```

### No Additional Services Required
- Uses existing Laravel queue worker
- No new cron jobs needed
- No external service dependencies

---

## Support & Troubleshooting

### Common Issues

**Issue: Resume analysis returns empty results**
- **Cause:** Resume lacks sufficient information
- **Solution:** Guide user to complete resume sections

**Issue: LinkedIn URLs not working**
- **Cause:** LinkedIn changed URL parameters
- **Solution:** Update `buildLinkedInSearchUrl()` method in `JobDiscoveryService`

**Issue: Saved jobs not persisting**
- **Cause:** Database migration not run
- **Solution:** Run `php artisan migrate`

**Issue: Authorization errors**
- **Cause:** Policy not registered
- **Solution:** Ensure `SavedJobPolicy` is mapped in `AuthServiceProvider`

---

## Changelog

### Version 1.0.0 (2024-02-01)
- Initial release of Loker feature
- Resume-based job analysis
- LinkedIn Jobs integration
- Saved jobs with status tracking
- Job search preferences management
- Responsive UI components

---

## Credits

**Developed for:** AlResumeBuilder
**Feature:** Loker - AI-Powered Job Discovery
**Tech Stack:** Laravel 12, Next.js 16, React 19, TypeScript, PostgreSQL
**AI Integration:** Google Gemini (future enhancement)

---

## License

Part of AlResumeBuilder project. See main project license.
