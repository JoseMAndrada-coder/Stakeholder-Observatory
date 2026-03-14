"use client";

import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { LoadingSpinner } from "@/components/shared/loading";
import { EmptyState } from "@/components/shared/empty-state";
import { formatRelative, labelify, cn } from "@/lib/utils";
import {
  Zap,
  CheckCircle2,
  X,
  ChevronRight,
  User,
  FolderOpen,
  Target,
} from "lucide-react";
import Link from "next/link";
import { useState } from "react";

async function fetchRecommendations(status: string) {
  const res = await fetch(`/api/recommendations?status=${status}`);
  if (!res.ok) throw new Error("Failed");
  return res.json();
}

async function updateRecommendation(id: string, status: string) {
  const res = await fetch("/api/recommendations", {
    method: "PATCH",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ id, status }),
  });
  if (!res.ok) throw new Error("Failed");
  return res.json();
}

const PRIORITY_STYLES: Record<string, { border: string; dot: string; badge: string }> = {
  critical: {
    border: "border-l-red-500",
    dot: "bg-red-500",
    badge: "bg-red-50 text-red-700",
  },
  high: {
    border: "border-l-orange-400",
    dot: "bg-orange-400",
    badge: "bg-orange-50 text-orange-700",
  },
  medium: {
    border: "border-l-amber-400",
    dot: "bg-amber-400",
    badge: "bg-amber-50 text-amber-700",
  },
  low: {
    border: "border-l-slate-300",
    dot: "bg-slate-300",
    badge: "bg-slate-100 text-slate-600",
  },
};

export function RecommendationsClient() {
  const [statusFilter, setStatusFilter] = useState("open");
  const qc = useQueryClient();

  const { data: recommendations, isLoading } = useQuery({
    queryKey: ["recommendations", statusFilter],
    queryFn: () => fetchRecommendations(statusFilter),
  });

  const { mutate: updateStatus } = useMutation({
    mutationFn: ({ id, status }: { id: string; status: string }) =>
      updateRecommendation(id, status),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["recommendations"] });
      qc.invalidateQueries({ queryKey: ["dashboard"] });
    },
  });

  const grouped = recommendations?.reduce(
    (acc: Record<string, any[]>, rec: any) => {
      const key = rec.priority;
      if (!acc[key]) acc[key] = [];
      acc[key].push(rec);
      return acc;
    },
    {}
  ) ?? {};

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-slate-900">
            Recommended Actions
          </h2>
          <p className="text-sm text-slate-500 mt-1">
            Prioritised actions to improve stakeholder health and reduce risk.
          </p>
        </div>
        <div className="flex gap-2">
          {["open", "actioned", "dismissed"].map((s) => (
            <button
              key={s}
              onClick={() => setStatusFilter(s)}
              className={cn(
                "px-3 py-1.5 text-sm font-medium rounded-lg transition-colors",
                statusFilter === s
                  ? "bg-indigo-600 text-white"
                  : "border border-slate-200 text-slate-500 hover:bg-slate-50"
              )}
            >
              {labelify(s)}
            </button>
          ))}
        </div>
      </div>

      {isLoading ? (
        <LoadingSpinner />
      ) : recommendations?.length === 0 ? (
        <EmptyState
          icon={CheckCircle2}
          title={statusFilter === "open" ? "No open actions" : `No ${statusFilter} actions`}
          description={
            statusFilter === "open"
              ? "Great work — no recommended actions at this time."
              : undefined
          }
        />
      ) : (
        <div className="space-y-6">
          {["critical", "high", "medium", "low"]
            .filter((p) => grouped[p]?.length > 0)
            .map((priority) => (
              <div key={priority}>
                <h3 className="flex items-center gap-2 text-xs font-semibold text-slate-500 uppercase tracking-wide mb-3">
                  <span
                    className={cn(
                      "w-2 h-2 rounded-full",
                      PRIORITY_STYLES[priority].dot
                    )}
                  />
                  {labelify(priority)} Priority ({grouped[priority].length})
                </h3>
                <div className="space-y-3">
                  {grouped[priority].map((rec: any) => (
                    <RecommendationCard
                      key={rec.id}
                      rec={rec}
                      priority={priority}
                      onUpdate={updateStatus}
                      currentStatus={statusFilter}
                    />
                  ))}
                </div>
              </div>
            ))}
        </div>
      )}
    </div>
  );
}

function RecommendationCard({
  rec,
  priority,
  onUpdate,
  currentStatus,
}: {
  rec: any;
  priority: string;
  onUpdate: (args: { id: string; status: string }) => void;
  currentStatus: string;
}) {
  const styles = PRIORITY_STYLES[priority] ?? PRIORITY_STYLES.low;
  const name =
    rec.stakeholder?.name || rec.stakeholderGroup?.name || rec.initiative?.name;
  const href = rec.stakeholder ? `/stakeholders/${rec.stakeholder.id}` : undefined;

  return (
    <div
      className={cn(
        "bg-white rounded-xl border border-slate-200 border-l-4 p-5",
        styles.border
      )}
    >
      <div className="flex items-start justify-between gap-4">
        <div className="flex-1">
          <div className="flex items-center gap-2 flex-wrap mb-2">
            <span
              className={cn(
                "text-xs font-semibold px-2 py-0.5 rounded-full",
                styles.badge
              )}
            >
              {labelify(priority)}
            </span>
            <span className="text-xs text-slate-400 bg-slate-100 px-2 py-0.5 rounded-full">
              {labelify(rec.type)}
            </span>
            {name && (
              <span className="text-xs text-slate-500 flex items-center gap-1">
                {rec.stakeholder ? (
                  <User className="w-3 h-3" />
                ) : rec.stakeholderGroup ? (
                  <FolderOpen className="w-3 h-3" />
                ) : (
                  <Target className="w-3 h-3" />
                )}
                {href ? (
                  <Link
                    href={href}
                    className="hover:text-indigo-600 transition-colors font-medium"
                  >
                    {name}
                  </Link>
                ) : (
                  <span className="font-medium">{name}</span>
                )}
              </span>
            )}
          </div>
          <p className="text-sm font-medium text-slate-800 leading-relaxed mb-2">
            {rec.recommendationText}
          </p>
          <p className="text-xs text-slate-400 leading-relaxed">
            <span className="font-medium text-slate-500">Why: </span>
            {rec.rationale}
          </p>
        </div>

        <div className="flex flex-col gap-2 shrink-0">
          {currentStatus === "open" && (
            <>
              <button
                onClick={() => onUpdate({ id: rec.id, status: "actioned" })}
                className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-emerald-700 bg-emerald-50 rounded-lg hover:bg-emerald-100 transition-colors"
              >
                <CheckCircle2 className="w-3 h-3" />
                Done
              </button>
              <button
                onClick={() => onUpdate({ id: rec.id, status: "dismissed" })}
                className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-slate-500 border border-slate-200 rounded-lg hover:bg-slate-50 transition-colors"
              >
                <X className="w-3 h-3" />
                Dismiss
              </button>
            </>
          )}
          {href && (
            <Link
              href={href}
              className="flex items-center gap-1 text-xs text-indigo-600 hover:text-indigo-700 mt-1"
            >
              View <ChevronRight className="w-3 h-3" />
            </Link>
          )}
        </div>
      </div>
    </div>
  );
}
