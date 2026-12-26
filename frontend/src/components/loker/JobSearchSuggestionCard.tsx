'use client';

import { useState } from 'react';
import { ExternalLink, Bookmark, CheckCircle2 } from 'lucide-react';

import { useSavedJobs } from '@/hooks/useSavedJobs';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import type { JobSearchSuggestion } from '@/types/job';

interface JobSearchSuggestionCardProps {
  suggestion: JobSearchSuggestion;
  resumeId: string;
}

export function JobSearchSuggestionCard({
  suggestion,
  resumeId,
}: JobSearchSuggestionCardProps) {
  const { saveJob } = useSavedJobs();
  const [isSaved, setIsSaved] = useState(false);
  const [isSaving, setIsSaving] = useState(false);

  async function handleSaveJob() {
    setIsSaving(true);
    const saved = await saveJob({
      resume_id: resumeId,
      job_title: suggestion.title,
      job_url: suggestion.linkedin_url,
      source: 'linkedin',
    });

    if (saved) {
      setIsSaved(true);
    }
    setIsSaving(false);
  }

  function handleOpenLinkedIn() {
    window.open(suggestion.linkedin_url, '_blank', 'noopener,noreferrer');
  }

  return (
    <div className="group relative overflow-hidden rounded-xl border-2 bg-card p-5 transition-all hover:border-primary/50 hover:shadow-lg">
      <div className="relative space-y-4">
        {/* Title */}
        <div>
          <h3 className="text-base font-bold text-foreground">{suggestion.title}</h3>
        </div>

        {/* Matched skills */}
        {suggestion.matched_skills && suggestion.matched_skills.length > 0 && (
          <div className="flex flex-wrap gap-1.5">
            {suggestion.matched_skills.slice(0, 4).map((skill, index) => (
              <Badge key={index} variant="secondary" className="text-xs font-medium">
                {skill}
              </Badge>
            ))}
            {suggestion.matched_skills.length > 4 && (
              <Badge variant="secondary" className="text-xs font-medium">
                +{suggestion.matched_skills.length - 4}
              </Badge>
            )}
          </div>
        )}

        {/* Relevance score */}
        {suggestion.relevance_score !== undefined && (
          <div className="space-y-2">
            <div className="flex items-center justify-between text-xs">
              <span className="font-medium text-muted-foreground">Tingkat Kecocokan</span>
              <span className="font-bold text-primary">{suggestion.relevance_score}%</span>
            </div>
            <div className="h-2.5 overflow-hidden rounded-full bg-muted">
              <div
                className="h-full rounded-full bg-primary transition-all duration-500"
                style={{ width: `${suggestion.relevance_score}%` }}
              />
            </div>
          </div>
        )}

        {/* Actions */}
        <div className="flex flex-wrap gap-2 pt-2">
          <Button
            onClick={handleOpenLinkedIn}
            className="flex-1 gap-2 bg-(--action) text-(--action-ink) hover:bg-(--action)/90"
            size="sm"
          >
            <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
            Cari di LinkedIn
          </Button>

          {isSaved ? (
            <Button size="sm" variant="outline" disabled className="gap-2 border-2">
              <CheckCircle2 className="h-3.5 w-3.5 text-green-500" aria-hidden="true" />
              Tersimpan
            </Button>
          ) : (
            <Button
              onClick={handleSaveJob}
              disabled={isSaving}
              size="sm"
              variant="outline"
              className="gap-2 border-2 hover:border-primary hover:bg-primary/5"
            >
              {isSaving ? (
                <span
                  className="h-3.5 w-3.5 animate-spin rounded-full border-2 border-current border-t-transparent"
                  aria-hidden="true"
                />
              ) : (
                <Bookmark className="h-3.5 w-3.5" aria-hidden="true" />
              )}
              Simpan
            </Button>
          )}
        </div>
      </div>
    </div>
  );
}
