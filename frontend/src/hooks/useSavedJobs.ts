'use client';

import { useState, useEffect, useCallback } from 'react';
import apiClient from '@/lib/api-client';
import type { ApiResponse } from '@/types/api';
import type { SavedJob } from '@/types/job';

/**
 * useSavedJobs — manages saved job operations.
 *
 * Exposes:
 *   - savedJobs         — array of saved jobs
 *   - isLoading         — loading state
 *   - fetchSavedJobs    — refresh the list
 *   - saveJob           — save a new job
 *   - updateJob         — update job details or status
 *   - deleteJob         — delete a saved job
 */
export function useSavedJobs(filters?: { status?: string; resumeId?: string }) {
  const [savedJobs, setSavedJobs] = useState<SavedJob[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // ── Fetch saved jobs ──────────────────────────────────────────────────────

  const fetchSavedJobs = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    try {
      const params = new URLSearchParams();
      if (filters?.status) params.append('status', filters.status);
      if (filters?.resumeId) params.append('resume_id', filters.resumeId);

      const { data: envelope } = await apiClient.get<
        ApiResponse<{ saved_jobs: SavedJob[] }>
      >(`/api/saved-jobs?${params.toString()}`);

      setSavedJobs(envelope.data.saved_jobs ?? []);
    } catch (err: unknown) {
      const message =
        err instanceof Error ? err.message : 'Gagal memuat lowongan tersimpan.';
      setError(message);
    } finally {
      setIsLoading(false);
    }
  }, [filters?.status, filters?.resumeId]);

  useEffect(() => {
    fetchSavedJobs();
  }, [fetchSavedJobs]);

  // ── Save a job ────────────────────────────────────────────────────────────

  const saveJob = useCallback(
    async (jobData: {
      resume_id?: string;
      job_title: string;
      company_name?: string;
      job_url: string;
      source?: string;
      location?: string;
      employment_type?: string;
      notes?: string;
    }): Promise<SavedJob | null> => {
      setError(null);
      try {
        const { data: envelope } = await apiClient.post<
          ApiResponse<{ saved_job: SavedJob }>
        >('/api/saved-jobs', jobData);

        const newJob = envelope.data.saved_job;
        setSavedJobs((prev) => [newJob, ...prev]);
        return newJob;
      } catch (err: unknown) {
        const message =
          err instanceof Error ? err.message : 'Gagal menyimpan lowongan.';
        setError(message);
        return null;
      }
    },
    [],
  );

  // ── Update a job ──────────────────────────────────────────────────────────

  const updateJob = useCallback(
    async (
      jobId: string,
      updates: Partial<SavedJob>,
    ): Promise<SavedJob | null> => {
      setError(null);
      try {
        const { data: envelope } = await apiClient.patch<
          ApiResponse<{ saved_job: SavedJob }>
        >(`/api/saved-jobs/${jobId}`, updates);

        const updatedJob = envelope.data.saved_job;
        setSavedJobs((prev) =>
          prev.map((job) => (job.id === jobId ? updatedJob : job)),
        );
        return updatedJob;
      } catch (err: unknown) {
        const message =
          err instanceof Error ? err.message : 'Gagal memperbarui lowongan.';
        setError(message);
        return null;
      }
    },
    [],
  );

  // ── Delete a job ──────────────────────────────────────────────────────────

  const deleteJob = useCallback(async (jobId: string): Promise<boolean> => {
    setError(null);
    try {
      await apiClient.delete(`/api/saved-jobs/${jobId}`);
      setSavedJobs((prev) => prev.filter((job) => job.id !== jobId));
      return true;
    } catch (err: unknown) {
      const message =
        err instanceof Error ? err.message : 'Gagal menghapus lowongan.';
      setError(message);
      return false;
    }
  }, []);

  return {
    savedJobs,
    isLoading,
    error,
    fetchSavedJobs,
    saveJob,
    updateJob,
    deleteJob,
    clearError: () => setError(null),
  };
}
