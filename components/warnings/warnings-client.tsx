"use client";

import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { SeverityBadge } from "@/components/shared/severity-badge";
import { LoadingSpinner } from "@/components/shared/loading";
import { EmptyState } from "@/components/shared/empty-state";
import { formatRelative, labelify, cn } from "@/lib/utils";
import {
  AlertTriangle,
  CheckCircle2,
  Eye,
  X,
  User,
  FolderOpen,
  Target,
} from "lucide-react";
import Link from "next/link";
import { useState } from "react";

async function fetchWarnings(status: string) {
  const res = await fetch(`/api/warnings?status=${status}`);
  if (!res.ok) throw new Error("Failed to fetch warnings");
  return res.json();
}

async function updateWarning(id: string, status: string) {
  const res = await fetch("/api/warnings", {
    method: "PATCH",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ id, status }),
  });
  if (!res.ok) throw new Error("Failed to update warning");
  return res.json();
}

const WARNING_TYPE_LABELS: Record<string, string> = {
  no_recent_interaction: "No Recent Interaction",
  overdue_follow_up: "Overdue Follow-up",
  sentiment_decline: "Sentiment Decline",
  blocker_before_milestone: "Blocker Before Milestone",
  health_decline: "Health Score Decline",
  coverage_risk: "Coverage Risk",
  initiative_risk: "Initiative Risk",
};

export function WarningsClient() {
  const [statusFilter, setStatusFilter] = useState("open");
  const qc = useQueryClient();

  const { data: warnings, isLoading } = useQuery({
    queryKey: ["warnings", statusFilter],
    queryFn: () => fetchWarnings(statusFilter),
  });

  const { mutate: updateStatus } = useMutation({
    mutationFn: ({ id, status }: { id: string; status: string }) =>
      updateWarning(id, status),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["warnings"] });
      qc.invalidateQueries({ queryKey: ["dashboard"] });
    },
  });

  const critical = warnings?.filter((w: any) => w.severity === "critical") ?? [];
  const high = warnings?.filter((w: any) => w.severity === "high") ?? [];
  const other = warnings?.filter(
    (w: any) => w.severity !== "critical" && w.severity !== "high"
  ) ?? [];

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-slate-900">
            Warnings & Risks
          </h2>
          <p className="text-sm text-slate-500 mt-1">
            Automatically detected risks across your stakeholder landscape.
          </p>
        </div>
        <div className="flex gap-2">
          {["open", "acknowledged", "resolved"].map((s) => (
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
      ) : warnings?.length === 0 ? (
        <EmptyState
          icon={CheckCircle2}
          title="No warnings"
          description={`No ${statusFilter} warnings found.`}
        />
      ) : (
        <div className="space-y-6">
          {critical.length > 0 && (
            <WarningSection
              title="Critical"
              warnings={critical}
              onUpdate={updateStatus}
              currentStatus={statusFilter}
            />
          )}
          {high.length > 0 && (
            <WarningSection
              title="High"
              warnings={high}
              onUpdate={updateStatus}
              currentStatus={statusFilter}
            />
          )}
          {other.length > 0 && (
            <WarningSection
              title="Medium & Low"
              warnings={other}
              onUpdate={updateStatus}
              currentStatus={statusFilter}
            />
          )}
        </div>
      )}
    </div>
  );
}

function WarningSection({
  title,
  warnings,
  onUpdate,
  currentStatus,
}: {
  title: string;
  warnings: any[];
  onUpdate: (args: { id: string; status: string }) => void;
  currentStatus: string;
}) {
  return (
    <div>
      <h3 className="text-xs font-semibold text-slate-500 uppercase tracking-wide mb-3">
        {title} ({warnings.length})
      </h3>
      <div className="space-y-3">
        {warnings.map((w) => (
          <WarningCard
            key={w.id}
            warning={w}
            onUpdate={onUpdate}
            currentStatus={currentStatus}
          />
        ))}
      </div>
    </div>
  );
}

function WarningCard({
  warning: w,
  onUpdate,
  currentStatus,
}: {
  warning: any;
  onUpdate: (args: { id: string; status: string }) => void;
  currentStatus: string;
}) {
  const name =
    w.stakeholder?.name || w.stakeholderGroup?.name || w.initiative?.name;
  const href = w.stakeholder
    ? `/stakeholders/${w.stakeholder.id}`
    : undefined;

  return (
    <div
      className={cn(
        "bg-white rounded-xl border p-5",
        w.severity === "critical"
          ? "border-red-200"
          : w.severity === "high"
            ? "border-orange-200"
            : "border-slate-200"
      )}
    >
      <div className="flex items-start justify-between gap-4">
        <div className="flex items-start gap-3 flex-1">
          <div className="mt-0.5">
            <AlertTriangle
              className={cn(
                "w-4 h-4",
                w.severity === "critical"
                  ? "text-red-500"
                  : w.severity === "high"
                    ? "text-orange-500"
                    : "text-amber-500"
              )}
            />
          </div>
          <div className="flex-1">
            <div className="flex items-center gap-2 flex-wrap mb-1">
              <SeverityBadge severity={w.severity} />
              <span className="text-xs font-medium text-slate-600 bg-slate-100 px-2 py-0.5 rounded-full">
                {WARNING_TYPE_LABELS[w.type] ?? labelify(w.type)}
              </span>
              {name && (
                <span className="text-xs text-slate-400 flex items-center gap-1">
                  {w.stakeholder ? (
                    <User className="w-3 h-3" />
                  ) : w.stakeholderGroup ? (
                    <FolderOpen className="w-3 h-3" />
                  ) : (
                    <Target className="w-3 h-3" />
                  )}
                  {href ? (
                    <Link
                      href={href}
                      className="hover:text-indigo-600 transition-colors"
                    >
                      {name}
                    </Link>
                  ) : (
                    name
                  )}
                </span>
              )}
            </div>
            <p className="text-sm text-slate-700 leading-relaxed">
              {w.description}
            </p>
            <p className="text-xs text-slate-400 mt-1.5">
              Triggered {formatRelative(w.triggeredAt)}
            </p>
          </div>
        </div>

        {/* Actions */}
        <div className="flex gap-2 shrink-0">
          {currentStatus === "open" && (
            <button
              onClick={() => onUpdate({ id: w.id, status: "acknowledged" })}
              className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-slate-600 border border-slate-200 rounded-lg hover:bg-slate-50 transition-colors"
            >
              <Eye className="w-3 h-3" />
              Acknowledge
            </button>
          )}
          {(currentStatus === "open" || currentStatus === "acknowledged") && (
            <button
              onClick={() => onUpdate({ id: w.id, status: "resolved" })}
              className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-emerald-700 bg-emerald-50 rounded-lg hover:bg-emerald-100 transition-colors"
            >
              <CheckCircle2 className="w-3 h-3" />
              Resolve
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
