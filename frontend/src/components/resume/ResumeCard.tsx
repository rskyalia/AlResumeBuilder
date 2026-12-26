"use client";

import { useState } from "react";
import Link from "next/link";
import { Pencil, Trash2, Globe, Lock } from "lucide-react";

import type { Resume } from "@/types/resume";
import { formatDateId } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import {
  Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter, DialogClose,
} from "@/components/ui/dialog";
import styles from "@/components/layout/Workspace.module.css";

export interface ResumeCardProps {
  resume: Resume;
  onDelete: (id: string) => void | Promise<void>;
  onEdit?: (id: string) => void;
}

export function ResumeCard({ resume, onDelete, onEdit }: ResumeCardProps) {
  const [dialogOpen, setDialogOpen] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);
  const [error, setError] = useState(false);
  const formattedDate = formatDateId(resume.updated_at, { day: "numeric", month: "short", year: "numeric" });
  const title = resume.title || "Tanpa judul";
  const Visibility = resume.is_public ? Globe : Lock;

  async function handleConfirmDelete() {
    setIsDeleting(true);
    try {
      await onDelete(resume.id);
      setDialogOpen(false);
    } catch {
      setError(true);
    } finally {
      setIsDeleting(false);
    }
  }

  return (
    <article className="flex min-w-0 flex-col rounded-2xl border bg-card p-3 transition-shadow hover:shadow-md">
      <div className="relative flex h-32 justify-center overflow-hidden rounded-xl bg-(--tint) pt-5">
        <div aria-hidden="true" className="w-32 rounded-t-md bg-(--paper) px-4 py-3 shadow-[0_0_16px_#21498718]">
          <div className="mb-3 flex items-center gap-2">
            <span className="size-6 rounded-full bg-(--blue)/20" />
            <div className="grow">
              <div className="h-1 w-5/6 rounded bg-(--blue)" />
              <div className="mt-1 h-1 w-1/2 rounded bg-(--line)" />
            </div>
          </div>
          {[0, 1].map((n) => (
            <div className="mb-2 space-y-1" key={n}>
              <div className="h-1 w-1/3 rounded bg-(--blue)/55" />
              <div className="h-0.5 rounded bg-(--line)" />
              <div className="h-0.5 rounded bg-(--line)" />
              <div className="h-0.5 w-2/3 rounded bg-(--line)" />
            </div>
          ))}
        </div>
        <span className="absolute top-3 right-3 flex items-center gap-1 rounded-full bg-(--paper) px-2.5 py-1 text-xs font-medium text-(--subtle)">
          <Visibility size={12} aria-hidden="true" /> {resume.is_public ? "Publik" : "Privat"}
        </span>
      </div>
      <div className="flex-1 px-2 py-4">
        <h3 className="line-clamp-2 font-semibold tracking-tight wrap-anywhere" title={title}>{title}</h3>
        <p className="mt-1 text-xs text-(--subtle)">Diperbarui {formattedDate}</p>
      </div>
      <div className="flex items-center gap-3 border-t px-2 pt-2">
        <Button variant="ghost" className="cursor-pointer gap-2 px-1 text-(--blue)" asChild={!onEdit} onClick={onEdit ? () => onEdit(resume.id) : undefined}>
          {onEdit ? <><Pencil aria-hidden="true" /> Edit</> : (
            <Link href={`/resumes/${resume.id}`}><Pencil aria-hidden="true" /> Edit</Link>
          )}
        </Button>
        <button
          type="button"
          onClick={() => { setError(false); setDialogOpen(true); }}
          className="ml-auto flex cursor-pointer items-center gap-2 py-2 text-sm text-(--subtle) hover:text-(--error)"
        >
          <Trash2 size={16} aria-hidden="true" /> Hapus
        </button>
      </div>
      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent className={`${styles.workspace} w-[92%] rounded-2xl sm:rounded-2xl`}>
          <DialogHeader>
            <DialogTitle>Hapus resume?</DialogTitle>
            <DialogDescription className="wrap-anywhere">
              Resume “{title}” akan dihapus. Tindakan ini tidak dapat dibatalkan.
            </DialogDescription>
          </DialogHeader>
          {error && <p role="alert" className="text-sm text-(--error)">Gagal menghapus resume. Coba lagi.</p>}
          <DialogFooter>
            <DialogClose asChild>
              <Button variant="outline" disabled={isDeleting}>Batal</Button>
            </DialogClose>
            <Button variant="destructive" onClick={handleConfirmDelete} disabled={isDeleting}>
              {isDeleting ? "Menghapus…" : "Hapus"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </article>
  );
}

export default ResumeCard;
