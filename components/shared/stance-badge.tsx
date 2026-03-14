import { cn, STANCE_COLORS, STANCE_LABELS } from "@/lib/utils";
import type { Stance } from "@/types";

interface StanceBadgeProps {
  stance: Stance;
  size?: "sm" | "md";
}

export function StanceBadge({ stance, size = "md" }: StanceBadgeProps) {
  const colors = STANCE_COLORS[stance];
  return (
    <span
      className={cn(
        "inline-flex items-center font-medium rounded-full",
        colors.bg,
        colors.text,
        size === "sm" ? "px-2 py-0.5 text-xs" : "px-2.5 py-1 text-xs"
      )}
    >
      {STANCE_LABELS[stance]}
    </span>
  );
}
