'use client';

import { useRef, useState, type ChangeEvent } from 'react';
import Image from 'next/image';
import { Camera, Loader2, Trash2, UserRound } from 'lucide-react';

import apiClient from '@/lib/api-client';
import { Button } from '@/components/ui/button';
import brand from '@/components/landing/Brand.module.css';

export interface PhotoUploadProps {
  resumeId: string;
  currentPhotoUrl: string | null;
  onChange: (photoUrl: string | null) => void;
}

const formats = ['image/jpg', 'image/jpeg', 'image/png', 'image/webp'];

export function PhotoUpload({ resumeId, currentPhotoUrl, onChange }: PhotoUploadProps) {
  const fileInput = useRef<HTMLInputElement>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const url = `/api/resumes/${resumeId}/photo`;

  async function upload(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    event.target.value = '';
    if (!file) return;
    if (file.type && !formats.includes(file.type)) {
      setError('Pilih foto dalam format JPG, PNG, atau WebP.');
      return;
    }
    if (file.size > 2 * 1024 * 1024) {
      setError('Ukuran foto melebihi 2 MB. Pilih file yang lebih kecil.');
      return;
    }

    setError(null);
    setBusy(true);
    try {
      const data = new FormData();
      data.append('photo', file);
      const res = await apiClient.post<{ data: { photo_url: string } }>(url, data, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
      onChange(res.data.data.photo_url);
    } catch {
      setError('Foto gagal diunggah. Silakan coba lagi.');
    } finally {
      setBusy(false);
    }
  }

  async function removePhoto() {
    if (!window.confirm('Hapus foto profil dari resume ini?')) return;
    setError(null);
    setBusy(true);
    try {
      await apiClient.delete(url);
      onChange(null);
    } catch {
      setError('Foto gagal dihapus. Silakan coba lagi.');
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="relative isolate flex items-center gap-3 overflow-hidden rounded-t-3xl border-b bg-muted p-4 sm:gap-5 sm:px-7 sm:py-5 sm:[@media(max-height:700px)]:py-3">
      <Image
        src="/images/alpine-valley.png"
        alt=""
        fill
        sizes="(max-width: 1023px) 100vw, 950px"
        className={`${brand.scenery} -z-10 object-cover object-[center_84%] mask-[linear-gradient(100deg,transparent_35%,black_85%)] max-sm:opacity-15`}
      />
      <div className="relative grid size-14 shrink-0 place-items-center overflow-hidden rounded-full bg-background text-(--blue) shadow-sm ring-2 ring-white sm:size-18 dark:ring-border">
        {currentPhotoUrl ? (
          <Image unoptimized src={currentPhotoUrl} alt="Foto profil" fill className="object-cover" />
        ) : (
          <UserRound className="size-7 sm:size-8" strokeWidth={1.6} aria-hidden />
        )}
        {busy && (
          <span className="absolute inset-0 grid place-items-center bg-black/40 text-white" role="status">
            <Loader2 className="size-5 animate-spin" aria-hidden />
            <span className="sr-only">Memperbarui foto</span>
          </span>
        )}
      </div>
      <div className="space-y-2">
        <div className="flex flex-wrap items-center gap-2">
          <Button type="button" variant="outline" className="bg-background px-3.5 shadow-none"
            onClick={() => fileInput.current?.click()} disabled={busy} aria-describedby="photo-help">
            <Camera aria-hidden />{currentPhotoUrl ? 'Ganti foto' : 'Unggah foto'}
          </Button>
          {currentPhotoUrl && (
            <Button type="button" size="icon" variant="outline" className="text-(--error) shadow-none"
              onClick={removePhoto} disabled={busy} title="Hapus foto profil" aria-label="Hapus foto profil">
              <Trash2 aria-hidden />
            </Button>
          )}
        </div>
        <p id="photo-help" className="text-xs text-muted-foreground">JPG, PNG, WebP · <span className="whitespace-nowrap">Maks. 2 MB</span></p>
        {error && <p className="max-w-64 text-xs text-(--error)" role="alert">{error}</p>}
        <input ref={fileInput} type="file" accept={formats.join(',')} hidden onChange={upload} />
      </div>
    </div>
  );
}

export default PhotoUpload;
