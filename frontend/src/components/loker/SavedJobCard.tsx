'use client';

import { useState } from 'react';
import { ExternalLink, Trash2, Building2, MapPin, Briefcase, Calendar } from 'lucide-react';

import { useSavedJobs } from '@/hooks/useSavedJobs';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import type { SavedJob } from '@/types/job';
import { APPLICATION_STATUSES } from '@/types/job';

interface SavedJobCardProps {
  job: SavedJob;
  onDelete: (jobId: string) => void;
}

export function SavedJobCard({ job, onDelete }: SavedJobCardProps) {
  const { updateJob } = useSavedJobs();
  const [isEditing, setIsEditing] = useState(false);
  const [notes, setNotes] = useState(job.notes ?? '');
  const [status, setStatus] = useState(job.application_status);
  const [isUpdating, setIsUpdating] = useState(false);

  async function handleUpdateStatus(newStatus: typeof status) {
    setIsUpdating(true);
    setStatus(newStatus);
    await updateJob(job.id, { application_status: newStatus });
    setIsUpdating(false);
  }

  async function handleSaveNotes() {
    setIsUpdating(true);
    await updateJob(job.id, { notes });
    setIsEditing(false);
    setIsUpdating(false);
  }

  function handleOpenJob() {
    window.open(job.job_url, '_blank', 'noopener,noreferrer');
  }

  return (
    <div className="rounded-lg border bg-card p-5 shadow-sm">
      {/* Header */}
      <div className="mb-3 flex items-start justify-between gap-4">
        <div className="min-w-0 flex-1">
          <h3 className="mb-1 text-lg font-semibold">{job.job_title}</h3>
          <div className="flex flex-wrap gap-3 text-sm text-muted-foreground">
            {job.company_name && (
              <span className="flex items-center gap-1">
                <Building2 className="h-3.5 w-3.5" aria-hidden="true" />
                {job.company_name}
              </span>
            )}
            {job.location && (
              <span className="flex items-center gap-1">
                <MapPin className="h-3.5 w-3.5" aria-hidden="true" />
                {job.location}
              </span>
            )}
            {job.employment_type && (
              <span className="flex items-center gap-1">
                <Briefcase className="h-3.5 w-3.5" aria-hidden="true" />
                {job.employment_type}
              </span>
            )}
          </div>
        </div>

        <div className="flex items-center gap-2">
          <Badge variant="secondary">{job.source}</Badge>
        </div>
      </div>

      {/* Status selector */}
      <div className="mb-3">
        <label htmlFor={"job-status-" + job.id} className="mb-2 block text-xs font-medium text-muted-foreground">
          Status Lamaran
        </label>
        <select
          id={"job-status-" + job.id}
          value={status}
          onChange={(e) =>
            handleUpdateStatus(
              e.target.value as (typeof APPLICATION_STATUSES)[number]['value'],
            )
          }
          disabled={isUpdating}
          className="w-full rounded-md border bg-background px-3 py-2 text-sm focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20 sm:w-auto"
        >
          {APPLICATION_STATUSES.map((s) => (
            <option key={s.value} value={s.value}>
              {s.label}
            </option>
          ))}
        </select>
      </div>

      {/* Notes */}
      <div className="mb-3">
        <label className="mb-2 block text-xs font-medium text-muted-foreground">
          Catatan
        </label>
        {isEditing ? (
          <div className="space-y-2">
            <textarea
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Tambahkan catatan tentang lowongan ini..."
              rows={3}
              className="w-full rounded-md border bg-background px-3 py-2 text-sm focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20"
            />
            <div className="flex gap-2">
              <Button size="sm" onClick={handleSaveNotes} disabled={isUpdating}>
                Simpan
              </Button>
              <Button
                size="sm"
                variant="outline"
                onClick={() => {
                  setIsEditing(false);
                  setNotes(job.notes ?? '');
                }}
                disabled={isUpdating}
              >
                Batal
              </Button>
            </div>
          </div>
        ) : (
          <div
            onClick={() => setIsEditing(true)}
            className="min-h-[60px] cursor-pointer rounded-md border bg-muted/30 px-3 py-2 text-sm hover:bg-muted/50"
          >
            {notes || (
              <span className="text-muted-foreground">
                Klik untuk menambahkan catatan...
              </span>
            )}
          </div>
        )}
      </div>

      {/* Saved date */}
      <div className="mb-3 flex items-center gap-1 text-xs text-muted-foreground">
        <Calendar className="h-3 w-3" aria-hidden="true" />
        Disimpan pada{' '}
        {new Date(job.saved_at).toLocaleDateString('id-ID', {
          day: 'numeric',
          month: 'long',
          year: 'numeric',
        })}
      </div>

      {/* Actions */}
      <div className="flex gap-2">
        <Button
          onClick={handleOpenJob}
          variant="default"
          size="sm"
          className="gap-2 bg-(--action) text-(--action-ink) hover:bg-(--action)/90"
        >
          <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
          Buka Lowongan
        </Button>
        <Button
          onClick={() => onDelete(job.id)}
          variant="outline"
          size="sm"
          className="gap-2 text-destructive hover:bg-destructive/10 hover:text-destructive"
        >
          <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
          Hapus
        </Button>
      </div>
    </div>
  );
}
