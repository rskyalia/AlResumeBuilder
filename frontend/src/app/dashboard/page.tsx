"use client";

import Link from "next/link";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { FilePlus2, FileSearch, LoaderCircle, Plus, Search } from "lucide-react";
import { useResumes } from "@/hooks/useResumes";
import { useAuth } from "@/hooks/useAuth";
import { ResumeCard } from "@/components/resume/ResumeCard";
import { Skeleton } from "@/components/ui/skeleton";
import { CreditBadge } from "@/components/layout/CreditBadge";
import brand from "@/components/landing/Brand.module.css";
import { WorkspaceBanner } from "@/components/layout/WorkspaceBanner";

export default function DashboardPage() {
  const router = useRouter();
  const { resumes, user, isLoading, deleteResume, createResume } = useResumes();
  const { user: authUser } = useAuth();
  const [isCreating, setIsCreating] = useState(false);
  const [createError, setCreateError] = useState<string | null>(null);
  const [query, setQuery] = useState("");

  const firstName = authUser?.name?.trim().split(/\s+/)[0];
  const noCredits = user.plan === "free" && user.resume_credits === 0;
  const matches = resumes.filter((resume) =>
    (resume.title || "Tanpa judul").toLowerCase().includes(query.trim().toLowerCase()),
  );

  async function handleCreateResume() {
    if (noCredits || isCreating || isLoading) return;
    setIsCreating(true);
    setCreateError(null);
    try {
      const resume = await createResume();
      router.push(`/resumes/${resume.id}`);
    } catch (err) {
      setCreateError(err instanceof Error ? err.message : "Gagal membuat resume. Silakan coba lagi.");
      setIsCreating(false);
    }
  }

  return (
    <div className="mx-auto max-w-6xl">
      <div className="mb-6 flex items-center justify-between gap-2">
        <p className="text-xl font-semibold tracking-tight sm:text-2xl">Dashboard</p>
        {!isLoading && <CreditBadge plan={user.plan} credits={user.resume_credits} />}
      </div>

      <WorkspaceBanner>
        <h1>
          {firstName ? <>Halo, <em>{firstName}!</em></> : "Selamat datang!"}
        </h1>
        <p className="mt-3 text-[0.96rem] text-(--subtle) sm:text-base">
          Buat resume baru atau cek skor ATS resumemu.
        </p>
        <div className="mt-6 flex flex-wrap items-center gap-3">
          <button
            type="button"
            onClick={handleCreateResume}
            disabled={noCredits || isCreating || isLoading}
            className={`${brand.button} flex max-sm:w-full`}
          >
            {isCreating ? <LoaderCircle className="animate-spin" size={18} aria-hidden="true" /> : <Plus size={18} aria-hidden="true" />}
            {isCreating ? "Membuat…" : "Buat Resume Baru"}
          </button>
          <Link
            href="/resumes/analyze"
            className="flex min-h-11 items-center justify-center gap-2 rounded-full border border-(--line) bg-(--paper) px-5 py-2.5 text-[0.9375rem] font-medium tracking-tight transition-colors hover:text-(--blue) max-sm:w-full"
          >
            <FileSearch size={17} aria-hidden="true" /> Analisis Resume
          </Link>
        </div>
      </WorkspaceBanner>

      {(createError || (!isLoading && noCredits)) && (
        <p role="alert" className="mt-5 rounded-xl bg-rose-500/10 p-4 text-sm text-(--error)">
          {createError || "Kredit resume gratis habis. Kamu masih bisa mengedit resume yang tersimpan."}
        </p>
      )}

      <section className="mt-9" aria-labelledby="resume-title">
        <div className="mb-5 flex flex-wrap items-center justify-between gap-4">
          <h2 id="resume-title" className="flex items-center gap-3 text-xl font-semibold tracking-tight sm:text-2xl">
            Resume Saya
            {!isLoading && (
              <span className="rounded-lg bg-(--tint) px-2.5 py-1 text-sm text-(--blue)">{resumes.length}</span>
            )}
          </h2>
          {resumes.length > 0 && (
            <div className="relative max-sm:w-full">
              <Search size={17} className="absolute top-3 left-3.5 text-(--subtle)" aria-hidden="true" />
              <input
                type="search" value={query} onChange={(event) => setQuery(event.target.value)}
                placeholder="Cari resume…" aria-label="Cari resume"
                className="h-10 w-full rounded-xl border pr-3 pl-10 text-sm outline-none focus:border-(--blue) focus:ring-2 focus:ring-(--blue)/15 sm:w-60"
              />
            </div>
          )}
        </div>
        {isLoading ? (
          <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3" aria-label="Memuat resume">
            {[0, 1, 2].map((i) => <Skeleton key={i} className="h-60 rounded-2xl" />)}
          </div>
        ) : !resumes.length ? (
          <div className="flex flex-col items-center rounded-3xl border border-dashed px-6 py-14 text-center">
            <span className="mb-5 grid size-16 place-items-center rounded-2xl bg-(--tint) text-(--blue)">
              <FilePlus2 size={30} aria-hidden="true" />
            </span>
            <h3 className="text-lg font-semibold tracking-tight">Belum ada resume</h3>
            <p className="mt-2 max-w-sm text-sm leading-relaxed text-(--subtle)">
              Resume yang kamu buat akan tersimpan di sini. Sudah punya file PDF atau DOCX?
            </p>
            <Link href="/resumes/analyze" className="mt-3 text-sm font-semibold text-(--blue) hover:underline">
              Unggah dan analisis resume
            </Link>
          </div>
        ) : !matches.length ? (
          <p role="status" className="py-12 text-center text-(--subtle)">Tidak ada resume dengan judul tersebut.</p>
        ) : (
          <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
            {matches.map((resume) => (
              <ResumeCard key={resume.id} resume={resume} onDelete={deleteResume} />
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
