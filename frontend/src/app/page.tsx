import Image from "next/image";
import Link from "next/link";
import {
  ArrowRight,
  Check,
  FileSearch,
  Globe,
  Mail,
  MailPlus,
  MessageCircle,
  Sparkles,
  Upload,
} from "lucide-react";
import { AuthRedirect } from "@/components/landing/AuthRedirect";
import { Brand, navLinks } from "@/components/landing/Brand";
import { FloatingNavbar } from "@/components/landing/FloatingNavbar";
import { HeroSection } from "@/components/landing/HeroSection";
import styles from "@/components/landing/Landing.module.css";

const features = [
  {
    icon: Sparkles,
    title: "Ringkasan profil",
    description: "Rangkum pengalaman dan keahlianmu dalam beberapa kalimat dengan bantuan AI.",
  },
  {
    icon: FileSearch,
    title: "Analisis ATS",
    description: "Lihat skor resume dan bagian yang sulit dibaca oleh sistem rekrutmen.",
  },
  {
    icon: MailPlus,
    title: "Surat lamaran",
    description: "Sesuaikan isi surat lamaran dengan posisi dan perusahaan yang kamu tuju.",
  },
  {
    icon: Upload,
    title: "Impor resume",
    description: "Unggah file PDF atau DOCX dan lanjutkan mengedit tanpa mengetik ulang.",
  },
];

const steps = [
  {
    title: "Unggah resume",
    description: "Pilih file PDF atau DOCX berukuran maksimal 5 MB.",
  },
  {
    title: "Periksa skor ATS",
    description: "Lihat skor keseluruhan dari 0 sampai 100 serta penilaian kontak, ringkasan, pengalaman, pendidikan, keahlian, dan format.",
  },
  {
    title: "Tinjau saran AI",
    description: "Cek kata kunci yang sudah ada dan yang masih kurang, lalu pelajari lima atau lebih saran perbaikan.",
  },
  {
    title: "Edit di AlresumeBuilder",
    description: "Pilih “Generate Resume” untuk memindahkan data ke editor dan menerapkan saran yang sesuai.",
  },
];

const plans = [
  {
    name: "Gratis",
    price: "Rp 0",
    period: "",
    perks: ["5 kredit resume", "Akses terbatas ke fitur AI", "Ekspor PDF dengan templat ATS"],
    cta: "Daftar Gratis",
  },
  {
    name: "Pro",
    price: "Rp 49.000",
    period: "/bulan",
    perks: ["Resume tanpa batas", "Akses penuh ke fitur AI", "Ekspor semua templat", "Dukungan prioritas"],
    cta: "Coba Pro",
  },
];

const contacts = [
  { href: "mailto:syahbanialif79@gmail.com", icon: Mail, label: "Email pengembang" },
  { href: "https://wa.me/6283112088830", icon: MessageCircle, label: "WhatsApp pengembang" },
  { href: "https://syahbanialif.vercel.app", icon: Globe, label: "Portofolio pengembang" },
];

export default function HomePage() {
  return (
    <div className={styles.page}>
      <AuthRedirect />
      <FloatingNavbar />
      <main>
        <HeroSection />

        <section id="fitur" className={`${styles.section} ${styles.features}`}>
          <h2 className="text-center">
            Siapkan lamaranmu <em>di satu tempat</em>
          </h2>
          <div className="mt-12 grid gap-x-9 gap-y-10 sm:grid-cols-2 lg:grid-cols-4">
            {features.map(({ icon: Icon, title, description }) => (
              <article key={title}>
                <div className="mb-4 grid size-12 place-items-center rounded-2xl bg-(--tint) text-(--blue)">
                  <Icon size={23} aria-hidden="true" />
                </div>
                <h3>{title}</h3>
                <p className="mt-2 text-[0.95rem]">{description}</p>
              </article>
            ))}
          </div>
        </section>

        <div className={styles.analysisBand}>
          <section id="analisis" className={`${styles.section} grid items-center gap-10 md:grid-cols-2 md:gap-16`}>
            <div>
              <h2>
                Sudah punya resume?{" "}
                <em>Cek skor ATS-nya.</em>
              </h2>
              <p className="mt-5 max-w-md">
                Cari tahu bagian mana yang perlu kamu perbaiki sebelum mengirim lamaran berikutnya.
              </p>
              <Link href="/resumes/analyze" className={`mt-7 inline-flex ${styles.button}`}>
                Analisis Resume <ArrowRight size={18} aria-hidden="true" />
              </Link>
            </div>
            <ol className="space-y-6">
              {steps.map(({ title, description }, index) => (
                <li key={title} className="flex gap-5">
                  <span className="mt-0.5 font-semibold text-(--blue)" aria-hidden="true">
                    0{index + 1}
                  </span>
                  <div>
                    <h3>{title}</h3>
                    <p className="mt-1 text-[0.95rem]">{description}</p>
                  </div>
                </li>
              ))}
            </ol>
          </section>
        </div>

        <section id="harga" className={styles.section}>
          <h2 className="text-center">Pilih paket <em>yang sesuai</em></h2>
          <div className="mx-auto mt-12 grid max-w-3xl gap-6 sm:grid-cols-2">
            {plans.map((plan) => (
              <article
                key={plan.name}
                className={`flex flex-col rounded-3xl border p-7 sm:p-8 ${
                  plan.name === "Pro" ? "border-(--blue) bg-(--tint)" : "border-(--line)"
                }`}
              >
                <div className="flex items-center justify-between">
                  <h3>{plan.name}</h3>
                  {plan.name === "Pro" && (
                    <span className="text-sm font-medium text-(--blue)">Paling populer</span>
                  )}
                </div>
                <div className="mt-3 text-4xl font-semibold tracking-tight">
                  {plan.price}
                  <span className="text-base font-normal text-(--subtle)">{plan.period}</span>
                </div>
                <ul className="my-7 flex-1 space-y-3 text-[0.95rem] text-(--subtle)">
                  {plan.perks.map((perk) => (
                    <li key={perk} className="flex items-center gap-3">
                      <Check size={18} className="shrink-0 text-(--blue)" aria-hidden="true" />
                      {perk}
                    </li>
                  ))}
                </ul>
                <Link href="/register" className={`inline-flex ${styles.button}`}>{plan.cta}</Link>
              </article>
            ))}
          </div>
        </section>

        <section className={styles.closing}>
          <div className={styles.valley}>
            <Image src="/images/alpine-valley.png" alt="" fill sizes="100vw" />
          </div>
          <h2>Siap membuat <em>resume?</em></h2>
          <div className="mt-7 flex flex-wrap items-center justify-center gap-x-6 gap-y-4">
            <Link href="/register" className={`inline-flex ${styles.button}`}>
              Mulai Gratis <ArrowRight size={18} aria-hidden="true" />
            </Link>
            <Link href="/login" className={styles.link}>Sudah punya akun? Masuk</Link>
          </div>
        </section>
      </main>

      <footer className={`${styles.footer} text-sm`}>
        <div className="grid gap-10 py-14 sm:grid-cols-[2fr_1fr_1fr]">
          <div>
            <div className="text-(--ink)"><Brand /></div>
            <p className="mt-3 max-w-xs">
              Buat resume profesional, periksa skor ATS, dan unduh hasilnya dalam format PDF.
            </p>
            <div className="mt-4 flex gap-4">
              {contacts.map(({ href, icon: Icon, label }) => (
                <a key={href} href={href} aria-label={label} target="_blank" rel="noopener noreferrer">
                  <Icon size={19} aria-hidden="true" />
                </a>
              ))}
            </div>
          </div>
          <nav aria-label="Navigasi footer" className="grid content-start gap-2">
            <strong className="mb-1 text-(--ink)">Navigasi</strong>
            {navLinks.map(({ label, href }) => <a key={href} href={href}>{label}</a>)}
          </nav>
          <nav aria-label="Akun" className="grid content-start gap-2">
            <strong className="mb-1 text-(--ink)">Akun</strong>
            <Link href="/register">Daftar</Link>
            <Link href="/login">Masuk</Link>
            <Link href="/dashboard">Dashboard</Link>
            <Link href="/resumes/analyze">Analisis Resume</Link>
          </nav>
        </div>
        <div className="flex flex-wrap justify-between gap-2 border-t border-(--line) py-5 text-xs">
          <p>© {new Date().getFullYear()} AlresumeBuilder</p>
          <p>
            Dibuat oleh{" "}
            <a href="https://syahbanialif.vercel.app" target="_blank" rel="noopener noreferrer">
              Muhammad Alif Sya&apos;bani
            </a>
          </p>
        </div>
      </footer>
    </div>
  );
}
