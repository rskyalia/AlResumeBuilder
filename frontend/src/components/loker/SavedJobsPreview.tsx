'use client';

import Link from 'next/link';
import { Bookmark, ArrowRight, Building2, MapPin } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import type { SavedJob } from '@/types/job';
import { APPLICATION_STATUSES } from '@/types/job';

interface SavedJobsPreviewProps {
  savedJobs: SavedJob[];
}

export function SavedJobsPreview({ savedJobs }: SavedJobsPreviewProps) {
  if (savedJobs.length === 0) {
    return null;
  }

  return (
    <div>
      <div className="mb-6 flex items-center justify-between">
        <Link href="/dashboard/loker/saved">
          <Button
            variant="ghost"
            size="sm"
            className="gap-2 text-primary hover:text-primary/80 hover:bg-primary/5"
          >
            Lihat Semua Lowongan
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Button>
        </Link>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {savedJobs.map((job) => {
          const statusLabel =
            APPLICATION_STATUSES.find((s) => s.value === job.application_status)?.label ??
            job.application_status;

          return (
            <Link key={job.id} href="/dashboard/loker/saved">
              <div className="group flex h-full flex-col gap-3 rounded-xl border-2 bg-card p-4 transition-all hover:border-primary/50 hover:shadow-md">
                <div className="flex items-start justify-between gap-2">
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-amber-500/10">
                    <Bookmark className="h-5 w-5 text-amber-500" aria-hidden="true" />
                  </div>
                  <Badge variant="secondary" className="shrink-0 text-xs font-medium">
                    {statusLabel}
                  </Badge>
                </div>

                <div className="min-w-0 flex-1">
                  <h3 className="mb-2 font-semibold leading-snug text-foreground group-hover:text-primary transition-colors">
                    {job.job_title}
                  </h3>
                  
                  <div className="space-y-1 text-xs text-muted-foreground">
                    {job.company_name && (
                      <div className="flex items-center gap-1.5">
                        <Building2 className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>{job.company_name}</span>
                      </div>
                    )}
                    {job.location && (
                      <div className="flex items-center gap-1.5">
                        <MapPin className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>{job.location}</span>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            </Link>
          );
        })}
      </div>
    </div>
  );
}
