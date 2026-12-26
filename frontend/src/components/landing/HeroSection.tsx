import Image from "next/image";
import Link from "next/link";
import { ProductDemo } from "./ProductDemo";
import styles from "./Landing.module.css";
import brand from "./Brand.module.css";

function FeatureArc() {
  return (
    <div className={styles.arc} aria-hidden="true">
      <div className={styles.tile}>
        <svg viewBox="0 0 36 36" fill="none">
          <rect x="5" y="4" width="22" height="28" rx="4" fill="#19ae89" />
          <path d="M10 11h11M10 16h8" stroke="white" strokeWidth="2.5" strokeLinecap="round" />
          <circle cx="25" cy="24" r="9" fill="#73d8a8" />
          <path d="m21 24 3 3 5-6" stroke="white" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      </div>
      <div className={styles.tile}>
        <svg viewBox="0 0 36 36">
          <path d="M16 2C14 14 12 16 1 18c11 2 13 4 15 16 2-12 4-14 15-16C20 16 18 14 16 2" fill="#8562ed" />
          <path d="M29 0q-1 6-7 7 6 1 7 7 1-6 7-7-6-1-7-7" fill="#e18cf8" />
        </svg>
      </div>
      <div className={styles.tile}>
        <svg viewBox="0 0 36 36">
          <path fill="#1662d2" d="M3 13 33 3 18 24l-6 7V20Z" />
          <path fill="#2d98ff" d="M3 13Q0 12 4 11L32 3Q35 2 34 6L26 32q-1 3-3 0l-8-12 14-13L12 18Z" />
          <path fill="#8dcaff" d="M12 18 29 7 15 20l-3 11Z" />
        </svg>
      </div>
      <div className={styles.tile}>
        <svg viewBox="0 0 36 36" fill="none">
          <rect x="12" y="5" width="12" height="9" rx="3" stroke="#e76a24" strokeWidth="3" />
          <rect x="3" y="10" width="30" height="21" rx="5" fill="#f66b20" />
          <path d="M3 15q0-5 5-5h20q5 0 5 5v3q-15 7-30 0Z" fill="#ff9e45" />
          <rect x="16" y="18" width="4" height="7" rx="1" fill="white" />
        </svg>
      </div>
      <div className={styles.tile}>
        <svg viewBox="0 0 36 36" fill="none">
          <rect x="3" y="7" width="30" height="23" rx="5" fill="#ec4f66" />
          <path d="M4 10q0-3 5-3h18q5 0 5 3L18 21Z" fill="#ff8996" />
          <path d="m5 11 11 9q2 2 4 0l11-9" stroke="white" strokeWidth="2.5" strokeLinecap="round" />
        </svg>
      </div>
    </div>
  );
}

export function HeroSection() {
  return (
    <section id="beranda" className={styles.hero} aria-labelledby="hero-title">
      <div className={styles.landscape}>
        <Image
          src="/images/alpine-valley.png"
          className={brand.scenery}
          alt=""
          fill
          sizes="(max-width: 640px) 800px, 100vw"
          preload
        />
      </div>
      <FeatureArc />
      <div className={styles.badge}>
        5.000+ resume telah dibuat <span aria-hidden="true">🚀</span>
      </div>
      <h1 id="hero-title">
        Buat Resume<br />
        <em>Profesional</em> dengan AI
      </h1>
      <p>
        Susun resume, cek skor ATS, dan dapatkan saran AI untuk
        menonjolkan pengalamanmu di setiap lamaran.
      </p>
      <div className="flex items-center justify-center gap-3">
        <Link href="/register" className={`inline-flex ${styles.button} ${styles.primary}`}>
          Mulai Gratis
        </Link>
        <ProductDemo />
      </div>
    </section>
  );
}
