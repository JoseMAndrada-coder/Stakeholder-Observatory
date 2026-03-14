"use client";

import { useQuery } from "@tanstack/react-query";
import { RagBadge, RagDot } from "@/components/shared/rag-badge";
import { SeverityBadge } from "@/components/shared/severity-badge";
import { LoadingSpinner } from "@/components/shared/loading";
import { EmptyState } from "@/components/shared/empty-state";
import { formatDate, daysUntil, labelify, cn } from "@/lib/utils";
import {
  Target,
  Calendar,
  Users,
  AlertTriangle,
  Milestone,
  CheckCircle2,
  Clock,
  TrendingDown,
} from "lucide-react";
import Link from "next/link";

async function fetchInitiatives() {
  const res = await fetch("/api/initiatives");
  if (!res.ok) throw new Error("Failed to fetch initiatives");
  return res.json();
}

export function InitiativesClient() {
  const { data: initiatives, isLoading } = useQuery({
    queryKey: ["initiatives"],
    queryFn: fetchInitiatives,
  });

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold text-slate-900">Initiatives</h2>
        <p className="text-sm text-slate-500 mt-1">
          Programme health, milestones, and stakeholder engagement risk.
        </p>
      </div>

      {isLoading ? (
        <LoadingSpinner />
      ) : initiatives?.length === 0 ? (
        <EmptyState
          icon={Target}
          title="No initiatives yet"
          description="Create an initiative to start mapping stakeholder risk."
        />
      ) : (
        <div className="space-y-6">
          {initiatives?.map((initiative: any) => (
            <InitiativeCard key={initiative.id} initiative={initiative} />
          ))}
        </div>
      )}
    </div>
  );
}

function InitiativeCard({ initiative }: { initiative: any }) {
  const score = initiative.latestHealthScore?.scoreNumeric ?? 0;
  const rag = initiative.latestHealthScore?.ragStatus ?? "red";
  const warningCount = initiative.warnings?.length ?? 0;
  const criticalWarnings = initiative.warnings?.filter(
    (w: any) => w.severity === "critical"
  ).length ?? 0;
  const stakeholderCount = initiative.stakeholders?.length ?? 0;
  const groupCount = initiative.stakeholderGroups?.length ?? 0;

  const atRiskMilestones = initiative.milestones?.filter(
    (m: any) => m.status === "at_risk" || m.status === "missed"
  ) ?? [];

  const upcomingMilestones = initiative.milestones
    ?.filter((m: any) => m.status !== "completed" && m.status !== "missed")
    .sort((a: any, b: any) => new Date(a.dueDate).getTime() - new Date(b.dueDate).getTime())
    .slice(0, 3) ?? [];

  const blockers = initiative.stakeholders?.filter(
    (s: any) => s.stance === "blocker"
  ).length ?? 0;
  const supporters = initiative.stakeholders?.filter(
    (s: any) => s.stance === "supporter"
  ).length ?? 0;

  return (
    <div className="bg-white rounded-xl border border-slate-200 overflow-hidden">
      {/* Header */}
      <div className="p-6 border-b border-slate-100">
        <div className="flex items-start justify-between gap-4">
          <div className="flex items-center gap-4">
            <div className="flex items-center justify-center w-12 h-12 rounded-xl bg-indigo-50">
              <Target className="w-6 h-6 text-indigo-600" />
            </div>
            <div>
              <h3 className="text-lg font-bold text-slate-900">
                {initiative.name}
              </h3>
              <p className="text-sm text-slate-400 mt-0.5">{initiative.owner}</p>
              {initiative.description && (
                <p className="text-sm text-slate-500 mt-2 max-w-2xl">
                  {initiative.description}
                </p>
              )}
            </div>
          </div>
          <div className="flex flex-col items-end gap-2 shrink-0">
            <RagBadge status={rag} score={score} size="lg" />
            <span
              className={cn(
                "text-xs font-medium px-2.5 py-1 rounded-full",
                initiative.status === "active"
                  ? "bg-emerald-50 text-emerald-700"
                  : "bg-slate-100 text-slate-500"
              )}
            >
              {labelify(initiative.status)}
            </span>
          </div>
        </div>

        {/* Meta */}
        <div className="flex flex-wrap gap-4 mt-4">
          {initiative.startDate && (
            <span className="flex items-center gap-1.5 text-xs text-slate-500">
              <Calendar className="w-3.5 h-3.5 text-slate-400" />
              Started {formatDate(initiative.startDate)}
            </span>
          )}
          {initiative.endDate && (
            <span className="flex items-center gap-1.5 text-xs text-slate-500">
              <Calendar className="w-3.5 h-3.5 text-slate-400" />
              Target end {formatDate(initiative.endDate)}
            </span>
          )}
        </div>
      </div>

      {/* Stats row */}
      <div className="grid grid-cols-2 sm:grid-cols-4 divide-x divide-slate-100 border-b border-slate-100">
        <StatsCell
          label="Stakeholders"
          value={stakeholderCount}
          icon={<Users className="w-4 h-4 text-slate-400" />}
        />
        <StatsCell
          label="Groups"
          value={groupCount}
          icon={<Users className="w-4 h-4 text-slate-400" />}
        />
        <StatsCell
          label="Warnings"
          value={warningCount}
          icon={<AlertTriangle className="w-4 h-4 text-orange-400" />}
          alert={warningCount > 0}
          sub={criticalWarnings > 0 ? `${criticalWarnings} critical` : undefined}
        />
        <StatsCell
          label="Blockers"
          value={blockers}
          icon={<TrendingDown className="w-4 h-4 text-red-400" />}
          alert={blockers > 0}
        />
      </div>

      {/* Milestones + Stance */}
      <div className="p-6 grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Milestones */}
        <div>
          <h4 className="text-xs font-semibold text-slate-500 uppercase tracking-wide mb-3">
            Upcoming Milestones
          </h4>
          {upcomingMilestones.length === 0 ? (
            <p className="text-xs text-slate-400">No upcoming milestones</p>
          ) : (
            <div className="space-y-2">
              {upcomingMilestones.map((m: any) => {
                const days = daysUntil(m.dueDate);
                const statusColors: Record<string, string> = {
                  at_risk: "text-red-600 bg-red-50",
                  in_progress: "text-blue-600 bg-blue-50",
                  upcoming: "text-slate-600 bg-slate-100",
                  missed: "text-red-700 bg-red-100",
                };
                return (
                  <div
                    key={m.id}
                    className="flex items-center gap-3 p-3 rounded-lg bg-slate-50"
                  >
                    {m.status === "at_risk" || m.status === "missed" ? (
                      <AlertTriangle className="w-4 h-4 text-red-500 shrink-0" />
                    ) : (
                      <Milestone className="w-4 h-4 text-slate-400 shrink-0" />
                    )}
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium text-slate-800 truncate">
                        {m.name}
                      </p>
                      <p className="text-xs text-slate-400">
                        {formatDate(m.dueDate)}
                        {days >= 0 && (
                          <span
                            className={cn(
                              "ml-1.5 font-medium",
                              days <= 14
                                ? "text-red-600"
                                : days <= 30
                                  ? "text-amber-600"
                                  : "text-slate-400"
                            )}
                          >
                            ({days}d)
                          </span>
                        )}
                      </p>
                    </div>
                    <span
                      className={cn(
                        "text-xs font-medium px-2 py-0.5 rounded-full shrink-0",
                        statusColors[m.status] ?? "text-slate-600 bg-slate-100"
                      )}
                    >
                      {labelify(m.status)}
                    </span>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Stakeholder stance summary */}
        <div>
          <h4 className="text-xs font-semibold text-slate-500 uppercase tracking-wide mb-3">
            Stakeholder Stance
          </h4>
          {initiative.stakeholders?.length === 0 ? (
            <p className="text-xs text-slate-400">No stakeholders linked</p>
          ) : (
            <div className="space-y-2">
              {["supporter", "neutral", "unknown", "blocker"].map((stance) => {
                const count =
                  initiative.stakeholders?.filter(
                    (s: any) => s.stance === stance
                  ).length ?? 0;
                if (count === 0) return null;
                const barColors: Record<string, string> = {
                  supporter: "bg-emerald-500",
                  neutral: "bg-slate-400",
                  unknown: "bg-slate-300",
                  blocker: "bg-red-500",
                };
                const pct =
                  stakeholderCount > 0 ? (count / stakeholderCount) * 100 : 0;
                return (
                  <div key={stance} className="flex items-center gap-2">
                    <span className="text-xs text-slate-500 w-16">
                      {labelify(stance)}
                    </span>
                    <div className="flex-1 bg-slate-100 rounded-full h-1.5">
                      <div
                        className={cn(
                          "h-1.5 rounded-full",
                          barColors[stance]
                        )}
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                    <span className="text-xs font-semibold text-slate-700 w-4">
                      {count}
                    </span>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>

      {/* Warnings */}
      {warningCount > 0 && (
        <div className="px-6 pb-6">
          <h4 className="text-xs font-semibold text-slate-500 uppercase tracking-wide mb-3">
            Active Warnings
          </h4>
          <div className="space-y-2">
            {initiative.warnings?.slice(0, 3).map((w: any) => (
              <div
                key={w.id}
                className="flex items-center gap-2 p-2.5 rounded-lg bg-slate-50 border border-slate-100"
              >
                <SeverityBadge severity={w.severity} size="sm" />
                <span className="text-xs text-slate-600">{labelify(w.type)}</span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

function StatsCell({
  label,
  value,
  icon,
  alert,
  sub,
}: {
  label: string;
  value: number;
  icon: React.ReactNode;
  alert?: boolean;
  sub?: string;
}) {
  return (
    <div className="flex flex-col items-center py-4 px-4 text-center">
      <div className="mb-1">{icon}</div>
      <div
        className={cn(
          "text-2xl font-bold",
          alert && value > 0 ? "text-orange-600" : "text-slate-900"
        )}
      >
        {value}
      </div>
      <div className="text-xs text-slate-400 mt-0.5">{label}</div>
      {sub && (
        <div className="text-xs text-red-600 font-medium mt-0.5">{sub}</div>
      )}
    </div>
  );
}
