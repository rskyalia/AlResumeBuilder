'use client';

import { WorkspaceBanner } from '@/components/layout/WorkspaceBanner';
import { useState, useEffect } from 'react';
import { Briefcase, AlertCircle, Sparkles } from 'lucide-react';

import { useResumes } from '@/hooks/useResumes';
import { useJobDiscovery } from '@/hooks/useJobDiscovery';
import { useSavedJobs } from '@/hooks/useSavedJobs';
import { ResumeSelector } from '@/components/loker/ResumeSelector';
import { JobPreferencesForm } from '@/components/loker/JobPreferencesForm';
import { JobSearchSuggestionCard } from '@/components/loker/JobSearchSuggestionCard';
import { SavedJobsPreview } from '@/components/loker/SavedJobsPreview';
import { EmptyJobState } from '@/components/loker/EmptyJobState';
import { Alert, AlertTitle, AlertDescription } from '@/components/ui/alert';
import { Skeleton } from '@/components/ui/skeleton';
import { Button } from '@/components/ui/button';
import type { ResumeAnalysisForJobs, JobSearchPreference } from '@/types/job';

// ─── Loading skeleton ─────────────────────────────────────────────────────────

function LokerSkeleton() {
  return (
    <div className="space-y-6">
      <Skeleton className="h-32 w-full" />
      <div className="grid gap-4 md:grid-cols-2">
        <Skeleton className="h-48 w-full" />
        <Skeleton className="h-48 w-full" />
      </div>
      <Skeleton className="h-64 w-full" />
    </div>
  );
}

// ─── Main Page ────────────────────────────────────────────────────────────────

export default function LokerPage() {
  const { resumes, isLoading: resumesLoading } = useResumes();
  const { analyzeResume, getPreferences, updatePreferences, isAnalyzing, error } =
    useJobDiscovery();
  const { savedJobs } = useSavedJobs();

  const [selectedResumeId, setSelectedResumeId] = useState<string | null>(null);
  const [analysis, setAnalysis] = useState<ResumeAnalysisForJobs | null>(null);
  const [preferences, setPreferences] = useState<JobSearchPreference | null>(null);
  const [hasAnalyzed, setHasAnalyzed] = useState(false);

  // Auto-select first resume if available
  useEffect(() => {
    if (!resumesLoading && resumes.length > 0 && !selectedResumeId) {
      // Use setTimeout to defer state update
      const timer = setTimeout(() => {
        setSelectedResumeId(resumes[0].id);
      }, 0);
      return () => clearTimeout(timer);
    }
  }, [resumes, resumesLoading, selectedResumeId]);

  // Load preferences when resume is selected
  useEffect(() => {
    if (selectedResumeId) {
      getPreferences(selectedResumeId).then(setPreferences);
    }
  }, [selectedResumeId, getPreferences]);

  // ── Handle analyze resume ─────────────────────────────────────────────────

  async function handleAnalyzeResume() {
    if (!selectedResumeId) return;

    const result = await analyzeResume(selectedResumeId);
    if (result) {
      setAnalysis(result);
      setHasAnalyzed(true);

      // Auto-save analysis as preferences if none exist
      if (!preferences) {
        await updatePreferences(selectedResumeId, {
          target_position: result.target_position,
          preferred_location: result.preferred_location,
          employment_types: result.employment_types,
          experience_level: result.experience_level,
          search_keywords: result.search_keywords,
        } as Partial<JobSearchPreference>);
      }
    }
  }

  // ── Handle resume change ──────────────────────────────────────────────────

  function handleResumeChange(resumeId: string) {
    setSelectedResumeId(resumeId);
    setAnalysis(null);
    setHasAnalyzed(false);
  }

  // ── Render ────────────────────────────────────────────────────────────────

  if (resumesLoading) {
    return (
      <div className="mx-auto max-w-6xl space-y-6">
        <LokerSkeleton />
      </div>
    );
  }

  if (resumes.length === 0) {
    return (
      <div className="mx-auto max-w-6xl">
        <EmptyJobState />
      </div>
    );
  }

  const selectedResume = resumes.find((r) => r.id === selectedResumeId);

  return (
    <div className="mx-auto max-w-6xl space-y-6">
      <WorkspaceBanner>
        <h1>Temukan <em>lowongan</em></h1>
        <p className="mt-3 max-w-sm text-(--subtle)">Cari posisi yang sesuai dengan pengalamanmu.</p>
      </WorkspaceBanner>

      {/* Error alert */}
      {error && (
        <Alert variant="destructive">
          <AlertCircle className="h-4 w-4" aria-hidden="true" />
          <AlertTitle>Terjadi kesalahan</AlertTitle>
          <AlertDescription>{error}</AlertDescription>
        </Alert>
      )}

      {/* Resume selector */}
      <div className="rounded-2xl border bg-card p-4 sm:p-6">
        <div className="mb-4 flex items-center gap-2">
          <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary/10">
            <Briefcase className="h-5 w-5 text-primary" aria-hidden="true" />
          </div>
          <div>
            <h2 className="text-lg font-semibold">Pilih Resume</h2>
            <p className="text-xs text-muted-foreground">
              Pilih resume yang ingin dianalisis
            </p>
          </div>
        </div>
        
        <ResumeSelector
          resumes={resumes}
          selectedResumeId={selectedResumeId}
          onResumeChange={handleResumeChange}
        />

        {selectedResume && !hasAnalyzed && (
          <div className="mt-6">
            <Button
              onClick={handleAnalyzeResume}
              disabled={isAnalyzing}
              size="lg"
              className="h-auto w-full gap-2 whitespace-normal rounded-full bg-(--action) py-3 text-(--action-ink) hover:bg-(--action)/90"
            >
              {isAnalyzing ? (
                <>
                  <span
                    className="h-4 w-4 animate-spin rounded-full border-2 border-current border-t-transparent"
                    aria-hidden="true"
                  />
                  Menganalisis...
                </>
              ) : (
                <>
                  <Sparkles className="h-4 w-4" aria-hidden="true" />
                  Analisis Resume untuk Pencarian Kerja
                </>
              )}
            </Button>
          </div>
        )}
      </div>

      {/* Job preferences and results */}
      {hasAnalyzed && analysis && (
        <>
          {/* Preferences form */}
          <div className="rounded-2xl border bg-card p-4 sm:p-6">
            <div className="mb-6 flex items-center gap-2">
              <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary/10">
                <Sparkles className="h-5 w-5 text-primary" aria-hidden="true" />
              </div>
              <div>
                <h2 className="text-lg font-semibold">Preferensi Pencarian</h2>
                <p className="text-xs text-muted-foreground">
                  Sesuaikan kriteria pencarian kerja
                </p>
              </div>
            </div>
            
            <JobPreferencesForm
              resumeId={selectedResumeId!}
              initialData={{
                target_position: analysis.target_position,
                preferred_location: analysis.preferred_location,
                employment_types: analysis.employment_types,
                experience_level: analysis.experience_level,
              }}
              onSave={(updated) => {
                setPreferences(updated);
              }}
            />
          </div>

          {/* Job suggestions */}
          {analysis.search_suggestions.length > 0 && (
            <div className="rounded-2xl border bg-card p-4 sm:p-6">
              <div className="mb-6">
                <div className="mb-2 flex items-center gap-2">
                  <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-accent">
                    <Briefcase className="h-5 w-5 text-primary" aria-hidden="true" />
                  </div>
                  <div>
                    <h2 className="text-lg font-semibold">Rekomendasi Pencarian</h2>
                    <p className="text-xs text-muted-foreground">
                      {analysis.search_suggestions.length} saran pencarian tersedia
                    </p>
                  </div>
                </div>
                <p className="ml-12 text-sm text-muted-foreground">
                  Klik tombol untuk mencari di LinkedIn dengan kata kunci yang relevan
                </p>
              </div>
              
              <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
                {analysis.search_suggestions.map((suggestion, index) => (
                  <JobSearchSuggestionCard
                    key={index}
                    suggestion={suggestion}
                    resumeId={selectedResumeId!}
                  />
                ))}
              </div>
            </div>
          )}
        </>
      )}

      {/* Saved jobs preview */}
      {savedJobs.length > 0 && (
        <div className="rounded-2xl border bg-card p-4 sm:p-6">
          <div className="mb-4 flex items-center gap-2">
            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-amber-500/10">
              <Briefcase className="h-5 w-5 text-amber-500" aria-hidden="true" />
            </div>
            <div>
              <h2 className="text-lg font-semibold">Lowongan Tersimpan</h2>
              <p className="text-xs text-muted-foreground">
                {savedJobs.length} lowongan tersimpan
              </p>
            </div>
          </div>
          <SavedJobsPreview savedJobs={savedJobs.slice(0, 3)} />
        </div>
      )}
    </div>
  );
}
