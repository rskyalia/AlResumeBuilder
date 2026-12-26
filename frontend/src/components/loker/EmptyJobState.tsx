'use client';

import Link from 'next/link';
import { Briefcase, Plus, FileText } from 'lucide-react';
import brand from '@/components/landing/Brand.module.css';
import { WorkspaceBanner } from '@/components/layout/WorkspaceBanner';

export function EmptyJobState() {
  return (
    <WorkspaceBanner>
      <span className="mb-5 grid size-16 place-items-center rounded-2xl bg-accent">
        <Briefcase className="h-10 w-10 text-primary" aria-hidden="true" />
      </span>

      <h1>Temukan <em>lowongan</em></h1>
      <p className="mt-3 max-w-sm text-(--subtle)">Buat resume terlebih dahulu agar kami bisa menyarankan posisi yang sesuai.</p>
      <div className="mt-6 flex flex-wrap items-center gap-3">
        <Link href="/resumes/new" className={brand.button + " inline-flex"}>
          <Plus size={18} aria-hidden="true" /> Buat Resume Pertama
        </Link>
        <Link href="/dashboard" className="inline-flex items-center gap-2 rounded-full border bg-card px-5 py-3 text-sm font-medium">
          <FileText size={16} aria-hidden="true" /> Kembali ke Dashboard
        </Link>
      </div>
    </WorkspaceBanner>
  );
}
