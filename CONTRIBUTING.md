# Contributing to AlResumeBuilder

Terima kasih atas minat Anda untuk berkontribusi ke AlResumeBuilder! 🎉

## Table of Contents

- [Code of Conduct](#code-of-conduct)
- [Getting Started](#getting-started)
- [Development Setup](#development-setup)
- [Project Structure](#project-structure)
- [Coding Standards](#coding-standards)
- [Making Changes](#making-changes)
- [Testing](#testing)
- [Submitting Changes](#submitting-changes)
- [Documentation](#documentation)

---

## Code of Conduct

Dengan berpartisipasi dalam project ini, Anda setuju untuk menjaga lingkungan yang:
- ✅ Respectful dan professional
- ✅ Welcoming kepada semua kontributor
- ✅ Fokus pada isu teknis
- ✅ Constructive dalam feedback

---

## Getting Started

### Prerequisites

Pastikan Anda sudah install:
- PHP 8.2+
- Composer 2.x
- Node.js 20+
- PostgreSQL 15+
- Git

### Fork & Clone

```bash
# Fork repository di GitHub
# Clone fork Anda
git clone https://github.com/YOUR_USERNAME/AlResumeBuilder.git
cd AlResumeBuilder

# Add upstream remote
git remote add upstream https://github.com/rskyalia/AlResumeBuilder.git
```

---

## Development Setup

### Backend Setup

```bash
cd backend

# Copy environment file
cp .env.example .env

# Install dependencies
composer install

# Generate key
php artisan key:generate

# Setup database (edit .env first)
php artisan migrate --seed

# Run development server
php artisan serve

# In separate terminal, run queue worker
php artisan queue:work
```

### Frontend Setup

```bash
cd frontend

# Install dependencies
npm install

# Copy environment
cp .env.local.example .env.local

# Run development server
npm run dev
```

### Access Application

- Frontend: http://localhost:3000
- Backend API: http://localhost:8000

---

## Project Structure

```
AlResumeBuilder/
├── backend/              # Laravel 12 API
│   ├── app/
│   │   ├── Http/Controllers/
│   │   ├── Models/
│   │   ├── Services/
│   │   └── Policies/
│   ├── database/
│   │   └── migrations/
│   ├── routes/
│   │   └── api.php
│   └── tests/
│
├── frontend/             # Next.js 16 app
│   ├── src/
│   │   ├── app/         # Pages (App Router)
│   │   ├── components/  # React components
│   │   ├── hooks/       # Custom hooks
│   │   ├── lib/         # Utilities
│   │   └── types/       # TypeScript types
│   └── public/
│
└── docs/                 # Documentation
```

---

## Coding Standards

### Backend (PHP/Laravel)

#### PSR-12 Compliance
```php
<?php

namespace App\Services;

class MyService
{
    public function myMethod(): string
    {
        return 'value';
    }
}
```

#### Naming Conventions
- **Classes:** PascalCase (`UserController`, `ResumeService`)
- **Methods:** camelCase (`getUserResumes`, `createJob`)
- **Variables:** camelCase (`$userId`, `$jobTitle`)
- **Constants:** UPPER_SNAKE_CASE (`MAX_RETRIES`)

#### Laravel Best Practices
- Use Eloquent ORM (no raw SQL)
- Use policies for authorization
- Use service classes for business logic
- Use form requests for validation
- Use resource collections for API responses

#### Example Controller
```php
class JobDiscoveryController extends Controller
{
    public function __construct(
        private readonly JobDiscoveryService $jobDiscoveryService
    ) {}

    public function analyzeResume(Request $request, Resume $resume): JsonResponse
    {
        $this->authorize('view', $resume);
        
        $analysis = $this->jobDiscoveryService->analyzeResumeForJobs($resume);
        
        return response()->json([
            'success' => true,
            'data' => ['analysis' => $analysis],
            'message' => 'Resume berhasil dianalisis.',
        ]);
    }
}
```

### Frontend (TypeScript/React)

#### TypeScript Strict Mode
```typescript
// Use explicit types
interface JobSearchPreference {
  id: string;
  target_position: string | null;
  // ...
}

// Avoid 'any'
function processJob(job: SavedJob): void {
  // implementation
}
```

#### Component Conventions
```typescript
// Use 'use client' for client components
'use client';

// Named exports for components
export function JobCard({ job }: { job: SavedJob }) {
  return (
    <div className="rounded-lg border p-4">
      {/* component content */}
    </div>
  );
}
```

#### Naming Conventions
- **Components:** PascalCase (`JobCard`, `ResumeSelector`)
- **Files:** kebab-case for pages, PascalCase for components
- **Hooks:** camelCase with 'use' prefix (`useJobDiscovery`)
- **Constants:** UPPER_SNAKE_CASE (`API_BASE_URL`)

#### Hooks Best Practices
```typescript
export function useJobDiscovery() {
  const [isLoading, setIsLoading] = useState(false);
  
  const analyzeResume = useCallback(async (id: string) => {
    setIsLoading(true);
    try {
      // implementation
    } finally {
      setIsLoading(false);
    }
  }, []);
  
  return { analyzeResume, isLoading };
}
```

#### Tailwind CSS Guidelines
- Use utility classes
- Group related classes logically
- Use consistent spacing (p-4, p-6, p-8)
- Prefer semantic color names from theme
- Use responsive prefixes (sm:, md:, lg:)

```tsx
<div className="flex items-center gap-4 rounded-lg border-2 bg-card p-6 shadow-md hover:shadow-lg transition-shadow">
  {/* content */}
</div>
```

---

## Making Changes

### Branching Strategy

```bash
# Create feature branch from main
git checkout -b feature/your-feature-name

# Examples:
# feature/job-alerts
# feature/indeed-integration
# bugfix/sidebar-layout
# docs/update-readme
```

### Commit Messages

Follow Conventional Commits:

```
<type>(<scope>): <subject>

<body>

<footer>
```

**Types:**
- `feat`: New feature
- `fix`: Bug fix
- `docs`: Documentation only
- `style`: Code style (formatting, no logic change)
- `refactor`: Code refactoring
- `test`: Adding tests
- `chore`: Maintenance tasks

**Examples:**
```bash
feat(loker): add LinkedIn Jobs integration

Implement job search URL generation and saved jobs tracking.
Includes database migrations and API endpoints.

Closes #123

---

fix(sidebar): correct navigation active state

Update path matching logic to properly highlight active menu items
when user is on Loker pages.

---

docs(loker): add quick start guide

Create comprehensive user guide for Loker feature with
step-by-step instructions and common workflows.
```

### Code Changes Checklist

Before committing:

- [ ] Code follows project style guide
- [ ] No linting errors (`npm run lint` / `php artisan test`)
- [ ] Added tests for new features
- [ ] Updated documentation if needed
- [ ] Tested manually in browser
- [ ] No console.log or dd() left in code
- [ ] Environment variables documented if added

---

## Testing

### Backend Tests

```bash
cd backend

# Run all tests
php artisan test

# Run specific test file
php artisan test tests/Feature/JobDiscoveryTest.php

# Run with coverage
php artisan test --coverage
```

#### Writing Tests

```php
// tests/Feature/JobDiscoveryTest.php
class JobDiscoveryTest extends TestCase
{
    use RefreshDatabase;
    
    public function test_user_can_analyze_resume_for_jobs(): void
    {
        $user = User::factory()->create();
        $resume = Resume::factory()->create(['user_id' => $user->id]);
        
        $response = $this->actingAs($user)
            ->postJson("/api/resumes/{$resume->id}/jobs/analyze");
        
        $response->assertStatus(200)
            ->assertJsonStructure([
                'success',
                'data' => [
                    'analysis' => [
                        'target_position',
                        'skills',
                        'experience_level',
                    ]
                ]
            ]);
    }
}
```

### Frontend Tests

```bash
cd frontend

# Run tests
npm test

# Run with watch mode
npm run test:watch

# Run with coverage
npm test -- --coverage
```

#### Writing Component Tests

```typescript
// components/__tests__/JobCard.test.tsx
import { render, screen } from '@testing-library/react';
import { JobCard } from '../JobCard';

describe('JobCard', () => {
  it('renders job title', () => {
    const job = {
      id: '1',
      job_title: 'Frontend Developer',
      // ... other fields
    };
    
    render(<JobCard job={job} />);
    
    expect(screen.getByText('Frontend Developer')).toBeInTheDocument();
  });
});
```

### Manual Testing

Test checklist for new features:

1. **Functionality**
   - [ ] Feature works as expected
   - [ ] Edge cases handled
   - [ ] Error states display properly

2. **UI/UX**
   - [ ] Responsive on mobile/tablet/desktop
   - [ ] Hover states work
   - [ ] Loading states shown
   - [ ] Keyboard navigation works

3. **Performance**
   - [ ] No unnecessary re-renders
   - [ ] API calls optimized
   - [ ] Images optimized

4. **Accessibility**
   - [ ] ARIA labels where needed
   - [ ] Keyboard accessible
   - [ ] Color contrast meets WCAG AA

---

## Submitting Changes

### Pull Request Process

1. **Update Your Branch**
   ```bash
   git fetch upstream
   git rebase upstream/main
   ```

2. **Push to Your Fork**
   ```bash
   git push origin feature/your-feature-name
   ```

3. **Create Pull Request**
   - Go to GitHub repository
   - Click "New Pull Request"
   - Select your branch
   - Fill in PR template

### PR Template

```markdown
## Description
Brief description of changes

## Type of Change
- [ ] Bug fix
- [ ] New feature
- [ ] Breaking change
- [ ] Documentation update

## Testing
- [ ] Manual testing completed
- [ ] Unit tests added/updated
- [ ] All tests passing

## Screenshots (if applicable)
Add screenshots here

## Checklist
- [ ] Code follows style guidelines
- [ ] Self-review completed
- [ ] Comments added for complex code
- [ ] Documentation updated
- [ ] No new warnings generated
```

### Review Process

1. Automated checks run (linting, tests)
2. Code review by maintainers
3. Address feedback
4. Approval and merge

---

## Documentation

### When to Update Docs

Update documentation when:
- Adding new features
- Changing API endpoints
- Modifying configuration
- Updating dependencies
- Fixing bugs that affect usage

### Documentation Files

- **README.md** - Project overview, setup instructions
- **CHANGELOG.md** - Version history and changes
- **API documentation** - Endpoint specifications
- **Feature docs** - Detailed feature documentation
- **Architecture docs** - System design diagrams

### Writing Documentation

Good documentation is:
- ✅ Clear and concise
- ✅ Has examples
- ✅ Up-to-date
- ✅ Well-structured
- ✅ Accessible to beginners

---

## Feature Development Guide

### Adding a New Feature

#### 1. Planning Phase
- [ ] Discuss feature in issues/discussions
- [ ] Get approval from maintainers
- [ ] Create implementation plan
- [ ] Design database schema if needed
- [ ] Design API endpoints
- [ ] Create mockups for UI

#### 2. Backend Development
- [ ] Create migration files
- [ ] Create models with relationships
- [ ] Create service classes
- [ ] Create controllers
- [ ] Create policies
- [ ] Add routes
- [ ] Write tests

#### 3. Frontend Development
- [ ] Create TypeScript types
- [ ] Create API hooks
- [ ] Create components
- [ ] Create pages
- [ ] Add navigation
- [ ] Write tests

#### 4. Integration
- [ ] Test backend + frontend together
- [ ] Fix integration issues
- [ ] Optimize performance
- [ ] Add error handling

#### 5. Documentation
- [ ] Write user guide
- [ ] Update API docs
- [ ] Add code comments
- [ ] Update README if needed

#### 6. Review & Polish
- [ ] Code review
- [ ] UI/UX review
- [ ] Security review
- [ ] Performance review

---

## Common Tasks

### Adding a New API Endpoint

1. **Create Route**
   ```php
   // routes/api.php
   Route::post('/my-endpoint', [MyController::class, 'myMethod']);
   ```

2. **Create Controller Method**
   ```php
   public function myMethod(Request $request): JsonResponse
   {
       $validated = $request->validate([
           'field' => 'required|string',
       ]);
       
       // Process request
       
       return response()->json([
           'success' => true,
           'data' => $result,
       ]);
   }
   ```

3. **Add Frontend Hook**
   ```typescript
   const myMethod = useCallback(async (data: MyData) => {
     const response = await apiClient.post('/api/my-endpoint', data);
     return response.data;
   }, []);
   ```

### Adding a New Page

1. **Create Page File**
   ```tsx
   // frontend/src/app/dashboard/my-page/page.tsx
   'use client';
   
   export default function MyPage() {
     return (
       <div>
         {/* page content */}
       </div>
     );
   }
   ```

2. **Add to Sidebar**
   ```tsx
   <Link href="/dashboard/my-page">
     My Page
   </Link>
   ```

---

## Getting Help

### Resources
- 📚 [Laravel Documentation](https://laravel.com/docs)
- 📚 [Next.js Documentation](https://nextjs.org/docs)
- 📚 [React Documentation](https://react.dev)
- 📚 Project documentation in `/docs` folder

### Communication
- 💬 GitHub Discussions for questions
- 🐛 GitHub Issues for bug reports
- 📧 Email for sensitive matters

---

## Recognition

Contributors will be:
- Listed in CONTRIBUTORS.md
- Mentioned in release notes
- Credited in documentation

Thank you for contributing to AlResumeBuilder! 🙏

---

*Last Updated: February 1, 2024*
