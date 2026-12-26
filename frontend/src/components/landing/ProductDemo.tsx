"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Check, Pause, Play } from "lucide-react";
import { Dialog, DialogContent, DialogDescription, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import brand from "./Brand.module.css";
import styles from "./Landing.module.css";

const slides = [
  {
    title: "Mulai dengan pengalamanmu",
    description: "Isi profil atau unggah resume yang sudah kamu punya.",
    label: "Pengalaman kerja",
    sample: "Mengelola konten media sosial untuk tiga merek.",
  },
  {
    title: "Periksa hasil analisis",
    description: "Cek skor ATS dan lihat saran untuk tiap bagian resume.",
    label: "Contoh saran AI",
    sample: "Tambahkan hasil yang terukur, seperti kenaikan interaksi atau jumlah audiens.",
  },
  {
    title: "Perjelas pencapaianmu",
    description: "Sesuaikan saran dengan hasil kerjamu, lalu unduh resume sebagai PDF.",
    label: "Pengalaman setelah diedit",
    sample: "Meningkatkan interaksi media sosial tiga merek sebesar 24% dalam enam bulan.",
  },
];

export function ProductDemo() {
  const [open, setOpen] = useState(false);
  const [slide, setSlide] = useState(0);
  const [playing, setPlaying] = useState(false);
  const current = slides[slide];
  const last = slide === slides.length - 1;

  useEffect(() => {
    if (!playing || !open || last) return;
    const timer = window.setTimeout(() => setSlide(slide + 1), 6000);
    return () => window.clearTimeout(timer);
  }, [open, playing, slide, last]);

  return (
    <Dialog open={open} onOpenChange={(next) => {
      setOpen(next);
      setSlide(0);
      setPlaying(next && !window.matchMedia("(prefers-reduced-motion: reduce)").matches);
    }}>
      <DialogTrigger className={styles.play} aria-label="Putar demo AlresumeBuilder">
        <Play size={17} fill="currentColor" aria-hidden="true" />
      </DialogTrigger>
      <DialogContent className={`${brand.theme} w-[92%] gap-5 rounded-3xl p-7 sm:rounded-3xl sm:p-9`}>
        <div className="text-sm text-(--subtle)">Demo AlresumeBuilder · {slide + 1} dari {slides.length}</div>
        <div aria-live="polite">
          <DialogTitle className={`${brand.title} text-[2.4rem] leading-none`}>{current.title}</DialogTitle>
          <DialogDescription className="mt-3 leading-relaxed">{current.description}</DialogDescription>
          <div className="mt-5 rounded-2xl bg-(--tint) p-5">
            <div className="mb-2 flex items-center gap-2 text-sm font-semibold">
              {last && <Check size={16} aria-hidden="true" />} {current.label}
            </div>
            <p className="text-sm leading-relaxed text-(--subtle)">{current.sample}</p>
          </div>
        </div>
        <div className="flex items-center justify-between gap-3">
          <button type="button" className="cursor-pointer text-sm" onClick={() => {
            if (last) setSlide(0);
            setPlaying(last || !playing);
          }}>
            {last ? "Ulangi demo" : playing ? <span className="flex items-center gap-1"><Pause size={14} /> Jeda</span> : "Putar"}
          </button>
          {last ? (
            <Link href="/register" className={brand.button}>Mulai Gratis</Link>
          ) : (
            <button type="button" className={brand.button} onClick={() => setSlide(slide + 1)}>Lanjut</button>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
}
