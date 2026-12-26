'use client';

import { FileText, ChevronDown, Calendar } from 'lucide-react';
import type { Resume } from '@/types/resume';

interface ResumeSelectorProps {
  resumes: Resume[];
  selectedResumeId: string | null;
  onResumeChange: (resumeId: string) => void;
}

export function ResumeSelector({
  resumes,
  selectedResumeId,
  onResumeChange,
}: ResumeSelectorProps) {
  const selectedResume = resumes.find((r) => r.id === selectedResumeId);

  return (
    <div className="space-y-4">
      <div className="relative">
        <select
          id="resume-selector"
          aria-label="Pilih resume"
          value={selectedResumeId ?? ''}
          onChange={(e) => onResumeChange(e.target.value)}
          className="w-full appearance-none rounded-lg border-2 bg-background px-4 py-3 pr-10 text-sm font-medium transition-colors focus:border-primary focus:outline-none focus:ring-4 focus:ring-primary/20 hover:border-primary/50"
        >
          {resumes.map((resume) => (
            <option key={resume.id} value={resume.id}>
              {resume.title || 'Untitled Resume'}
            </option>
          ))}
        </select>
        <ChevronDown
          className="pointer-events-none absolute right-3 top-1/2 h-5 w-5 -translate-y-1/2 text-muted-foreground"
          aria-hidden="true"
        />
      </div>

      {selectedResume && (
        <div className="flex items-start gap-4 rounded-lg border-2 border-dashed bg-muted/30 p-4 transition-colors hover:bg-muted/50">
          <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-lg bg-accent">
            <FileText className="h-6 w-6 text-primary" aria-hidden="true" />
          </div>
          <div className="min-w-0 flex-1 space-y-1">
            <p className="font-semibold wrap-anywhere text-foreground">
              {selectedResume.title || 'Untitled Resume'}
            </p>
            <div className="flex items-center gap-2 text-xs text-muted-foreground">
              <Calendar className="h-3.5 w-3.5" aria-hidden="true" />
              <span>
                Terakhir diperbarui:{' '}
                {new Date(selectedResume.updated_at).toLocaleDateString('id-ID', {
                  day: 'numeric',
                  month: 'long',
                  year: 'numeric',
                })}
              </span>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
