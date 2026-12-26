"use client";

import Link from "next/link";
import { useState, type ComponentProps } from "react";
import { ArrowRight, Eye, EyeOff, LoaderCircle, LockKeyhole, Mail, UserRound } from "lucide-react";
import brand from "@/components/landing/Brand.module.css";

type FieldProps = ComponentProps<"input"> & {
  label: string;
  name: string;
  error?: string;
};

export function AuthField({ label, name, type, error, ...props }: FieldProps) {
  const [visible, setVisible] = useState(false);
  const password = type === "password";
  const Icon = password ? LockKeyhole : type === "email" ? Mail : UserRound;
  const Toggle = visible ? EyeOff : Eye;

  return (
    <div>
      <label htmlFor={name} className="mb-1.5 block text-sm font-medium">{label}</label>
      <div className="relative">
        <Icon size={17} aria-hidden="true" className="pointer-events-none absolute top-1/2 left-4 -translate-y-1/2 text-(--subtle)" />
        <input
          {...props}
          name={name}
          id={name}
          type={password && visible ? "text" : type}
          aria-invalid={!!error}
          aria-describedby={error ? `${name}-error` : undefined}
          className="h-12 w-full rounded-xl border border-(--line) bg-(--paper) pr-11 pl-11 text-base outline-none placeholder:text-(--subtle)/75 focus:border-(--blue) focus:ring-3 focus:ring-(--blue)/15 aria-invalid:border-red-500 sm:text-sm"
        />
        {password && (
          <button
            type="button"
            aria-label={`${visible ? "Sembunyikan" : "Tampilkan"} ${label.toLowerCase()}`}
            onClick={() => setVisible(!visible)}
            className="absolute inset-y-0 right-0 grid w-12 cursor-pointer place-items-center rounded-xl text-(--subtle) hover:text-(--blue)"
          >
            <Toggle size={18} aria-hidden="true" />
          </button>
        )}
      </div>
      {error && <p id={`${name}-error`} className="mt-1.5 text-xs text-(--error)">{error}</p>}
    </div>
  );
}

export function AuthForm({
  mode, onSubmit, busy, children,
}: {
  mode: "login" | "register";
  onSubmit: () => Promise<void>;
  busy: boolean;
  children: React.ReactNode;
}) {
  const [error, setError] = useState<string | null>(null);
  const login = mode === "login";

  return (
    <>
      <div className="mb-7 text-center">
        <h1 className="text-[2.45rem] leading-none sm:text-[3rem]">
          {login ? "Selamat datang " : "Buat akun "}
          <em>{login ? "kembali" : "gratis"}</em>
        </h1>
        <p className="mt-3 text-sm text-(--subtle)">
          {login ? "Masuk untuk melanjutkan resumemu." : "Daftar untuk mulai menyusun resume."}
        </p>
      </div>
      <form
        noValidate
        className="space-y-4"
        onSubmit={async (event) => {
          event.preventDefault();
          setError(null);
          try {
            await onSubmit();
          } catch (err) {
            const failure = err as { response?: { data?: { message?: string } } };
            setError(failure.response?.data?.message ?? "Gagal terhubung. Silakan coba lagi.");
          }
        }}
      >
        {error && <p role="alert" className="rounded-xl bg-rose-500/10 p-3 text-sm text-(--error)">{error}</p>}
        {children}
        <button type="submit" disabled={busy} className={`${brand.button} mt-2 flex w-full`}>
          {busy ? "Memproses…" : login ? "Masuk" : "Daftar"}
          {busy ? <LoaderCircle size={18} className="animate-spin" aria-hidden="true" /> : <ArrowRight size={18} aria-hidden="true" />}
        </button>
      </form>
      <p className="mt-6 text-center text-sm text-(--subtle)">
        {login ? "Belum punya akun? " : "Sudah punya akun? "}
        <Link href={login ? "/register" : "/login"} className="font-semibold text-(--blue) hover:underline">
          {login ? "Daftar sekarang" : "Masuk"}
        </Link>
      </p>
    </>
  );
}
