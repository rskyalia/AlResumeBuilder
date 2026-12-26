import { Coins, Zap } from "lucide-react";
import { cn } from "@/lib/utils";

export interface CreditBadgeProps {
  plan: "free" | "pro";
  credits: number;
  className?: string;
}

export function CreditBadge({ plan, credits, className }: CreditBadgeProps) {
  const pro = plan === "pro";
  const Icon = pro ? Zap : Coins;
  return (
    <span className={cn(
      "inline-flex items-center gap-2 rounded-full bg-(--tint) px-3 py-1.5 text-xs font-semibold text-(--blue)",
      !pro && credits === 0 && "bg-rose-500/10 text-(--error)",
      className,
    )}>
      <Icon size={15} aria-hidden="true" />
      {pro ? "Pro" : `Gratis · ${credits} kredit`}
    </span>
  );
}

export default CreditBadge;
