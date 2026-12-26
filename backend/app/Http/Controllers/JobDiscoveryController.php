<?php

namespace App\Http\Controllers;

use App\Models\Resume;
use App\Services\JobDiscoveryService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class JobDiscoveryController extends Controller
{
    public function __construct(private readonly JobDiscoveryService $jobDiscoveryService) {}

    /**
     * Analyze a resume and extract job search parameters.
     *
     * POST /api/resumes/{resume}/jobs/analyze
     * → 200 { success: true, data: { analysis: {...} } }
     */
    public function analyzeResume(Request $request, Resume $resume): JsonResponse
    {
        $this->authorize('view', $resume);

        $analysis = $this->jobDiscoveryService->analyzeResumeForJobs($resume);

        return response()->json([
            'success' => true,
            'data' => [
                'analysis' => $analysis,
            ],
            'message' => 'Resume berhasil dianalisis untuk pencarian kerja.',
        ]);
    }

    /**
     * Get job search preferences for a resume.
     *
     * GET /api/resumes/{resume}/jobs/preferences
     * → 200 { success: true, data: { preferences: {...} | null } }
     */
    public function getPreferences(Request $request, Resume $resume): JsonResponse
    {
        $this->authorize('view', $resume);

        $preferences = $this->jobDiscoveryService->getPreferences($resume);

        return response()->json([
            'success' => true,
            'data' => [
                'preferences' => $preferences,
            ],
            'message' => 'Preferensi pencarian berhasil diambil.',
        ]);
    }

    /**
     * Save or update job search preferences for a resume.
     *
     * PUT /api/resumes/{resume}/jobs/preferences
     * Body: target_position, preferred_location, employment_types, experience_level, search_keywords
     * → 200 { success: true, data: { preferences: {...} } }
     */
    public function updatePreferences(Request $request, Resume $resume): JsonResponse
    {
        $this->authorize('update', $resume);

        $validated = $request->validate([
            'target_position' => ['nullable', 'string', 'max:255'],
            'preferred_location' => ['nullable', 'string', 'max:255'],
            'employment_types' => ['nullable', 'array'],
            'employment_types.*' => ['string'],
            'experience_level' => ['nullable', 'string', 'max:50'],
            'search_keywords' => ['nullable', 'array'],
            'search_keywords.*' => ['string'],
        ]);

        $preferences = $this->jobDiscoveryService->savePreferences($resume, $validated);

        return response()->json([
            'success' => true,
            'data' => [
                'preferences' => $preferences,
            ],
            'message' => 'Preferensi pencarian berhasil disimpan.',
        ]);
    }

    /**
     * Get job search results (generates LinkedIn search URLs).
     *
     * GET /api/resumes/{resume}/jobs/search
     * → 200 { success: true, data: { suggestions: [...] } }
     */
    public function searchJobs(Request $request, Resume $resume): JsonResponse
    {
        $this->authorize('view', $resume);

        // Get preferences or generate from resume analysis
        $preferences = $this->jobDiscoveryService->getPreferences($resume);

        if ($preferences && $preferences->search_keywords) {
            // Use saved preferences
            $keywords = $preferences->search_keywords;
            $location = $preferences->preferred_location;
        } else {
            // Fall back to resume analysis
            $analysis = $this->jobDiscoveryService->analyzeResumeForJobs($resume);
            $keywords = $analysis['search_keywords'] ?? [];
            $location = $analysis['preferred_location'] ?? null;
        }

        // Generate search suggestions
        $suggestions = [];
        foreach ($keywords as $keyword) {
            $suggestions[] = [
                'title' => $keyword,
                'linkedin_url' => $this->buildLinkedInUrl($keyword, $location),
            ];
        }

        return response()->json([
            'success' => true,
            'data' => [
                'suggestions' => $suggestions,
            ],
            'message' => 'Saran pencarian berhasil dibuat.',
        ]);
    }

    /**
     * Helper to build LinkedIn search URL.
     */
    private function buildLinkedInUrl(string $keyword, ?string $location): string
    {
        $params = [
            'keywords' => $keyword,
            'location' => $location ?? 'Indonesia',
            'f_TPR' => 'r604800',
        ];

        return 'https://www.linkedin.com/jobs/search/?' . http_build_query($params);
    }
}
