'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useForm, useWatch } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import {
  CheckCheck, FileText, Loader2, MapPin, Phone, Save, Sparkles, Undo2, UserRound,
} from 'lucide-react';

import type { Resume } from '@/types/resume';
import { personalInfoSchema, type PersonalInfoInput } from '@/lib/validations/resume.schema';
import { cn } from '@/lib/utils';
import apiClient from '@/lib/api-client';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { PhotoUpload } from './PhotoUpload';

export interface PersonalInfoFormProps {
  resumeId: string;
  resume: Resume;
  onSaved: (changes: Partial<Resume>) => void;
}

const fields = [
  { name: 'title', label: 'Judul resume', icon: FileText, placeholder: 'Desainer produk', autoComplete: 'off' },
  { name: 'full_name', label: 'Nama lengkap', icon: UserRound, placeholder: 'Budi Santoso', autoComplete: 'name' },
  { name: 'phone', label: 'Nomor telepon', icon: Phone, placeholder: '+62 812 3456 7890', autoComplete: 'tel' },
  { name: 'address', label: 'Alamat', icon: MapPin, placeholder: 'Jakarta, Indonesia', autoComplete: 'address-level2' },
] as const;

const controlStyle = 'rounded-xl bg-background/60 text-base shadow-none placeholder:text-muted-foreground/90 focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/15 aria-invalid:border-(--error) sm:text-sm scroll-mb-28';

function personalValues(resume: Resume) {
  return {
    title: resume.title ?? '',
    full_name: resume.full_name ?? '',
    phone: resume.phone ?? '',
    address: resume.address ?? '',
    summary: resume.summary ?? '',
    template: resume.template ?? 'default',
  };
}

function useUnsavedChanges(isDirty: boolean) {
  useEffect(() => {
    if (!isDirty) return;

    function warnOnUnload(event: BeforeUnloadEvent) {
      event.preventDefault();
      event.returnValue = true;
    }

    // Next.js links (including the workspace sidebar) can navigate without unloading.
    function warnOnLink(event: MouseEvent) {
      if (event.defaultPrevented || event.button !== 0 || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
      const link = event.target instanceof Element && event.target.closest('a[href]');
      if (!(link instanceof HTMLAnchorElement) || link.target === '_blank' || link.hasAttribute('download')) return;
      if (link.origin !== location.origin || link.pathname === location.pathname) return;
      if (!window.confirm('Perubahan info pribadi belum disimpan. Keluar tanpa menyimpan?')) {
        event.preventDefault();
      }
    }

    window.addEventListener('beforeunload', warnOnUnload);
    document.addEventListener('click', warnOnLink, true);
    return () => {
      window.removeEventListener('beforeunload', warnOnUnload);
      document.removeEventListener('click', warnOnLink, true);
    };
  }, [isDirty]);
}

export function PersonalInfoForm({ resumeId, resume, onSaved }: PersonalInfoFormProps) {
  const [saved, setSaved] = useState(false);
  const {
    control, register, handleSubmit, reset, setError, clearErrors,
    formState: { errors, isDirty, isSubmitting },
  } = useForm<PersonalInfoInput>({
    resolver: zodResolver(personalInfoSchema),
    defaultValues: personalValues(resume),
  });
  const summary = useWatch({ control, name: 'summary' }) ?? '';
  useUnsavedChanges(isDirty);

  async function save(values: PersonalInfoInput) {
    try {
      const res = await apiClient.patch<{ data: { resume: Resume } }>(
        `/api/resumes/${resumeId}`, values,
      );
      // Photo and visibility have independent requests. Only sync the edited fields.
      const updated = personalValues(res.data.data.resume);
      reset(updated);
      onSaved(updated);
      setSaved(true);
    } catch {
      setError('root', { message: 'Gagal menyimpan perubahan. Silakan coba lagi.' });
    }
  }

  return (
    <form
      onSubmit={handleSubmit(save)}
      onChange={() => { if (errors.root) clearErrors('root'); }}
      noValidate
      className="rounded-3xl border bg-white shadow-[0_5px_24px_#1a3d6608] dark:bg-card"
    >
      <PhotoUpload
        resumeId={resumeId}
        currentPhotoUrl={resume.photo_url ?? null}
        onChange={photo_url => onSaved({ photo_url })}
      />

      <div className="grid gap-4 p-4 sm:grid-cols-2 sm:gap-x-6 sm:gap-y-5 sm:px-7 sm:py-6 sm:[@media(max-height:700px)]:gap-y-3 sm:[@media(max-height:700px)]:py-4">
        {fields.map(({ name, label, icon: Icon, placeholder, autoComplete }) => {
          const required = name === 'title' || name === 'full_name';
          const error = errors[name];
          return (
            <div key={name} className="min-w-0 space-y-2">
              <label htmlFor={name} className="block text-sm font-medium">
                {label}{required && <span aria-hidden className="ml-1 text-(--error)">*</span>}
              </label>
              <div className="relative">
                <Icon aria-hidden className="pointer-events-none absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-muted-foreground" />
                <Input
                  {...register(name)}
                  id={name}
                  type={name === 'phone' ? 'tel' : 'text'}
                  autoComplete={autoComplete}
                  placeholder={placeholder}
                  required={required}
                  readOnly={isSubmitting}
                  aria-invalid={!!error}
                  aria-describedby={error ? `${name}-error` : undefined}
                  className={`${controlStyle} h-11 pl-10`}
                />
              </div>
              {error && <p id={`${name}-error`} role="alert" className="text-xs text-(--error)">{error.message}</p>}
            </div>
          );
        })}

        <div className="space-y-2 sm:col-span-2">
          <div className="flex flex-wrap items-center justify-between gap-1">
            <label htmlFor="summary" className="text-sm font-medium">Ringkasan profil</label>
            <Button variant="ghost" size="sm" className="gap-1.5 bg-accent px-3 text-(--blue) hover:bg-accent/70" asChild>
              <Link href={`/resumes/${resumeId}/ai/summary`}><Sparkles aria-hidden />Buat dengan AI</Link>
            </Button>
          </div>
          <Textarea
            {...register('summary')}
            id="summary"
            rows={4}
            readOnly={isSubmitting}
            maxLength={2000}
            aria-invalid={!!errors.summary}
            aria-describedby="summary-help summary-count"
            placeholder="Ceritakan pengalaman, keahlian, dan pencapaian utama kamu."
            className={`${controlStyle} min-h-28 resize-y px-4 py-3 leading-relaxed`}
          />
          <div className="flex justify-between gap-3 text-xs leading-relaxed text-muted-foreground">
            <p id="summary-help">
              {errors.summary ? <span role="alert" className="text-(--error)">{errors.summary.message}</span>
                : 'Tulis 2–3 kalimat sesuai posisi yang dituju.'}
            </p>
            <span id="summary-count" className="shrink-0 tabular-nums">{summary.length} / 2000</span>
          </div>
        </div>
      </div>

      <footer className={cn(
        "rounded-b-3xl border-t bg-white px-4 py-3 sm:px-7 sm:py-4 dark:bg-card",
        // Offset the workspace padding so fields never peek out below the bar.
        (isDirty || saved) && "[@media(min-height:440px)]:sticky -bottom-4 z-10 sm:-bottom-7 xl:-bottom-10",
      )}>
        {errors.root && <p className="mb-2 text-sm text-(--error)" role="alert">{errors.root.message}</p>}
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div role="status" className="flex items-center gap-2 text-xs text-muted-foreground sm:text-sm">
            {isSubmitting ? 'Menyimpan…' : isDirty ? (
              <><span className="size-2 rounded-full bg-amber-500" /><span>Belum disimpan</span></>
            ) : saved ? (
              <><CheckCheck className="size-4 text-emerald-600" aria-hidden />Tersimpan</>
            ) : (
              <><span className="text-(--error)">*</span> Wajib diisi</>
            )}
          </div>
          <div className="ml-auto flex items-center gap-2">
            {isDirty && (
              <Button type="button" variant="ghost" disabled={isSubmitting} title="Batalkan perubahan" aria-label="Batalkan perubahan"
                className="size-10 p-0 sm:w-auto sm:px-4" onClick={() => reset()}>
                <Undo2 aria-hidden /><span className="hidden sm:inline">Batal</span>
              </Button>
            )}
            <Button type="submit" aria-label="Simpan perubahan" disabled={isSubmitting || !isDirty} className="h-10 px-3 shadow-none sm:px-5">
              {isSubmitting ? <Loader2 className="animate-spin" aria-hidden /> : <Save aria-hidden className="hidden min-[360px]:block" />}
              <span>Simpan<span className="hidden sm:inline"> perubahan</span></span>
            </Button>
          </div>
        </div>
      </footer>
    </form>
  );
}

export default PersonalInfoForm;
