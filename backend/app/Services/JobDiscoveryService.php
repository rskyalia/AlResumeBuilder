<?php

namespace App\Services;

use App\Models\JobSearchPreference;
use App\Models\Resume;

class JobDiscoveryService
{
    /**
     * Analyze a resume and extract job search parameters.
     *
     * This method examines the resume's content (education, experience, skills)
     * and generates relevant job search information without fabricating data.
     */
    public function analyzeResumeForJobs(Resume $resume): array
    {
        $resume->loadMissing(['education', 'experience', 'skills', 'projects', 'certificates']);

        // Extract target position from resume title or most recent experience
        $targetPosition = $this->extractTargetPosition($resume);

        // Extract all skills
        $skills = $resume->skills->pluck('name')->toArray();

        // Determine experience level based on experience entries
        $experienceLevel = $this->determineExperienceLevel($resume);

        // Extract location preference from address field
        $preferredLocation = $this->extractLocation($resume);

        // Infer likely employment types (default to common preferences)
        $employmentTypes = ['Full-time', 'Remote'];

        // Generate search keywords based on position and skills
        $searchKeywords = $this->generateSearchKeywords($targetPosition, $skills, $experienceLevel);

        // Build search suggestions with LinkedIn URLs
        $searchSuggestions = $this->buildSearchSuggestions(
            $searchKeywords,
            $skills,
            $preferredLocation,
        );

        return [
            'target_position' => $targetPosition,
            'skills' => $skills,
            'experience_level' => $experienceLevel,
            'preferred_location' => $preferredLocation,
            'employment_types' => $employmentTypes,
            'search_keywords' => $searchKeywords,
            'search_suggestions' => $searchSuggestions,
        ];
    }

    /**
     * Extract target position from resume.
     *
     * Priority:
     * 1. Resume title (if it looks like a job position)
     * 2. Most recent experience position
     * 3. null if unable to determine
     */
    private function extractTargetPosition(Resume $resume): ?string
    {
        // Check if resume title looks like a job position (not generic like "My Resume")
        $title = trim($resume->title ?? '');
        $genericTitles = ['resume', 'cv', 'my resume', 'my cv', 'untitled resume', 'untitled'];

        if ($title && ! in_array(strtolower($title), $genericTitles)) {
            return $title;
        }

        // Fall back to most recent experience position
        $latestExperience = $resume->experience
            ->sortByDesc('start_date')
            ->first();

        return $latestExperience?->position;
    }

    /**
     * Determine experience level based on work experience.
     *
     * Logic:
     * - No experience → 'Internship' or 'Entry-level'
     * - 0-2 years → 'Entry-level'
     * - 2-5 years → 'Junior' or 'Mid-level'
     * - 5+ years → 'Senior'
     */
    private function determineExperienceLevel(Resume $resume): string
    {
        $experiences = $resume->experience;

        if ($experiences->isEmpty()) {
            return 'Entry-level';
        }

        // Calculate total months of experience
        $totalMonths = 0;

        foreach ($experiences as $exp) {
            $startDate = new \DateTime($exp->start_date);
            $endDate = $exp->end_date ? new \DateTime($exp->end_date) : new \DateTime;

            $interval = $startDate->diff($endDate);
            $totalMonths += ($interval->y * 12) + $interval->m;
        }

        $totalYears = $totalMonths / 12;

        if ($totalYears < 1) {
            return 'Entry-level';
        } elseif ($totalYears < 3) {
            return 'Junior';
        } elseif ($totalYears < 5) {
            return 'Mid-level';
        } else {
            return 'Senior';
        }
    }

    /**
     * Extract location from resume address field.
     */
    private function extractLocation(Resume $resume): ?string
    {
        $address = trim($resume->address ?? '');

        if (! $address) {
            return null;
        }

        // Try to extract city name (simple approach: take first part before comma)
        $parts = explode(',', $address);
        $city = trim($parts[0] ?? '');

        return $city ?: null;
    }

    /**
     * Generate search keywords based on position and skills.
     *
     * Creates variations of job titles that are relevant for the candidate.
     */
    private function generateSearchKeywords(
        ?string $targetPosition,
        array $skills,
        string $experienceLevel,
    ): array {
        $keywords = [];

        if (! $targetPosition) {
            return $keywords;
        }

        // Add the main position
        $keywords[] = $targetPosition;

        // Add experience-level variation
        $levelPrefix = match ($experienceLevel) {
            'Entry-level', 'Internship' => 'Junior',
            'Junior' => 'Junior',
            'Mid-level' => 'Mid-Level',
            'Senior' => 'Senior',
            default => '',
        };

        if ($levelPrefix && ! str_contains(strtolower($targetPosition), strtolower($levelPrefix))) {
            $keywords[] = "$levelPrefix $targetPosition";
        }

        // Add skill-based variations (limit to top 3 relevant skills)
        $topSkills = array_slice($skills, 0, 3);
        foreach ($topSkills as $skill) {
            // Only add if skill is likely a job-relevant technology (not soft skill)
            if (strlen($skill) > 2 && ! $this->isSoftSkill($skill)) {
                $keywords[] = "$skill Developer";
            }
        }

        // Remove duplicates and limit to 5 keywords
        $keywords = array_unique($keywords);

        return array_slice($keywords, 0, 5);
    }

    /**
     * Check if a skill is a soft skill (not a technical skill).
     */
    private function isSoftSkill(string $skill): bool
    {
        $softSkillKeywords = [
            'communication',
            'teamwork',
            'leadership',
            'problem solving',
            'critical thinking',
            'time management',
            'adaptability',
            'collaboration',
        ];

        $skillLower = strtolower($skill);

        foreach ($softSkillKeywords as $keyword) {
            if (str_contains($skillLower, $keyword)) {
                return true;
            }
        }

        return false;
    }

    /**
     * Build search suggestions with LinkedIn URLs.
     */
    private function buildSearchSuggestions(
        array $keywords,
        array $skills,
        ?string $location,
    ): array {
        $suggestions = [];

        foreach ($keywords as $keyword) {
            $linkedInUrl = $this->buildLinkedInSearchUrl($keyword, $location);

            // Calculate a simple relevance score (placeholder logic)
            $matchedSkills = $this->findMatchedSkills($keyword, $skills);
            $relevanceScore = min(100, 60 + (count($matchedSkills) * 10));

            $suggestions[] = [
                'title' => $keyword,
                'linkedin_url' => $linkedInUrl,
                'relevance_score' => $relevanceScore,
                'matched_skills' => $matchedSkills,
            ];
        }

        return $suggestions;
    }

    /**
     * Generate a LinkedIn Jobs search URL.
     */
    private function buildLinkedInSearchUrl(string $keyword, ?string $location = null): string
    {
        $params = [
            'keywords' => $keyword,
            'location' => $location ?? 'Indonesia',
            'f_TPR' => 'r604800', // Past week
            'position' => '1',
            'pageNum' => '0',
        ];

        return 'https://www.linkedin.com/jobs/search/?' . http_build_query($params);
    }

    /**
     * Find skills mentioned in the keyword.
     */
    private function findMatchedSkills(string $keyword, array $skills): array
    {
        $matched = [];
        $keywordLower = strtolower($keyword);

        foreach ($skills as $skill) {
            if (str_contains($keywordLower, strtolower($skill))) {
                $matched[] = $skill;
            }
        }

        return array_slice($matched, 0, 5); // Limit to 5 skills
    }

    /**
     * Save or update job search preferences for a resume.
     */
    public function savePreferences(Resume $resume, array $data): JobSearchPreference
    {
        return JobSearchPreference::updateOrCreate(
            [
                'user_id' => $resume->user_id,
                'resume_id' => $resume->id,
            ],
            [
                'target_position' => $data['target_position'] ?? null,
                'preferred_location' => $data['preferred_location'] ?? null,
                'employment_types' => $data['employment_types'] ?? [],
                'experience_level' => $data['experience_level'] ?? null,
                'search_keywords' => $data['search_keywords'] ?? [],
            ],
        );
    }

    /**
     * Get job search preferences for a resume.
     */
    public function getPreferences(Resume $resume): ?JobSearchPreference
    {
        return JobSearchPreference::where('user_id', $resume->user_id)
            ->where('resume_id', $resume->id)
            ->first();
    }
}
