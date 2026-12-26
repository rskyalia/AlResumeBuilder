'use client';

import { useState, useCallback } from 'react';
import apiClient from '@/lib/api-client';
import type { ApiResponse } from '@/types/api';
import type {
  JobSearchPreference,
  ResumeAnalysisForJobs,
  JobSearchSuggestion,
} from '@/types/job';

/**
 * useJobDiscovery — manages job discovery and search preferences.
 *
 * Exposes:
 *   - analyzeResume      — analyze a resume for job search
 *   - getPreferences     — fetch saved preferences
 *   - updatePreferences  — save/update preferences
 *   - searchJobs         — get job search suggestions
 *   - isAnalyzing        — loading state for analysis
 *   - error              — error message
 */
export function useJobDiscovery() {
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // ── Analyze resume for jobs ───────────────────────────────────────────────

  const analyzeResume = useCallback(async (resumeId: string): Promise<ResumeAnalysisForJobs | null> => {
    setIsAnalyzing(true);
    setError(null);
    try {
      const { data: envelope } = await apiClient.post<
        ApiResponse<{ analysis: ResumeAnalysisForJobs }>
      >(`/api/resumes/${resumeId}/jobs/analyze`);
      return envelope.data.analysis;
    } catch (err: unknown) {
      const message =
        err instanceof Error ? err.message : 'Gagal menganalisis resume.';
      setError(message);
      return null;
    } finally {
      setIsAnalyzing(false);
    }
  }, []);

  // ── Get preferences ───────────────────────────────────────────────────────

  const getPreferences = useCallback(
    async (resumeId: string): Promise<JobSearchPreference | null> => {
      setError(null);
      try {
        const { data: envelope } = await apiClient.get<
          ApiResponse<{ preferences: JobSearchPreference | null }>
        >(`/api/resumes/${resumeId}/jobs/preferences`);
        return envelope.data.preferences;
      } catch (err: unknown) {
        const message =
          err instanceof Error ? err.message : 'Gagal mengambil preferensi.';
        setError(message);
        return null;
      }
    },
    [],
  );

  // ── Update preferences ────────────────────────────────────────────────────

  const updatePreferences = useCallback(
    async (
      resumeId: string,
      preferences: Partial<JobSearchPreference>,
    ): Promise<JobSearchPreference | null> => {
      setIsSaving(true);
      setError(null);
      try {
        const { data: envelope } = await apiClient.put<
          ApiResponse<{ preferences: JobSearchPreference }>
        >(`/api/resumes/${resumeId}/jobs/preferences`, preferences);
        return envelope.data.preferences;
      } catch (err: unknown) {
        const message =
          err instanceof Error ? err.message : 'Gagal menyimpan preferensi.';
        setError(message);
        return null;
      } finally {
        setIsSaving(false);
      }
    },
    [],
  );

  // ── Search jobs ───────────────────────────────────────────────────────────

  const searchJobs = useCallback(
    async (resumeId: string): Promise<JobSearchSuggestion[]> => {
      setError(null);
      try {
        const { data: envelope } = await apiClient.get<
          ApiResponse<{ suggestions: JobSearchSuggestion[] }>
        >(`/api/resumes/${resumeId}/jobs/search`);
        return envelope.data.suggestions ?? [];
      } catch (err: unknown) {
        const message =
          err instanceof Error ? err.message : 'Gagal mencari lowongan.';
        setError(message);
        return [];
      }
    },
    [],
  );

  return {
    analyzeResume,
    getPreferences,
    updatePreferences,
    searchJobs,
    isAnalyzing,
    isSaving,
    error,
    clearError: () => setError(null),
  };
}
