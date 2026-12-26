"use client";

import { Sun, Moon } from "lucide-react";
import { useTheme } from "@/hooks/useTheme";

export function ThemeToggle() {
  const { isDark, toggleTheme } = useTheme();
  const Icon = isDark ? Sun : Moon;

  return (
    <button
      type="button"
      onClick={toggleTheme}
      aria-label={isDark ? "Gunakan tema terang" : "Gunakan tema gelap"}
      className="grid size-10 cursor-pointer place-items-center rounded-full transition-colors hover:bg-(--tint)"
    >
      <Icon size={18} aria-hidden="true" />
    </button>
  );
}
