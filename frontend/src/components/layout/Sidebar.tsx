"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  BriefcaseBusiness, ChevronDown, FileSearch, FileText, LayoutDashboard, LogOut, Menu, Plus,
} from "lucide-react";
import { Brand } from "@/components/landing/Brand";
import { ThemeToggle } from "@/components/landing/ThemeToggle";
import { Dialog, DialogContent, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { useAuth } from "@/hooks/useAuth";
import { useResumes } from "@/hooks/useResumes";
import { CreditBadge } from "./CreditBadge";
import styles from "./Workspace.module.css";

function ResumeLinks() {
  const { resumes, isLoading, user } = useResumes();
  return (
    <div className="my-1 ml-5 space-y-1 border-l pl-4 text-sm text-(--subtle)">
      {isLoading ? <p className="py-2">Memuat…</p> : (
        <>
          {!resumes.length && <p className="py-2 text-xs">Belum ada resume</p>}
          {resumes.map(({ id, title }) => (
            <Link key={id} href={`/resumes/${id}`} className="block truncate py-2 hover:text-(--blue)">
              {title || "Tanpa judul"}
            </Link>
          ))}
          {(user.plan === "pro" || user.resume_credits > 0) && (
            <Link href="/resumes/new" className="flex items-center gap-1.5 py-2 text-(--blue)">
              <Plus size={16} aria-hidden="true" /> Resume Baru
            </Link>
          )}
        </>
      )}
    </div>
  );
}

function Navigation({ close }: { close?: () => void }) {
  const path = usePathname();
  const { user, logout } = useAuth();
  const [expanded, setExpanded] = useState(false);
  const [leaving, setLeaving] = useState(false);
  const item = (active: boolean) =>
    `flex w-full cursor-pointer items-center gap-3 rounded-xl px-3.5 py-3 text-sm font-medium transition-colors ${
      active ? "bg-accent text-(--blue)" : "text-(--subtle) hover:bg-(--tint) hover:text-(--ink)"
    }`;

  async function signOut() {
    setLeaving(true);
    try {
      await logout();
    } catch {
      // AuthProvider clears the local session even if the API is unavailable.
    }
    window.location.replace("/login");
  }

  return (
    <>
      <div className="flex min-h-20 items-center px-2" onClick={close}>
        <Brand href="/dashboard" />
      </div>
      <nav
        aria-label="Navigasi aplikasi"
        className="-mx-2 min-h-0 flex-1 space-y-1 overflow-y-auto px-2 py-5"
        onClick={(event) => {
          if ((event.target as Element).closest("a")) close?.();
        }}
      >
        <Link href="/dashboard" aria-current={path === "/dashboard" ? "page" : undefined} className={item(path === "/dashboard")}>
          <LayoutDashboard size={18} aria-hidden="true" /> Dashboard
        </Link>
        <button
          type="button"
          aria-expanded={expanded}
          onClick={() => setExpanded(!expanded)}
          className={item(path.startsWith("/resumes/") && path !== "/resumes/analyze")}
        >
          <FileText size={18} aria-hidden="true" /> Resume Saya
          <ChevronDown size={16} className={`ml-auto ${expanded ? "rotate-180" : ""}`} aria-hidden="true" />
        </button>
        {expanded && <ResumeLinks />}
        <Link href="/resumes/analyze" aria-current={path === "/resumes/analyze" ? "page" : undefined} className={item(path === "/resumes/analyze")}>
          <FileSearch size={18} aria-hidden="true" /> Analisis Resume
          <span className="ml-auto text-xs text-(--blue)">Beta</span>
        </Link>
        <Link href="/dashboard/loker" aria-current={path.startsWith("/dashboard/loker") ? "page" : undefined} className={item(path.startsWith("/dashboard/loker"))}>
          <BriefcaseBusiness size={18} aria-hidden="true" /> Loker
        </Link>
      </nav>
      <div className="border-t py-4">
        {user && (
          <div className="mb-3 flex items-center gap-3 px-2">
            <span className="grid size-10 shrink-0 place-items-center rounded-full bg-accent text-base font-semibold text-(--blue)">
              {user.name.trim().charAt(0).toUpperCase()}
            </span>
            <div className="min-w-0">
              <p className="truncate text-sm font-semibold">{user.name}</p>
              <p className="truncate text-xs text-(--subtle)">{user.email}</p>
            </div>
          </div>
        )}
        {user && path !== "/dashboard" && (
          <CreditBadge plan={user.plan} credits={user.resume_credits} className="mb-3 ml-2" />
        )}
        <div className="flex items-center justify-between gap-2">
          <button type="button" disabled={leaving} className={item(false)} onClick={signOut}>
            <LogOut size={17} aria-hidden="true" /> {leaving ? "Keluar…" : "Keluar"}
          </button>
          <div className="hidden lg:block"><ThemeToggle /></div>
        </div>
      </div>
    </>
  );
}

export function Sidebar() {
  const [open, setOpen] = useState(false);
  return (
    <>
      <aside className="hidden w-64 shrink-0 flex-col border-r px-4 lg:flex">
        <Navigation />
      </aside>
      <header className="flex h-17 shrink-0 items-center justify-between border-b px-4 lg:hidden">
        <Brand href="/dashboard" />
        <div className="flex items-center">
          <ThemeToggle />
          <Dialog open={open} onOpenChange={setOpen}>
            <DialogTrigger className="grid size-10 place-items-center" aria-label="Buka menu">
              <Menu size={23} aria-hidden="true" />
            </DialogTrigger>
            <DialogContent
              className={`${styles.workspace} top-0 left-0 flex h-dvh w-76 max-w-[94vw] translate-x-0 translate-y-0 flex-col gap-0 border-0 px-4 py-0 sm:rounded-none`}
              aria-describedby={undefined}
            >
              <DialogTitle className="sr-only">Menu aplikasi</DialogTitle>
              <Navigation close={() => setOpen(false)} />
            </DialogContent>
          </Dialog>
        </div>
      </header>
    </>
  );
}
