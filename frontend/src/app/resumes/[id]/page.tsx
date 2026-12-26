'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useParams } from 'next/navigation';
import { ArrowLeft, ArrowUpRight, ChartNoAxesColumn, FileDown, Globe2, Mail, Share2 } from 'lucide-react';

import type { Resume } from '@/types/resume';
import apiClient from '@/lib/api-client';
import { Skeleton } from '@/components/ui/skeleton';
import { Alert, AlertTitle, AlertDescription } from '@/components/ui/alert';
import { Button } from '@/components/ui/button';
import {
  Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger,
} from '@/components/ui/dialog';
import { ResumeFormTabs } from '@/components/resume/ResumeFormTabs';
import { ShareToggle } from '@/components/resume/ShareToggle';

const tools = [
  { path: 'ats-score', label: 'Cek skor ATS', icon: ChartNoAxesColumn },
  { path: 'cover-letter', label: 'Buat surat lamaran', icon: Mail },
];

export default function ResumeBuilderPage() {
  const { id } = useParams<{ id: string }>();
  return <ResumeEditor key={id} id={id} />;
}

function ResumeEditor({ id }: { id: string }) {
  const [resume, setResume] = useState<Resume | null>(null);
  const [attempt, setAttempt] = useState(0);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    const controller = new AbortController();
    apiClient.get<{ data: { resume: Resume } }>(`/api/resumes/${id}`, {
      signal: controller.signal,
    }).then(({ data }) => {
      if (!controller.signal.aborted) {
        if (data.data.resume) setResume(data.data.resume);
        else setFailed(true);
      }
    }).catch(() => {
      if (!controller.signal.aborted) setFailed(true);
    });
    return () => controller.abort();
  }, [id, attempt]);

  function updateResume(changes: Partial<Resume>) {
    setResume(current => current && { ...current, ...changes });
  }

  if (failed) {
    return (
      <div className="mx-auto max-w-md space-y-4">
        <Alert variant="destructive">
          <AlertTitle>Gagal memuat resume</AlertTitle>
          <AlertDescription>Periksa koneksi internet dan coba lagi.</AlertDescription>
        </Alert>
        <div className="flex flex-wrap gap-2">
          <Button variant="outline" asChild>
            <Link href="/dashboard"><ArrowLeft aria-hidden />Kembali ke Dashboard</Link>
          </Button>
          <Button onClick={() => { setFailed(false); setAttempt(n => n + 1); }}>
            Coba lagi
          </Button>
        </div>
      </div>
    );
  }

  if (!resume) {
    return (
      <div className="mx-auto max-w-5xl space-y-5" aria-busy="true">
        <Skeleton className="h-10 w-48" />
        <Skeleton className="h-12 w-full" />
        <Skeleton className="h-96 w-full" />
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-5xl space-y-5">
      <header className="flex items-center justify-between gap-3">
        <div className="flex min-w-0 items-center gap-2 sm:gap-4">
          <Button variant="outline" size="icon" className="size-10 shrink-0 shadow-none" asChild>
            <Link href="/dashboard" aria-label="Kembali ke Dashboard"><ArrowLeft aria-hidden /></Link>
          </Button>
          <h1 className="truncate pb-1 max-[360px]:text-[1.65rem]!" title={resume.title}>
            {resume.title === 'Untitled Resume' ? <>Edit <em>resume</em></> : resume.title}
          </h1>
        </div>
        <div className="flex shrink-0 gap-2">
          <Dialog>
            <DialogTrigger asChild>
              <Button variant="outline" className="h-10 px-3 shadow-none sm:px-4" title="Bagikan resume" aria-label="Bagikan resume">
                {resume.is_public ? <Globe2 aria-hidden /> : <Share2 aria-hidden />}
                <span className="hidden sm:inline">Bagikan</span>
              </Button>
            </DialogTrigger>
            <DialogContent className="w-[calc(100%-2rem)] rounded-2xl p-4 sm:rounded-3xl sm:p-6">
              <DialogHeader className="text-left">
                <DialogTitle>Bagikan resume</DialogTitle>
                <DialogDescription>
                  Jika akses publik aktif, siapa pun yang memiliki tautan bisa melihat resume dan informasi kontak yang sudah kamu simpan.
                </DialogDescription>
              </DialogHeader>
              <ShareToggle
                resumeId={id}
                initialIsPublic={resume.is_public}
                initialSlug={resume.public_slug}
                onUpdated={(is_public, public_slug) => updateResume({ is_public, public_slug })}
              />
            </DialogContent>
          </Dialog>
          <Button className="h-10 px-3 sm:px-5" asChild>
            <Link href={`/resumes/${id}/export`} title="Ekspor PDF" aria-label="Ekspor PDF">
              <FileDown aria-hidden /><span className="hidden sm:inline">Ekspor PDF</span>
            </Link>
          </Button>
        </div>
      </header>

      <ResumeFormTabs resumeId={id} resume={resume} onResumeUpdated={updateResume} />

      <nav aria-label="Alat bantu resume" className="grid gap-3 sm:grid-cols-2">
        {tools.map(({ path, label, icon: Icon }) => (
          <Link
            key={path}
            href={`/resumes/${id}/ai/${path}`}
            className="group flex items-center gap-3 rounded-2xl border p-3 pr-5 text-sm font-medium transition-colors hover:bg-muted"
          >
            <span className="rounded-xl bg-accent p-2.5 text-(--blue)"><Icon className="size-5" aria-hidden /></span>
            {label}
            <ArrowUpRight aria-hidden className="ml-auto size-4 text-muted-foreground group-hover:text-foreground" />
          </Link>
        ))}
      </nav>
    </div>
  );
}
