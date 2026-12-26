"use client";

import { useRef, useState } from "react";
import { Upload, FileText, X } from "lucide-react";
import { cn } from "@/lib/utils";

interface FileUploadZoneProps {
  file: File | null;
  onFileSelect: (file: File | null) => void;
  accept?: string;
  disabled?: boolean;
}

export function FileUploadZone({
  file,
  onFileSelect,
  accept = ".pdf,.doc,.docx",
  disabled = false,
}: FileUploadZoneProps) {
  const input = useRef<HTMLInputElement>(null);
  const [dragging, setDragging] = useState(false);
  const Icon = file ? FileText : Upload;

  return (
    <div
      className={cn(
        "relative rounded-3xl border border-dashed text-center transition-colors focus-within:ring-2 focus-within:ring-ring",
        dragging || file ? "border-primary/40 bg-accent" : "bg-card hover:bg-muted",
        disabled && "pointer-events-none opacity-50",
      )}
      onDrop={(event) => {
        event.preventDefault();
        setDragging(false);
        const dropped = event.dataTransfer.files[0];
        if (!disabled && dropped) onFileSelect(dropped);
      }}
      onDragOver={(event) => {
        event.preventDefault();
        setDragging(true);
      }}
      onDragLeave={() => setDragging(false)}
    >
      <label className="flex cursor-pointer flex-col items-center gap-2 px-8 py-12">
        <input
          ref={input}
          type="file"
          accept={accept}
          disabled={disabled}
          className="sr-only"
          onChange={(event) => {
            const next = event.target.files?.[0];
            if (next) onFileSelect(next);
          }}
        />
        <span className="mb-2 grid size-14 place-items-center rounded-full bg-muted text-accent-foreground">
          <Icon size={24} aria-hidden="true" />
        </span>
        <span className="max-w-full font-medium wrap-anywhere">
          {file ? file.name : "Pilih file atau seret ke sini"}
        </span>
        <span className="text-sm text-muted-foreground">
          {file ? `${(file.size / 1024).toFixed(1)} KB` : "PDF atau DOCX, maksimal 5 MB"}
        </span>
      </label>
      {file && (
        <button
          type="button"
          disabled={disabled}
          aria-label="Batalkan pilihan file"
          className="absolute top-3 right-3 grid size-9 cursor-pointer place-items-center rounded-full bg-background"
          onClick={() => {
            if (input.current) input.current.value = "";
            onFileSelect(null);
          }}
        >
          <X size={17} aria-hidden="true" />
        </button>
      )}
    </div>
  );
}
