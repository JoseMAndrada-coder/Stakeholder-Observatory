"use client";

import { useState } from "react";
import { useStakeholders } from "@/hooks/use-stakeholders";
import { RagBadge } from "@/components/shared/rag-badge";
import { StanceBadge } from "@/components/shared/stance-badge";
import { LoadingSpinner } from "@/components/shared/loading";
import { EmptyState } from "@/components/shared/empty-state";
import { AddStakeholderModal } from "./add-stakeholder-modal";
import { formatRelative, labelify, cn, INFLUENCE_COLORS } from "@/lib/utils";
import {
  Search,
  Filter,
  Plus,
  Users,
  AlertTriangle,
  ChevronRight,
  MapPin,
  Building2,
} from "lucide-react";
import Link from "next/link";
import type { Stakeholder } from "@/types";

const INFLUENCE_LEVELS = ["low", "medium", "high", "critical"];
const STANCES = ["supporter", "neutral", "blocker", "unknown"];
const RAG_OPTIONS = ["green", "amber", "red"];

export function StakeholdersClient() {
  const [search, setSearch] = useState("");
  const [stance, setStance] = useState("");
  const [influence, setInfluence] = useState("");
  const [rag, setRag] = useState("");
  const [showAdd, setShowAdd] = useState(false);

  const params: Record<string, string> = {};
  if (search) params.search = search;
  if (stance) params.stance = stance;
  if (influence) params.influence = influence;
  if (rag) params.rag = rag;

  const { data: stakeholders, isLoading } = useStakeholders(
    Object.keys(params).length > 0 ? params : undefined
  );

  const hasFilters = search || stance || influence || rag;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-slate-900">Stakeholders</h2>
          <p className="text-sm text-slate-500 mt-1">
            {stakeholders?.length ?? "—"} stakeholders tracked
          </p>
        </div>
        <button
          onClick={() => setShowAdd(true)}
          className="flex items-center gap-2 px-4 py-2 bg-indigo-600 text-white text-sm font-medium rounded-lg hover:bg-indigo-700 transition-colors"
        >
          <Plus className="w-4 h-4" />
          Add Stakeholder
        </button>
      </div>

      {/* Filters */}
      <div className="bg-white rounded-xl border border-slate-200 p-4">
        <div className="flex flex-wrap gap-3">
          {/* Search */}
          <div className="relative flex-1 min-w-[200px]">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
            <input
              type="text"
              placeholder="Search by name, title, or function…"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full pl-9 pr-4 py-2 text-sm border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
            />
          </div>

          {/* Stance filter */}
          <FilterSelect
            value={stance}
            onChange={setStance}
            placeholder="Stance"
            options={STANCES.map((s) => ({ value: s, label: labelify(s) }))}
          />

          {/* Influence filter */}
          <FilterSelect
            value={influence}
            onChange={setInfluence}
            placeholder="Influence"
            options={INFLUENCE_LEVELS.map((l) => ({
              value: l,
              label: labelify(l),
            }))}
          />

          {/* RAG filter */}
          <FilterSelect
            value={rag}
            onChange={setRag}
            placeholder="Health"
            options={[
              { value: "green", label: "Healthy" },
              { value: "amber", label: "At Risk" },
              { value: "red", label: "Critical" },
            ]}
          />

          {hasFilters && (
            <button
              onClick={() => {
                setSearch("");
                setStance("");
                setInfluence("");
                setRag("");
              }}
              className="px-3 py-2 text-sm text-slate-500 hover:text-slate-700 border border-slate-200 rounded-lg hover:bg-slate-50 transition-colors"
            >
              Clear
            </button>
          )}
        </div>
      </div>

      {/* Table */}
      <div className="bg-white rounded-xl border border-slate-200 overflow-hidden">
        {isLoading ? (
          <LoadingSpinner />
        ) : stakeholders?.length === 0 ? (
          <EmptyState
            icon={Users}
            title="No stakeholders found"
            description={
              hasFilters
                ? "Try adjusting your filters"
                : "Add your first stakeholder to get started"
            }
            action={
              !hasFilters ? (
                <button
                  onClick={() => setShowAdd(true)}
                  className="flex items-center gap-2 px-4 py-2 bg-indigo-600 text-white text-sm font-medium rounded-lg hover:bg-indigo-700"
                >
                  <Plus className="w-4 h-4" />
                  Add Stakeholder
                </button>
              ) : undefined
            }
          />
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-slate-100 bg-slate-50">
                  <th className="text-left text-xs font-semibold text-slate-500 uppercase tracking-wide px-6 py-3">
                    Stakeholder
                  </th>
                  <th className="text-left text-xs font-semibold text-slate-500 uppercase tracking-wide px-4 py-3">
                    Group / Initiative
                  </th>
                  <th className="text-left text-xs font-semibold text-slate-500 uppercase tracking-wide px-4 py-3">
                    Influence
                  </th>
                  <th className="text-left text-xs font-semibold text-slate-500 uppercase tracking-wide px-4 py-3">
                    Stance
                  </th>
                  <th className="text-left text-xs font-semibold text-slate-500 uppercase tracking-wide px-4 py-3">
                    Health
                  </th>
                  <th className="text-left text-xs font-semibold text-slate-500 uppercase tracking-wide px-4 py-3">
                    Last Contact
                  </th>
                  <th className="text-left text-xs font-semibold text-slate-500 uppercase tracking-wide px-4 py-3">
                    Warnings
                  </th>
                  <th className="px-4 py-3" />
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-50">
                {stakeholders?.map((s) => (
                  <StakeholderRow key={s.id} stakeholder={s} />
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {showAdd && (
        <AddStakeholderModal onClose={() => setShowAdd(false)} />
      )}
    </div>
  );
}

function StakeholderRow({ stakeholder: s }: { stakeholder: Stakeholder }) {
  const score = s.latestHealthScore?.scoreNumeric;
  const rag = s.latestHealthScore?.ragStatus ?? "red";
  const influenceColors =
    INFLUENCE_COLORS[s.influenceLevel as keyof typeof INFLUENCE_COLORS];
  const warningCount = s.warnings?.length ?? 0;

  return (
    <tr className="hover:bg-slate-50/50 transition-colors group">
      <td className="px-6 py-4">
        <Link href={`/stakeholders/${s.id}`} className="flex items-center gap-3">
          <div className="flex items-center justify-center w-8 h-8 rounded-full bg-indigo-100 text-indigo-700 text-xs font-semibold shrink-0">
            {s.name.charAt(0)}
          </div>
          <div>
            <p className="font-semibold text-slate-800 group-hover:text-indigo-600 transition-colors">
              {s.name}
            </p>
            <p className="text-xs text-slate-400">{s.title ?? "—"}</p>
          </div>
        </Link>
      </td>
      <td className="px-4 py-4">
        <div className="space-y-0.5">
          {s.stakeholderGroup && (
            <p className="text-xs text-slate-600 flex items-center gap-1">
              <Building2 className="w-3 h-3 text-slate-400" />
              {s.stakeholderGroup.name}
            </p>
          )}
          {s.geography && (
            <p className="text-xs text-slate-400 flex items-center gap-1">
              <MapPin className="w-3 h-3" />
              {s.geography}
            </p>
          )}
        </div>
      </td>
      <td className="px-4 py-4">
        <span
          className={cn(
            "inline-flex items-center px-2 py-0.5 rounded text-xs font-medium",
            influenceColors.bg,
            influenceColors.text
          )}
        >
          {labelify(s.influenceLevel)}
        </span>
      </td>
      <td className="px-4 py-4">
        <StanceBadge stance={s.stance} size="sm" />
      </td>
      <td className="px-4 py-4">
        <RagBadge status={rag} score={score} size="sm" />
      </td>
      <td className="px-4 py-4">
        <span className="text-xs text-slate-500">
          {s.latestInteraction
            ? formatRelative(s.latestInteraction.date)
            : "Never"}
        </span>
      </td>
      <td className="px-4 py-4">
        {warningCount > 0 ? (
          <span className="inline-flex items-center gap-1 text-xs font-medium text-orange-600">
            <AlertTriangle className="w-3.5 h-3.5" />
            {warningCount}
          </span>
        ) : (
          <span className="text-xs text-slate-300">—</span>
        )}
      </td>
      <td className="px-4 py-4">
        <Link href={`/stakeholders/${s.id}`}>
          <ChevronRight className="w-4 h-4 text-slate-300 group-hover:text-indigo-500 transition-colors" />
        </Link>
      </td>
    </tr>
  );
}

function FilterSelect({
  value,
  onChange,
  placeholder,
  options,
}: {
  value: string;
  onChange: (v: string) => void;
  placeholder: string;
  options: Array<{ value: string; label: string }>;
}) {
  return (
    <select
      value={value}
      onChange={(e) => onChange(e.target.value)}
      className={cn(
        "px-3 py-2 text-sm border rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500 bg-white transition-colors",
        value
          ? "border-indigo-300 text-indigo-700"
          : "border-slate-200 text-slate-500"
      )}
    >
      <option value="">{placeholder}</option>
      {options.map((o) => (
        <option key={o.value} value={o.value}>
          {o.label}
        </option>
      ))}
    </select>
  );
}
