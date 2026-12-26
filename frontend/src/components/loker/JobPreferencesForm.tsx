'use client';

import { useState } from 'react';
import { Save } from 'lucide-react';

import { useJobDiscovery } from '@/hooks/useJobDiscovery';
import { Button } from '@/components/ui/button';
import { EMPLOYMENT_TYPES, EXPERIENCE_LEVELS } from '@/types/job';
import type { JobSearchPreference } from '@/types/job';

interface JobPreferencesFormProps {
  resumeId: string;
  initialData: {
    target_position: string | null;
    preferred_location: string | null;
    employment_types: string[];
    experience_level: string | null;
  };
  onSave?: (preferences: JobSearchPreference) => void;
}

export function JobPreferencesForm({
  resumeId,
  initialData,
  onSave,
}: JobPreferencesFormProps) {
  const { updatePreferences, isSaving } = useJobDiscovery();

  const [targetPosition, setTargetPosition] = useState(initialData.target_position ?? '');
  const [preferredLocation, setPreferredLocation] = useState(
    initialData.preferred_location ?? '',
  );
  const [employmentTypes, setEmploymentTypes] = useState<string[]>(
    initialData.employment_types ?? [],
  );
  const [experienceLevel, setExperienceLevel] = useState(
    initialData.experience_level ?? '',
  );

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();

    const preferences = await updatePreferences(resumeId, {
      target_position: targetPosition || null,
      preferred_location: preferredLocation || null,
      employment_types: employmentTypes,
      experience_level: experienceLevel || null,
    } as Partial<JobSearchPreference>);

    if (preferences && onSave) {
      onSave(preferences);
    }
  }

  function toggleEmploymentType(type: string) {
    setEmploymentTypes((prev) =>
      prev.includes(type) ? prev.filter((t) => t !== type) : [...prev, type],
    );
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      {/* Target position */}
      <div>
        <label htmlFor="target-position" className="mb-2 block text-sm font-medium">
          Posisi yang dicari
        </label>
        <input
          id="target-position"
          type="text"
          value={targetPosition}
          onChange={(e) => setTargetPosition(e.target.value)}
          placeholder="Contoh: Front-End Developer"
          className="w-full rounded-lg border bg-background px-4 py-2 text-sm focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20"
        />
      </div>

      {/* Location */}
      <div>
        <label htmlFor="location" className="mb-2 block text-sm font-medium">
          Lokasi
        </label>
        <input
          id="location"
          type="text"
          value={preferredLocation}
          onChange={(e) => setPreferredLocation(e.target.value)}
          placeholder="Contoh: Jakarta, Malang, Remote"
          className="w-full rounded-lg border bg-background px-4 py-2 text-sm focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20"
        />
      </div>

      {/* Employment types */}
      <div>
        <p className="mb-2 text-sm font-medium">Tipe Pekerjaan</p>
        <div className="flex flex-wrap gap-2">
          {EMPLOYMENT_TYPES.map((type) => (
            <button
              key={type}
              type="button"
              onClick={() => toggleEmploymentType(type)}
              className={`rounded-full border px-3 py-1 text-sm transition-colors ${
                employmentTypes.includes(type)
                  ? 'border-primary bg-primary/10 text-primary'
                  : 'border-border bg-background hover:bg-accent'
              }`}
            >
              {type}
            </button>
          ))}
        </div>
      </div>

      {/* Experience level */}
      <div>
        <label htmlFor="experience-level" className="mb-2 block text-sm font-medium">
          Level Pengalaman
        </label>
        <select
          id="experience-level"
          value={experienceLevel}
          onChange={(e) => setExperienceLevel(e.target.value)}
          className="w-full rounded-lg border bg-background px-4 py-2 text-sm focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20"
        >
          <option value="">Pilih level pengalaman</option>
          {EXPERIENCE_LEVELS.map((level) => (
            <option key={level} value={level}>
              {level}
            </option>
          ))}
        </select>
      </div>

      {/* Submit button */}
      <Button
        type="submit"
        disabled={isSaving}
        className="gap-2 bg-primary hover:bg-primary/90"
      >
        {isSaving ? (
          <>
            <span
              className="h-4 w-4 animate-spin rounded-full border-2 border-current border-t-transparent"
              aria-hidden="true"
            />
            Menyimpan...
          </>
        ) : (
          <>
            <Save className="h-4 w-4" aria-hidden="true" />
            Simpan Preferensi
          </>
        )}
      </Button>
    </form>
  );
}
