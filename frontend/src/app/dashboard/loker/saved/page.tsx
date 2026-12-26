'use client';

import { WorkspaceBanner } from '@/components/layout/WorkspaceBanner';
import { useState } from 'react';
import { Bookmark, AlertCircle } from 'lucide-react';

import { useSavedJobs } from '@/hooks/useSavedJobs';
import { SavedJobCard } from '@/components/loker/SavedJobCard';
import { Button } from '@/components/ui/button';
import { Alert, AlertTitle, AlertDescription } from '@/components/ui/alert';
import { Skeleton } from '@/components/ui/skeleton';
import { APPLICATION_STATUSES } from '@/types/job';

// ─── Loading skeleton ─────────────────────────────────────────────────────────

function SavedJobsSkeleton() {
  return (
    <div className="space-y-4">
      {Array.from({ length: 5 }).map((_, i) => (
        <Skeleton key={i} className="h-40 w-full" />
      ))}
    </div>
  );
}

// ─── Empty state ──────────────────────────────────────────────────────────────

function EmptyState() {
  return (
    <div className="flex flex-col items-center justify-center rounded-xl border border-dashed bg-background py-16 text-center">
      <span className="mb-4 flex h-16 w-16 items-center justify-center rounded-2xl bg-accent">
        <Bookmark className="h-8 w-8 text-muted-foreground/70" aria-hidden="true" />
      </span>
      <h3 className="mb-1 text-lg font-semibold">Belum ada lowongan tersimpan</h3>
      <p className="mb-6 max-w-xs text-sm text-muted-foreground">
        Simpan lowongan yang menarik untuk dilacak progresnya.
      </p>
    </div>
  );
}

// ─── Main page ────────────────────────────────────────────────────────────────

export default function SavedJobsPage() {
  const [statusFilter, setStatusFilter] = useState<string | undefined>(undefined);
  const { savedJobs, isLoading, error, deleteJob } = useSavedJobs({
    status: statusFilter,
  });

  // Group jobs by status
  const jobsByStatus = savedJobs.reduce(
    (acc, job) => {
      const status = job.application_status;
      if (!acc[status]) acc[status] = [];
      acc[status].push(job);
      return acc;
    },
    {} as Record<string, typeof savedJobs>,
  );

  return (
    <div className="mx-auto max-w-6xl space-y-6">
      <WorkspaceBanner>
        <h1>Lowongan <em>tersimpan</em></h1>
        <p className="mt-3 max-w-sm text-(--subtle)">Pantau perkembangan lamaranmu di sini.</p>
      </WorkspaceBanner>

      {/* Error alert */}
      {error && (
        <Alert variant="destructive">
          <AlertCircle className="h-4 w-4" aria-hidden="true" />
          <AlertTitle>Terjadi kesalahan</AlertTitle>
          <AlertDescription>{error}</AlertDescription>
        </Alert>
      )}

      {/* Status filter tabs */}
      <div className="rounded-2xl border bg-card p-4 sm:p-6">
        <div className="mb-3">
          <h3 className="text-sm font-semibold text-foreground">Filter Status</h3>
          <p className="text-xs text-muted-foreground">
            Pilih status untuk memfilter lowongan
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Button
            variant={statusFilter === undefined ? 'default' : 'outline'}
            size="sm"
            onClick={() => setStatusFilter(undefined)}
            className={statusFilter === undefined ? 'shadow-md' : ''}
          >
            Semua ({savedJobs.length})
          </Button>
          {APPLICATION_STATUSES.map((status) => {
            const count = jobsByStatus[status.value]?.length ?? 0;
            return (
              <Button
                key={status.value}
                variant={statusFilter === status.value ? 'default' : 'outline'}
                size="sm"
                onClick={() => setStatusFilter(status.value)}
                className={statusFilter === status.value ? 'shadow-md' : ''}
              >
                {status.label} ({count})
              </Button>
            );
          })}
        </div>
      </div>

      {/* Jobs list */}
      {isLoading ? (
        <SavedJobsSkeleton />
      ) : savedJobs.length === 0 ? (
        <EmptyState />
      ) : (
        <div className="space-y-4">
          {savedJobs.map((job) => (
            <SavedJobCard key={job.id} job={job} onDelete={deleteJob} />
          ))}
        </div>
      )}

      {/* Stats footer */}
      {!isLoading && savedJobs.length > 0 && (
        <p className="text-right text-xs text-muted-foreground">
          {savedJobs.length} lowongan tersimpan
        </p>
      )}
    </div>
  );
}
