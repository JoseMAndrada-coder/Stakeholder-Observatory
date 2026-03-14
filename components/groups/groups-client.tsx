"use client";

import { useQuery } from "@tanstack/react-query";
import { RagBadge } from "@/components/shared/rag-badge";
import { SeverityBadge } from "@/components/shared/severity-badge";
import { StanceBadge } from "@/components/shared/stance-badge";
import { LoadingSpinner } from "@/components/shared/loading";
import { EmptyState } from "@/components/shared/empty-state";
import { cn, labelify } from "@/lib/utils";
import {
  FolderOpen,
  Users,
  AlertTriangle,
  ShieldAlert,
  UserCheck,
  Link2,
} from "lucide-react";
import Link from "next/link";

async function fetchGroups() {
  const res = await fetch("/api/groups");
  if (!res.ok) throw new Error("Failed to fetch groups");
  return res.json();
}

export function GroupsClient() {
  const { data: groups, isLoading } = useQuery({
    queryKey: ["groups"],
    queryFn: fetchGroups,
  });

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold text-slate-900">
          Stakeholder Groups
        </h2>
        <p className="text-sm text-slate-500 mt-1">
          Monitor group health, coverage, and engagement patterns.
        </p>
      </div>

      {isLoading ? (
        <LoadingSpinner />
      ) : groups?.length === 0 ? (
        <EmptyState
          icon={FolderOpen}
          title="No groups yet"
          description="Create a stakeholder group to start tracking engagement."
        />
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 gap-5">
          {groups?.map((group: any) => (
            <GroupCard key={group.id} group={group} />
          ))}
        </div>
      )}
    </div>
  );
}

function GroupCard({ group }: { group: any }) {
  const score = group.latestHealthScore?.scoreNumeric ?? 0;
  const rag = group.latestHealthScore?.ragStatus ?? "red";
  const coverage = group.latestCoverage;
  const warningCount = group.warnings?.length ?? 0;
  const stakeholderCount = group.stakeholders?.length ?? 0;

  const blockers =
    group.stakeholders?.filter((s: any) => s.stance === "blocker").length ?? 0;
  const supporters =
    group.stakeholders?.filter((s: any) => s.stance === "supporter").length ??
    0;

  return (
    <div className="bg-white rounded-xl border border-slate-200 p-6 hover:shadow-md transition-shadow">
      {/* Header */}
      <div className="flex items-start justify-between mb-4">
        <div className="flex items-center gap-3">
          <div className="flex items-center justify-center w-10 h-10 rounded-xl bg-slate-100">
            <FolderOpen className="w-5 h-5 text-slate-600" />
          </div>
          <div>
            <h3 className="font-semibold text-slate-900">{group.name}</h3>
            <p className="text-xs text-slate-400">{group.owner}</p>
          </div>
        </div>
        <RagBadge status={rag} score={score} size="sm" />
      </div>

      {/* Description */}
      {group.description && (
        <p className="text-xs text-slate-500 mb-4 line-clamp-2">
          {group.description}
        </p>
      )}

      {/* Stats */}
      <div className="grid grid-cols-3 gap-3 mb-4">
        <StatBox label="Members" value={stakeholderCount} icon={<Users className="w-3.5 h-3.5" />} />
        <StatBox
          label="Warnings"
          value={warningCount}
          icon={<AlertTriangle className="w-3.5 h-3.5" />}
          alert={warningCount > 0}
        />
        <StatBox
          label="Supporters"
          value={supporters}
          icon={<UserCheck className="w-3.5 h-3.5" />}
        />
      </div>

      {/* Coverage indicators */}
      {coverage && (
        <div className="flex flex-wrap gap-2 mb-4">
          {coverage.singleThreadRisk && (
            <span className="inline-flex items-center gap-1 text-xs font-medium text-red-600 bg-red-50 px-2 py-0.5 rounded-full">
              <Link2 className="w-3 h-3" />
              Single-thread risk
            </span>
          )}
          {!coverage.sponsorCoverage && (
            <span className="inline-flex items-center gap-1 text-xs font-medium text-amber-600 bg-amber-50 px-2 py-0.5 rounded-full">
              <ShieldAlert className="w-3 h-3" />
              No sponsor coverage
            </span>
          )}
          {coverage.singleThreadRisk === false && coverage.sponsorCoverage && (
            <span className="inline-flex items-center gap-1 text-xs font-medium text-emerald-600 bg-emerald-50 px-2 py-0.5 rounded-full">
              Coverage OK
            </span>
          )}
        </div>
      )}

      {/* Stance distribution */}
      {(group.stakeholders?.length ?? 0) > 0 && (
        <div className="mb-4">
          <p className="text-xs text-slate-400 mb-2">Stance distribution</p>
          <div className="flex gap-1.5 flex-wrap">
            {group.stakeholders?.slice(0, 6).map((s: any) => (
              <Link href={`/stakeholders/${s.id}`} key={s.id}>
                <StanceBadge stance={s.stance} size="sm" />
              </Link>
            ))}
            {group.stakeholders?.length > 6 && (
              <span className="text-xs text-slate-400 self-center">
                +{group.stakeholders.length - 6} more
              </span>
            )}
          </div>
        </div>
      )}

      {/* Initiative link */}
      {group.initiative && (
        <div className="pt-3 border-t border-slate-100">
          <Link
            href={`/initiatives`}
            className="text-xs text-indigo-600 hover:text-indigo-700 flex items-center gap-1"
          >
            <Target className="w-3 h-3" />
            {group.initiative.name}
          </Link>
        </div>
      )}
    </div>
  );
}

function Target({ className }: { className?: string }) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={2}
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
    >
      <circle cx="12" cy="12" r="10" />
      <circle cx="12" cy="12" r="6" />
      <circle cx="12" cy="12" r="2" />
    </svg>
  );
}

function StatBox({
  label,
  value,
  icon,
  alert,
}: {
  label: string;
  value: number;
  icon: React.ReactNode;
  alert?: boolean;
}) {
  return (
    <div
      className={cn(
        "flex flex-col items-center p-2.5 rounded-lg text-center",
        alert && value > 0 ? "bg-orange-50" : "bg-slate-50"
      )}
    >
      <span
        className={cn(
          "mb-1",
          alert && value > 0 ? "text-orange-500" : "text-slate-400"
        )}
      >
        {icon}
      </span>
      <span
        className={cn(
          "text-lg font-bold",
          alert && value > 0 ? "text-orange-600" : "text-slate-800"
        )}
      >
        {value}
      </span>
      <span className="text-xs text-slate-400">{label}</span>
    </div>
  );
}
