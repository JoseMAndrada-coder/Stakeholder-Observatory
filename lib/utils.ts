import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";
import { formatDistanceToNow, format, differenceInDays } from "date-fns";
import type { RagStatus, Severity, Stance, InfluenceLevel } from "@/types";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

// ─── Date helpers ─────────────────────────────────────────────────────────────

export function formatDate(date: string | Date | null | undefined): string {
  if (!date) return "—";
  return format(new Date(date), "d MMM yyyy");
}

export function formatRelative(date: string | Date | null | undefined): string {
  if (!date) return "Never";
  return formatDistanceToNow(new Date(date), { addSuffix: true });
}

export function daysSince(date: string | Date | null | undefined): number {
  if (!date) return 9999;
  return differenceInDays(new Date(), new Date(date));
}

export function daysUntil(date: string | Date | null | undefined): number {
  if (!date) return 9999;
  return differenceInDays(new Date(date), new Date());
}

// ─── RAG helpers ──────────────────────────────────────────────────────────────

export function scoreToRag(score: number): RagStatus {
  if (score >= 75) return "green";
  if (score >= 45) return "amber";
  return "red";
}

export const RAG_COLORS: Record<RagStatus, { bg: string; text: string; border: string; dot: string }> = {
  green: {
    bg: "bg-emerald-50",
    text: "text-emerald-700",
    border: "border-emerald-200",
    dot: "bg-emerald-500",
  },
  amber: {
    bg: "bg-amber-50",
    text: "text-amber-700",
    border: "border-amber-200",
    dot: "bg-amber-500",
  },
  red: {
    bg: "bg-red-50",
    text: "text-red-700",
    border: "border-red-200",
    dot: "bg-red-500",
  },
};

export const RAG_LABELS: Record<RagStatus, string> = {
  green: "Healthy",
  amber: "At Risk",
  red: "Critical",
};

// ─── Severity helpers ─────────────────────────────────────────────────────────

export const SEVERITY_COLORS: Record<Severity, { bg: string; text: string }> = {
  low: { bg: "bg-slate-100", text: "text-slate-600" },
  medium: { bg: "bg-yellow-50", text: "text-yellow-700" },
  high: { bg: "bg-orange-50", text: "text-orange-700" },
  critical: { bg: "bg-red-50", text: "text-red-700" },
};

// ─── Stance helpers ───────────────────────────────────────────────────────────

export const STANCE_COLORS: Record<Stance, { bg: string; text: string }> = {
  supporter: { bg: "bg-emerald-50", text: "text-emerald-700" },
  neutral: { bg: "bg-slate-100", text: "text-slate-600" },
  blocker: { bg: "bg-red-50", text: "text-red-700" },
  unknown: { bg: "bg-slate-50", text: "text-slate-500" },
};

export const STANCE_LABELS: Record<Stance, string> = {
  supporter: "Supporter",
  neutral: "Neutral",
  blocker: "Blocker",
  unknown: "Unknown",
};

// ─── Influence helpers ────────────────────────────────────────────────────────

export const INFLUENCE_COLORS: Record<InfluenceLevel, { bg: string; text: string }> = {
  low: { bg: "bg-slate-100", text: "text-slate-500" },
  medium: { bg: "bg-blue-50", text: "text-blue-600" },
  high: { bg: "bg-indigo-50", text: "text-indigo-700" },
  critical: { bg: "bg-purple-50", text: "text-purple-700" },
};

// ─── Sentiment helpers ────────────────────────────────────────────────────────

export const SENTIMENT_COLORS = {
  positive: { bg: "bg-emerald-50", text: "text-emerald-700", hex: "#10b981" },
  neutral: { bg: "bg-slate-100", text: "text-slate-600", hex: "#64748b" },
  mixed: { bg: "bg-amber-50", text: "text-amber-700", hex: "#f59e0b" },
  negative: { bg: "bg-red-50", text: "text-red-700", hex: "#ef4444" },
};

// ─── Label formatters ─────────────────────────────────────────────────────────

export function labelify(value: string | null | undefined): string {
  if (!value) return "—";
  return value
    .replace(/_/g, " ")
    .replace(/\b\w/g, (c) => c.toUpperCase());
}

// ─── Number formatters ────────────────────────────────────────────────────────

export function formatScore(score: number): string {
  return Math.round(score).toString();
}

// ─── Array helpers ────────────────────────────────────────────────────────────

export function groupBy<T>(arr: T[], key: keyof T): Record<string, T[]> {
  return arr.reduce(
    (acc, item) => {
      const k = String(item[key]);
      if (!acc[k]) acc[k] = [];
      acc[k].push(item);
      return acc;
    },
    {} as Record<string, T[]>
  );
}
