import Link from "next/link";

export function Brand({ href = "#beranda" }: { href?: string }) {
  return (
    <Link
      href={href}
      className="inline-flex items-center gap-2 text-lg font-medium tracking-[-0.045em] sm:text-xl"
    >
      <svg aria-hidden="true" width="29" height="29" viewBox="0 0 32 32" fill="currentColor">
        {Array.from({ length: 10 }, (_, index) => (
          <path key={index} d="M14.4 1h3.2L16.5 13h-1Z" transform={`rotate(${index * 36} 16 16)`} />
        ))}
      </svg>
      AlresumeBuilder
    </Link>
  );
}

export const navLinks = [
  { label: "Beranda", href: "#beranda" },
  { label: "Fitur", href: "#fitur" },
  { label: "Analisis", href: "#analisis" },
  { label: "Harga", href: "#harga" },
];
