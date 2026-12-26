/**
 * TypeScript types for job discovery and saved jobs.
 * These mirror the backend database schema.
 */

export interface JobSearchPreference {
  id: string;
  user_id: string;
  resume_id: string;
  target_position: string | null;
  preferred_location: string | null;
  employment_types: string[] | null;
  experience_level: string | null;
  search_keywords: string[] | null;
  created_at: string;
  updated_at: string;
}

export interface SavedJob {
  id: string;
  user_id: string;
  resume_id: string | null;
  job_title: string;
  company_name: string | null;
  job_url: string;
  source: string;
  location: string | null;
  employment_type: string | null;
  notes: string | null;
  application_status: 'interested' | 'preparing' | 'applied' | 'interview' | 'rejected' | 'accepted';
  saved_at: string;
  created_at: string;
  updated_at: string;
  resume?: {
    id: string;
    title: string;
  };
}

export interface JobSearchSuggestion {
  title: string;
  linkedin_url: string;
  relevance_score?: number;
  matched_skills?: string[];
}

export interface ResumeAnalysisForJobs {
  target_position: string | null;
  skills: string[];
  experience_level: string | null;
  preferred_location: string | null;
  employment_types: string[];
  search_keywords: string[];
  search_suggestions: JobSearchSuggestion[];
}

// Employment type options
export const EMPLOYMENT_TYPES = [
  'Full-time',
  'Part-time',
  'Internship',
  'Contract',
  'Freelance',
  'Remote',
] as const;

// Experience level options
export const EXPERIENCE_LEVELS = [
  'Internship',
  'Entry-level',
  'Junior',
  'Mid-level',
  'Senior',
] as const;

// Application status options with display labels
export const APPLICATION_STATUSES = [
  { value: 'interested', label: 'Tertarik' },
  { value: 'preparing', label: 'Menyiapkan Aplikasi' },
  { value: 'applied', label: 'Sudah Melamar' },
  { value: 'interview', label: 'Interview' },
  { value: 'rejected', label: 'Ditolak' },
  { value: 'accepted', label: 'Diterima' },
] as const;
