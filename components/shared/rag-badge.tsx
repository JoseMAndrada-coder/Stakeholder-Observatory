import { cn, RAG_COLORS, RAG_LABELS } from "@/lib/utils";
import type { RagStatus } from "@/types";

interface RagBadgeProps {
  status: RagStatus;
  score?: number;
  size?: "sm" | "md" | "lg";
  showLabel?: boolean;
}

export function RagBadge({
  status,
  score,
  size = "md",
  showLabel = true,
}: RagBadgeProps) {
  const colors = RAG_COLORS[status];

  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 font-medium rounded-full border",
        colors.bg,
        colors.text,
        colors.border,
        size === "sm" && "px-2 py-0.5 text-xs",
        size === "md" && "px-2.5 py-1 text-xs",
        size === "lg" && "px-3 py-1.5 text-sm"
      )}
    >
      <span className={cn("rounded-full shrink-0", colors.dot,
        size === "sm" && "w-1.5 h-1.5",
        size === "md" && "w-2 h-2",
        size === "lg" && "w-2.5 h-2.5",
      )} />
      {score !== undefined && <span className="font-bold">{Math.round(score)}</span>}
      {showLabel && (
        <span>{RAG_LABELS[status]}</span>
      )}
    </span>
  );
}

interface RagDotProps {
  status: RagStatus;
  size?: number;
}

export function RagDot({ status, size = 8 }: RagDotProps) {
  const colors = RAG_COLORS[status];
  return (
    <span
      className={cn("rounded-full inline-block shrink-0", colors.dot)}
      style={{ width: size, height: size }}
    />
  );
}
