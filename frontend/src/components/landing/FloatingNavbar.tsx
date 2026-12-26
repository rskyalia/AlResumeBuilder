"use client";

import { useRef, useState } from "react";
import Link from "next/link";
import { Menu, X } from "lucide-react";
import { Brand, navLinks } from "./Brand";
import { ThemeToggle } from "./ThemeToggle";
import styles from "./Landing.module.css";

export function FloatingNavbar() {
  const [open, setOpen] = useState(false);
  const menuButton = useRef<HTMLButtonElement>(null);

  return (
    <header
      className={styles.header}
      onKeyDown={(event) => {
        if (open && event.key === "Escape") {
          setOpen(false);
          menuButton.current?.focus();
        }
      }}
      onBlur={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget)) setOpen(false);
      }}
    >
      <div className="mx-auto flex h-18 max-w-[1440px] items-center justify-between px-5 sm:h-22 sm:px-[5%] lg:gap-9">
        <div className="flex" onClick={() => setOpen(false)}>
          <Brand />
        </div>

        <nav aria-label="Navigasi utama" className="ml-auto hidden items-center gap-9 lg:flex">
          {navLinks.map(({ label, href }) => (
            <a key={href} href={href} className={styles.link}>{label}</a>
          ))}
        </nav>

        <div className="flex items-center justify-self-end gap-1 sm:gap-5">
          <ThemeToggle />
          <Link href="/login" className={`hidden sm:block ${styles.link}`}>Masuk</Link>
          <Link href="/register" className={`hidden sm:inline-flex ${styles.button}`}>
            Mulai Gratis
          </Link>
          <button
            ref={menuButton}
            type="button"
            aria-label={open ? "Tutup menu" : "Buka menu"}
            aria-expanded={open}
            aria-controls="mobile-nav"
            onClick={() => setOpen(!open)}
            className="grid size-10 cursor-pointer place-items-center lg:hidden"
          >
            {open ? <X /> : <Menu />}
          </button>
        </div>
      </div>

      {open && (
        <nav
          id="mobile-nav"
          aria-label="Menu seluler"
          className="grid max-h-[75svh] overflow-y-auto bg-(--paper) px-5 pb-5 shadow-lg lg:hidden"
          onClick={() => setOpen(false)}
        >
          {navLinks.map(({ label, href }) => (
            <a key={href} href={href} className={`py-3 ${styles.link}`}>{label}</a>
          ))}
          <Link href="/login" className={`py-3 sm:hidden ${styles.link}`}>Masuk</Link>
          <Link href="/register" className={`mt-2 inline-flex sm:hidden ${styles.button}`}>
            Mulai Gratis
          </Link>
        </nav>
      )}
    </header>
  );
}
