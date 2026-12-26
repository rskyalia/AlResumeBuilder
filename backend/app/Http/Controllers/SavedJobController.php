<?php

namespace App\Http\Controllers;

use App\Models\SavedJob;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Validator;
use Illuminate\Validation\Rule;

class SavedJobController extends Controller
{
    /**
     * List all saved jobs for the authenticated user.
     *
     * GET /api/saved-jobs
     * Query params: status (optional filter), resume_id (optional filter)
     * → 200 { success: true, data: { saved_jobs: [...] } }
     */
    public function index(Request $request): JsonResponse
    {
        $query = SavedJob::where('user_id', $request->user()->id)
            ->with('resume:id,title')
            ->orderByDesc('saved_at');

        // Filter by application status
        if ($request->has('status')) {
            $query->where('application_status', $request->input('status'));
        }

        // Filter by resume
        if ($request->has('resume_id')) {
            $query->where('resume_id', $request->input('resume_id'));
        }

        $savedJobs = $query->get();

        return response()->json([
            'success' => true,
            'data' => [
                'saved_jobs' => $savedJobs,
            ],
            'message' => 'Daftar lowongan tersimpan berhasil diambil.',
        ]);
    }

    /**
     * Save a new job.
     *
     * POST /api/saved-jobs
     * Body: job_title, company_name, job_url, source, location, employment_type, notes, resume_id
     * → 201 { success: true, data: { saved_job: {...} } }
     */
    public function store(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'resume_id' => ['nullable', 'uuid', 'exists:resumes,id'],
            'job_title' => ['required', 'string', 'max:255'],
            'company_name' => ['nullable', 'string', 'max:255'],
            'job_url' => ['required', 'url', 'max:2000'],
            'source' => ['nullable', 'string', 'max:50'],
            'location' => ['nullable', 'string', 'max:255'],
            'employment_type' => ['nullable', 'string', 'max:50'],
            'notes' => ['nullable', 'string', 'max:5000'],
        ]);

        // Validate resume ownership if resume_id is provided
        if (isset($validated['resume_id'])) {
            $resume = \App\Models\Resume::find($validated['resume_id']);
            if ($resume && $resume->user_id !== $request->user()->id) {
                return response()->json([
                    'success' => false,
                    'message' => 'Anda tidak memiliki akses ke resume ini.',
                ], 403);
            }
        }

        $savedJob = SavedJob::create([
            'user_id' => $request->user()->id,
            'resume_id' => $validated['resume_id'] ?? null,
            'job_title' => $validated['job_title'],
            'company_name' => $validated['company_name'] ?? null,
            'job_url' => $validated['job_url'],
            'source' => $validated['source'] ?? 'linkedin',
            'location' => $validated['location'] ?? null,
            'employment_type' => $validated['employment_type'] ?? null,
            'notes' => $validated['notes'] ?? null,
            'application_status' => 'interested',
        ]);

        return response()->json([
            'success' => true,
            'data' => [
                'saved_job' => $savedJob->load('resume:id,title'),
            ],
            'message' => 'Lowongan berhasil disimpan.',
        ], 201);
    }

    /**
     * Get a single saved job.
     *
     * GET /api/saved-jobs/{savedJob}
     * → 200 { success: true, data: { saved_job: {...} } }
     */
    public function show(Request $request, SavedJob $savedJob): JsonResponse
    {
        $this->authorize('view', $savedJob);

        $savedJob->load('resume:id,title');

        return response()->json([
            'success' => true,
            'data' => [
                'saved_job' => $savedJob,
            ],
            'message' => 'Detail lowongan berhasil diambil.',
        ]);
    }

    /**
     * Update a saved job (notes, status, etc).
     *
     * PATCH /api/saved-jobs/{savedJob}
     * Body: notes, application_status, company_name, location, employment_type
     * → 200 { success: true, data: { saved_job: {...} } }
     */
    public function update(Request $request, SavedJob $savedJob): JsonResponse
    {
        $this->authorize('update', $savedJob);

        $validated = $request->validate([
            'notes' => ['nullable', 'string', 'max:5000'],
            'application_status' => [
                'nullable',
                Rule::in(['interested', 'preparing', 'applied', 'interview', 'rejected', 'accepted']),
            ],
            'company_name' => ['nullable', 'string', 'max:255'],
            'location' => ['nullable', 'string', 'max:255'],
            'employment_type' => ['nullable', 'string', 'max:50'],
        ]);

        $savedJob->update($validated);

        return response()->json([
            'success' => true,
            'data' => [
                'saved_job' => $savedJob->fresh()->load('resume:id,title'),
            ],
            'message' => 'Lowongan berhasil diperbarui.',
        ]);
    }

    /**
     * Delete a saved job.
     *
     * DELETE /api/saved-jobs/{savedJob}
     * → 200 { success: true }
     */
    public function destroy(Request $request, SavedJob $savedJob): JsonResponse
    {
        $this->authorize('delete', $savedJob);

        $savedJob->delete();

        return response()->json([
            'success' => true,
            'data' => [],
            'message' => 'Lowongan berhasil dihapus.',
        ]);
    }
}
