import Image from "next/image";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { Brand } from "@/components/landing/Brand";
import { ThemeToggle } from "@/components/landing/ThemeToggle";
import brand from "@/components/landing/Brand.module.css";

export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className={`${brand.theme} relative isolate flex min-h-svh flex-col`}>
      <div className="pointer-events-none absolute inset-x-0 bottom-0 -z-10 h-[90%] mask-t-from-55% mask-t-to-100%">
        <Image
          src="/images/alpine-valley.png"
          alt=""
          fill
          sizes="(max-width: 768px) 1000px, 100vw"
          preload
          className={`${brand.scenery} object-cover object-[14%_70%] md:object-[50%_80%]`}
        />
      </div>
      <header className="mx-auto flex h-18 w-full max-w-[1440px] items-center justify-between px-5 sm:h-22 sm:px-[5%]">
        <Brand href="/" />
        <div className="flex items-center gap-3 sm:gap-6">
          <ThemeToggle />
          <Link href="/" aria-label="Kembali ke beranda" className="flex items-center gap-2 text-sm font-medium hover:text-(--blue)">
            <ArrowLeft size={18} aria-hidden="true" />
            <span className="hidden sm:inline">Beranda</span>
          </Link>
        </div>
      </header>
      <main className="flex flex-1 items-center justify-center px-4 pt-5 pb-[max(5rem,12svh)]">
        <div className="w-full max-w-[440px] rounded-[1.75rem] border border-(--line) bg-(--paper)/95 px-6 py-8 shadow-[0_18px_65px_-18px_rgba(26,58,99,0.25)] backdrop-blur-md sm:p-10">
          {children}
        </div>
      </main>
    </div>
  );
}
