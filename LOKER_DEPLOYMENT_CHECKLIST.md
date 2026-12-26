# Loker Feature - Deployment Checklist

## Pre-Deployment Verification

### Code Review
- [ ] Review all 24 new files
- [ ] Check code quality and conventions
- [ ] Verify TypeScript types are correct
- [ ] Ensure proper error handling
- [ ] Confirm security implementations
- [ ] Check for hardcoded values or secrets

### Database
- [ ] Review migration files
- [ ] Confirm foreign key relationships
- [ ] Check index definitions
- [ ] Verify unique constraints
- [ ] Test rollback procedure

### Backend
- [ ] All routes registered correctly
- [ ] Controllers return proper JSON
- [ ] Services handle edge cases
- [ ] Policies enforce ownership
- [ ] Validation rules are comprehensive
- [ ] Error messages are user-friendly

### Frontend
- [ ] Components render without errors
- [ ] Forms validate input
- [ ] Loading states display properly
- [ ] Error states show helpful messages
- [ ] Empty states guide users
- [ ] Responsive design works on mobile
- [ ] Linting passes without errors
- [ ] No console.log statements in production code

---

## Staging Deployment

### Backend Deployment

#### 1. Backup Database
```bash
# Create backup before migration
pg_dump -h {host} -U {user} -d alresume > backup_$(date +%Y%m%d).sql
```
- [ ] Database backup created
- [ ] Backup stored securely

#### 2. Deploy Backend Code
```bash
cd backend
git pull origin main
composer install --no-dev --optimize-autoloader
```
- [ ] Code pulled successfully
- [ ] Dependencies installed
- [ ] No errors during install

#### 3. Run Migrations
```bash
php artisan migrate --force
```
Expected output:
```
INFO  Running migrations.  
2024_02_01_000001_create_job_search_preferences_table ✓
2024_02_01_000002_create_saved_jobs_table ✓
```
- [ ] Migrations ran successfully
- [ ] No error messages
- [ ] Tables created in database

#### 4. Clear Cache
```bash
php artisan config:cache
php artisan route:cache
php artisan view:cache
```
- [ ] Config cached
- [ ] Routes cached
- [ ] Views cached
- [ ] No errors

#### 5. Restart Queue Worker
```bash
# If using supervisor
sudo supervisorctl restart alresume-worker

# If manual
php artisan queue:restart
```
- [ ] Queue worker restarted
- [ ] Worker processing jobs

### Frontend Deployment

#### 1. Build Production Bundle
```bash
cd frontend
npm ci --production
npm run build
```
- [ ] Build completed successfully
- [ ] No TypeScript errors
- [ ] No build warnings
- [ ] Bundle size acceptable

#### 2. Deploy to Vercel
```bash
vercel --prod
```
Or via Git push (if auto-deploy enabled)
- [ ] Deployment successful
- [ ] Environment variables set
- [ ] Build logs clean

#### 3. Verify Deployment
```bash
curl https://your-app.vercel.app/loker
```
- [ ] Page loads successfully
- [ ] No 404 errors
- [ ] API calls working

---

## Post-Deployment Testing

### Smoke Tests (Critical Path)

#### Test 1: Page Loads
- [ ] Visit https://your-app.com/loker
- [ ] Page renders without errors
- [ ] Sidebar shows "Loker" menu item
- [ ] No console errors

#### Test 2: Resume Selection
- [ ] Resume selector displays user's resumes
- [ ] Can select different resume
- [ ] Resume details show correctly

#### Test 3: Resume Analysis
- [ ] Click "Analisis Resume" button
- [ ] Loading state appears
- [ ] Analysis completes successfully
- [ ] Preferences form displays with data
- [ ] Search suggestions appear

#### Test 4: Save Preferences
- [ ] Edit target position
- [ ] Change location
- [ ] Select employment types
- [ ] Click "Simpan Preferensi"
- [ ] Success message appears
- [ ] Data persists after page refresh

#### Test 5: LinkedIn Integration
- [ ] Click "Cari di LinkedIn" on suggestion
- [ ] LinkedIn opens in new tab
- [ ] URL parameters are correct
- [ ] Search results appear on LinkedIn

#### Test 6: Save Job
- [ ] Click "Simpan" on job suggestion
- [ ] Success confirmation appears
- [ ] Job appears in saved jobs preview
- [ ] Visit /loker/saved
- [ ] Saved job is listed

#### Test 7: Update Status
- [ ] Change application status dropdown
- [ ] Status updates immediately
- [ ] Status persists after refresh

#### Test 8: Edit Notes
- [ ] Click on notes area
- [ ] Add note text
- [ ] Click "Simpan"
- [ ] Notes persist after refresh

#### Test 9: Delete Job
- [ ] Click "Hapus" on saved job
- [ ] Job is removed from list
- [ ] Refresh page
- [ ] Job remains deleted

### Authorization Tests

#### Test 10: Resume Ownership
- [ ] User A creates resume
- [ ] User B tries to analyze User A's resume via API
- [ ] Expected: 403 Forbidden
- [ ] Actual: ___________

#### Test 11: Saved Job Ownership
- [ ] User A saves a job
- [ ] User B tries to access User A's saved job via API
- [ ] Expected: 403 Forbidden
- [ ] Actual: ___________

### Edge Cases

#### Test 12: Empty Resume
- [ ] Create resume with no data
- [ ] Try to analyze
- [ ] Expected: Analysis with minimal/null data, no errors
- [ ] Actual: ___________

#### Test 13: Resume Without Skills
- [ ] Create resume without skills
- [ ] Analyze resume
- [ ] Expected: Analysis completes, search suggestions may be limited
- [ ] Actual: ___________

#### Test 14: Invalid URL Save
- [ ] Try to save job with invalid URL
- [ ] Expected: Validation error
- [ ] Actual: ___________

#### Test 15: Long Job Title
- [ ] Try to save job with 300-character title
- [ ] Expected: Validation error
- [ ] Actual: ___________

---

## Performance Tests

### Response Time Benchmarks

#### Test 16: Resume Analysis
```bash
curl -X POST -H "Authorization: Bearer {token}" \
  https://your-api.com/api/resumes/{id}/jobs/analyze \
  -w "\nTime: %{time_total}s\n"
```
- [ ] Response time: _____ seconds
- [ ] Expected: < 2 seconds
- [ ] Pass/Fail: _____

#### Test 17: Save Job
```bash
curl -X POST -H "Authorization: Bearer {token}" \
  -H "Content-Type: application/json" \
  -d '{"job_title":"Test","job_url":"https://..."}' \
  https://your-api.com/api/saved-jobs \
  -w "\nTime: %{time_total}s\n"
```
- [ ] Response time: _____ seconds
- [ ] Expected: < 500ms
- [ ] Pass/Fail: _____

#### Test 18: Load Saved Jobs
```bash
curl -H "Authorization: Bearer {token}" \
  https://your-api.com/api/saved-jobs \
  -w "\nTime: %{time_total}s\n"
```
- [ ] Response time: _____ seconds
- [ ] Expected: < 500ms
- [ ] Pass/Fail: _____

---

## Monitoring Setup

### Error Tracking
- [ ] Sentry/Bugsnag configured
- [ ] Error alerts set up
- [ ] Test error reporting works

### Analytics
- [ ] Track "Resume Analyzed" event
- [ ] Track "Job Saved" event
- [ ] Track "Application Status Updated" event
- [ ] Track "LinkedIn Clicked" event

### Performance Monitoring
- [ ] API response time monitoring
- [ ] Database query performance
- [ ] Frontend page load time
- [ ] Set up alerts for slow responses

---

## Rollback Plan

### If Critical Issue Found

#### Option 1: Quick Fix
1. [ ] Identify and fix issue
2. [ ] Deploy hotfix to staging
3. [ ] Test fix
4. [ ] Deploy to production

#### Option 2: Feature Toggle
```php
// In .env
LOKER_ENABLED=false
```
1. [ ] Set LOKER_ENABLED=false
2. [ ] Clear config cache
3. [ ] Verify feature is disabled
4. [ ] Fix issue offline

#### Option 3: Database Rollback
```bash
php artisan migrate:rollback --step=2
```
1. [ ] Backup current data
2. [ ] Run rollback command
3. [ ] Verify app still works
4. [ ] Data preserved for later

**Warning:** Rollback will drop saved_jobs and job_search_preferences tables.

---

## User Communication

### Internal Team
- [ ] Notify team of deployment time
- [ ] Share testing instructions
- [ ] Assign testing responsibilities
- [ ] Schedule post-deployment review

### Beta Users (if applicable)
- [ ] Email beta users about new feature
- [ ] Provide user guide
- [ ] Request feedback
- [ ] Set up feedback collection form

### All Users (after validation)
- [ ] Prepare announcement
- [ ] Update help documentation
- [ ] Add feature to changelog
- [ ] Social media announcement (optional)

---

## Documentation Verification

- [ ] README.md updated
- [ ] API documentation complete
- [ ] User guide available
- [ ] Troubleshooting guide written
- [ ] Architecture diagrams included

---

## Security Checklist

- [ ] No secrets in code
- [ ] Environment variables properly set
- [ ] CORS configured correctly
- [ ] CSRF protection enabled
- [ ] SQL injection prevented (using ORM)
- [ ] XSS prevented (React auto-escaping)
- [ ] Authorization policies active
- [ ] Input validation comprehensive
- [ ] External URLs sanitized

---

## Final Sign-Off

### Technical Lead
- [ ] Code review approved
- [ ] Architecture sound
- [ ] Performance acceptable
- [ ] Security verified

**Signature:** _______________ **Date:** ___________

### Product Manager
- [ ] Features complete
- [ ] User experience polished
- [ ] Requirements met
- [ ] Ready for users

**Signature:** _______________ **Date:** ___________

### QA Engineer
- [ ] All tests passed
- [ ] Edge cases handled
- [ ] No critical bugs
- [ ] Performance within limits

**Signature:** _______________ **Date:** ___________

---

## Post-Deployment Monitoring (First 24 Hours)

### Hour 1
- [ ] Check error rates
- [ ] Monitor API response times
- [ ] Review user activity
- [ ] Check database load

### Hour 6
- [ ] Review error logs
- [ ] Check feature usage stats
- [ ] Monitor performance metrics
- [ ] User feedback review

### Hour 24
- [ ] Analyze usage patterns
- [ ] Review all error reports
- [ ] Check performance trends
- [ ] Collect user feedback

### Week 1
- [ ] Usage statistics report
- [ ] Performance review
- [ ] Bug fixes prioritized
- [ ] User feedback analyzed

---

## Success Metrics (Track for 7 Days)

| Metric | Target | Actual |
|--------|--------|--------|
| Feature adoption rate | >20% of active users | ___% |
| Resume analysis success rate | >95% | ___% |
| Jobs saved per user (avg) | >2 jobs | ___ jobs |
| LinkedIn click-through rate | >40% | ___% |
| Application status updates | >50% of saved jobs | ___% |
| Error rate | <1% | ___% |
| API response time (p95) | <1s | ___s |
| Page load time (p95) | <2s | ___s |

---

## Issues Log

### Critical Issues (Block Production)
1. Issue: __________________________________________________
   Status: ☐ Open ☐ In Progress ☐ Resolved
   Owner: _______________ ETA: ___________

### Major Issues (Fix within 24h)
1. Issue: __________________________________________________
   Status: ☐ Open ☐ In Progress ☐ Resolved
   Owner: _______________ ETA: ___________

### Minor Issues (Fix next sprint)
1. Issue: __________________________________________________
   Status: ☐ Open ☐ In Progress ☐ Resolved
   Owner: _______________ ETA: ___________

---

## Lessons Learned (Post-Deployment)

### What Went Well
1. _______________________________________________________
2. _______________________________________________________
3. _______________________________________________________

### What Could Be Improved
1. _______________________________________________________
2. _______________________________________________________
3. _______________________________________________________

### Action Items for Next Deployment
1. _______________________________________________________
2. _______________________________________________________
3. _______________________________________________________

---

## Deployment Status

| Environment | Status | Date | Version | Deployed By |
|-------------|--------|------|---------|-------------|
| Local Dev   | ✅     | ______ | v1.0.0  | __________ |
| Staging     | ☐      | ______ | v1.0.0  | __________ |
| Production  | ☐      | ______ | v1.0.0  | __________ |

**Current Status:** ☐ Planning ☐ Testing ☐ Staging ☐ Production ☐ Complete

---

**Next Review Date:** ___________  
**Deployment Lead:** ___________  
**Contact for Issues:** ___________

---

*This checklist should be completed and signed off before deploying to production.*
