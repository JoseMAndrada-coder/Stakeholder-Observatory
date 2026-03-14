"use client";

import { useDashboard } from "@/hooks/use-dashboard";
import { LoadingSpinner, SkeletonCard } from "@/components/shared/loading";
import { RagBadge, RagDot } from "@/components/shared/rag-badge";
import { SeverityBadge } from "@/components/shared/severity-badge";
import { StanceBadge } from "@/components/shared/stance-badge";
import { formatRelative, labelify, cn } from "@/lib/utils";
import {
  Users,
  AlertTriangle,
  Clock,
  Zap,
  TrendingUp,
  CheckCircle2,
  ChevronRight,
  ArrowRight,
} from "lucide-react";
import Link from "next/link";
import {
  PieChart,
  Pie,
  Cell,
  ResponsiveContainer,
  Tooltip,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
} from "recharts";

const RAG_CHART_COLORS = {
  green: "#10b981",
  amber: "#f59e0b",
  red: "#ef4444",
};

export function DashboardClient() {
  const { data, isLoading, error } = useDashboard();

  if (isLoading) {
    return (
      <div className="space-y-6">
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          {Array.from({ length: 4 }).map((_, i) => (
            <SkeletonCard key={i} />
          ))}
        </div>
        <LoadingSpinner />
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex items-center justify-center py-20">
        <p className="text-red-600">Failed to load dashboard. Please refresh.</p>
      </div>
    );
  }

  if (!data) return null;

  const ragPieData = [
    { name: "Healthy", value: data.ragDistribution.green, key: "green" },
    { name: "At Risk", value: data.ragDistribution.amber, key: "amber" },
    { name: "Critical", value: data.ragDistribution.red, key: "red" },
  ].filter((d) => d.value > 0);

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Page header */}
      <div>
        <h2 className="text-2xl font-bold text-slate-900">
          Programme Overview
        </h2>
        <p className="text-sm text-slate-500 mt-1">
          Stakeholder health, risks, and recommended actions at a glance.
        </p>
      </div>

      {/* KPI cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <KpiCard
          label="Total Stakeholders"
          value={data.totalStakeholders}
          icon={<Users className="w-5 h-5 text-indigo-600" />}
          color="indigo"
          href="/stakeholders"
        />
        <KpiCard
          label="Open Warnings"
          value={data.openWarnings}
          subValue={data.criticalWarnings > 0 ? `${data.criticalWarnings} critical` : undefined}
          icon={<AlertTriangle className="w-5 h-5 text-orange-600" />}
          color="orange"
          href="/warnings"
          alert={data.criticalWarnings > 0}
        />
        <KpiCard
          label="Overdue Follow-ups"
          value={data.overdueFollowUps}
          icon={<Clock className="w-5 h-5 text-red-600" />}
          color="red"
          href="/stakeholders"
          alert={data.overdueFollowUps > 0}
        />
        <KpiCard
          label="Open Actions"
          value={data.topRecommendations?.length ?? 0}
          icon={<Zap className="w-5 h-5 text-emerald-600" />}
          color="emerald"
          href="/recommendations"
        />
      </div>

      {/* Main content grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* RAG Distribution */}
        <div className="bg-white rounded-xl border border-slate-200 p-6">
          <h3 className="text-sm font-semibold text-slate-700 mb-4">
            Stakeholder Health Distribution
          </h3>
          <div className="flex items-center gap-6">
            <ResponsiveContainer width={120} height={120}>
              <PieChart>
                <Pie
                  data={ragPieData}
                  cx="50%"
                  cy="50%"
                  innerRadius={35}
                  outerRadius={55}
                  paddingAngle={2}
                  dataKey="value"
                >
                  {ragPieData.map((entry) => (
                    <Cell
                      key={entry.key}
                      fill={RAG_CHART_COLORS[entry.key as keyof typeof RAG_CHART_COLORS]}
                    />
                  ))}
                </Pie>
                <Tooltip
                  formatter={(value, name) => [value, name]}
                  contentStyle={{
                    fontSize: "12px",
                    border: "1px solid #e2e8f0",
                    borderRadius: "8px",
                  }}
                />
              </PieChart>
            </ResponsiveContainer>
            <div className="space-y-3 flex-1">
              <RagLegendItem
                label="Healthy"
                count={data.ragDistribution.green}
                total={data.totalStakeholders}
                color="bg-emerald-500"
              />
              <RagLegendItem
                label="At Risk"
                count={data.ragDistribution.amber}
                total={data.totalStakeholders}
                color="bg-amber-500"
              />
              <RagLegendItem
                label="Critical"
                count={data.ragDistribution.red}
                total={data.totalStakeholders}
                color="bg-red-500"
              />
            </div>
          </div>
        </div>

        {/* Initiative Health */}
        <div className="bg-white rounded-xl border border-slate-200 p-6 lg:col-span-2">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-sm font-semibold text-slate-700">
              Initiative Health
            </h3>
            <Link
              href="/initiatives"
              className="text-xs text-indigo-600 hover:text-indigo-700 font-medium flex items-center gap-1"
            >
              View all <ArrowRight className="w-3 h-3" />
            </Link>
          </div>
          {data.initiativeHealthSummary?.length > 0 ? (
            <div className="space-y-3">
              {data.initiativeHealthSummary.map((initiative: any) => (
                <InitiativeHealthRow key={initiative.id} initiative={initiative} />
              ))}
            </div>
          ) : (
            <p className="text-sm text-slate-500">No active initiatives.</p>
          )}
        </div>
      </div>

      {/* Risk leaderboard + Top warnings */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Risk leaderboard */}
        <div className="bg-white rounded-xl border border-slate-200 p-6">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-sm font-semibold text-slate-700">
              Stakeholder Risk Leaderboard
            </h3>
            <Link
              href="/stakeholders?rag=red"
              className="text-xs text-indigo-600 hover:text-indigo-700 font-medium flex items-center gap-1"
            >
              View all <ArrowRight className="w-3 h-3" />
            </Link>
          </div>
          <div className="space-y-1">
            {data.riskLeaderboard?.map((s: any, i: number) => (
              <RiskLeaderboardRow key={s.id} stakeholder={s} rank={i + 1} />
            ))}
            {data.riskLeaderboard?.length === 0 && (
              <div className="py-6 text-center">
                <CheckCircle2 className="w-8 h-8 text-emerald-500 mx-auto mb-2" />
                <p className="text-sm text-slate-500">
                  All stakeholders healthy
                </p>
              </div>
            )}
          </div>
        </div>

        {/* Top warnings */}
        <div className="bg-white rounded-xl border border-slate-200 p-6">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-sm font-semibold text-slate-700">
              Active Warnings
            </h3>
            <Link
              href="/warnings"
              className="text-xs text-indigo-600 hover:text-indigo-700 font-medium flex items-center gap-1"
            >
              View all <ArrowRight className="w-3 h-3" />
            </Link>
          </div>
          <div className="space-y-2">
            {data.topWarnings?.slice(0, 5).map((w: any) => (
              <WarningRow key={w.id} warning={w} />
            ))}
            {data.topWarnings?.length === 0 && (
              <div className="py-6 text-center">
                <CheckCircle2 className="w-8 h-8 text-emerald-500 mx-auto mb-2" />
                <p className="text-sm text-slate-500">No active warnings</p>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Top Recommendations */}
      <div className="bg-white rounded-xl border border-slate-200 p-6">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h3 className="text-sm font-semibold text-slate-700">
              Recommended Actions
            </h3>
            <p className="text-xs text-slate-400 mt-0.5">
              Actions to take this week based on current intelligence
            </p>
          </div>
          <Link
            href="/recommendations"
            className="text-xs text-indigo-600 hover:text-indigo-700 font-medium flex items-center gap-1"
          >
            View all <ArrowRight className="w-3 h-3" />
          </Link>
        </div>
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-3">
          {data.topRecommendations?.slice(0, 6).map((rec: any) => (
            <RecommendationCard key={rec.id} rec={rec} />
          ))}
          {data.topRecommendations?.length === 0 && (
            <p className="text-sm text-slate-500">
              No open recommendations. Great work!
            </p>
          )}
        </div>
      </div>
    </div>
  );
}

// ─── Sub-components ───────────────────────────────────────────────────────────

function KpiCard({
  label,
  value,
  subValue,
  icon,
  color,
  href,
  alert,
}: {
  label: string;
  value: number;
  subValue?: string;
  icon: React.ReactNode;
  color: string;
  href: string;
  alert?: boolean;
}) {
  return (
    <Link href={href} className="block">
      <div
        className={cn(
          "bg-white rounded-xl border p-5 hover:shadow-md transition-all duration-200",
          alert ? "border-red-200" : "border-slate-200"
        )}
      >
        <div className="flex items-center justify-between mb-3">
          <div
            className={cn(
              "flex items-center justify-center w-9 h-9 rounded-lg",
              `bg-${color}-50`
            )}
          >
            {icon}
          </div>
          {alert && (
            <span className="w-2 h-2 bg-red-500 rounded-full animate-pulse" />
          )}
        </div>
        <div className="text-3xl font-bold text-slate-900 mb-1">{value}</div>
        <div className="text-xs font-medium text-slate-500">{label}</div>
        {subValue && (
          <div className="text-xs font-medium text-red-600 mt-0.5">{subValue}</div>
        )}
      </div>
    </Link>
  );
}

function RagLegendItem({
  label,
  count,
  total,
  color,
}: {
  label: string;
  count: number;
  total: number;
  color: string;
}) {
  const pct = total > 0 ? Math.round((count / total) * 100) : 0;
  return (
    <div className="flex items-center gap-2">
      <span className={cn("w-2.5 h-2.5 rounded-full shrink-0", color)} />
      <span className="text-xs text-slate-600 flex-1">{label}</span>
      <span className="text-xs font-semibold text-slate-900">{count}</span>
      <span className="text-xs text-slate-400 w-8 text-right">{pct}%</span>
    </div>
  );
}

function InitiativeHealthRow({ initiative }: { initiative: any }) {
  const score = initiative.latestHealthScore?.scoreNumeric ?? 0;
  const rag = initiative.latestHealthScore?.ragStatus ?? "red";

  return (
    <Link href={`/initiatives/${initiative.id}`} className="block">
      <div className="flex items-center gap-3 p-3 rounded-lg hover:bg-slate-50 transition-colors">
        <RagDot status={rag} size={10} />
        <div className="flex-1 min-w-0">
          <p className="text-sm font-medium text-slate-800 truncate">
            {initiative.name}
          </p>
          <p className="text-xs text-slate-400">{initiative.owner}</p>
        </div>
        <div className="flex items-center gap-2 shrink-0">
          <div className="w-24 bg-slate-100 rounded-full h-1.5">
            <div
              className={cn(
                "h-1.5 rounded-full transition-all",
                rag === "green"
                  ? "bg-emerald-500"
                  : rag === "amber"
                    ? "bg-amber-500"
                    : "bg-red-500"
              )}
              style={{ width: `${score}%` }}
            />
          </div>
          <span className="text-xs font-semibold text-slate-700 w-6">
            {Math.round(score)}
          </span>
        </div>
        <ChevronRight className="w-4 h-4 text-slate-300" />
      </div>
    </Link>
  );
}

function RiskLeaderboardRow({
  stakeholder,
  rank,
}: {
  stakeholder: any;
  rank: number;
}) {
  const score = stakeholder.latestHealthScore?.scoreNumeric ?? 0;
  const rag = stakeholder.latestHealthScore?.ragStatus ?? "red";

  return (
    <Link href={`/stakeholders/${stakeholder.id}`} className="block">
      <div className="flex items-center gap-3 p-2.5 rounded-lg hover:bg-slate-50 transition-colors">
        <span className="text-xs font-bold text-slate-400 w-4 text-center shrink-0">
          {rank}
        </span>
        <div className="flex items-center justify-center w-7 h-7 rounded-full bg-slate-100 text-xs font-semibold text-slate-600 shrink-0">
          {stakeholder.name.charAt(0)}
        </div>
        <div className="flex-1 min-w-0">
          <p className="text-xs font-semibold text-slate-800 truncate">
            {stakeholder.name}
          </p>
          <p className="text-xs text-slate-400 truncate">{stakeholder.title}</p>
        </div>
        <StanceBadge stance={stakeholder.stance} size="sm" />
        <RagBadge status={rag} score={score} size="sm" showLabel={false} />
      </div>
    </Link>
  );
}

function WarningRow({ warning }: { warning: any }) {
  const name =
    warning.stakeholder?.name ||
    warning.stakeholderGroup?.name ||
    warning.initiative?.name ||
    "Programme";

  return (
    <div className="flex items-start gap-3 p-3 rounded-lg border border-slate-100 bg-slate-50/50">
      <SeverityBadge severity={warning.severity} size="sm" />
      <div className="flex-1 min-w-0">
        <p className="text-xs font-medium text-slate-700">{name}</p>
        <p className="text-xs text-slate-500 mt-0.5 line-clamp-2">
          {warning.description}
        </p>
      </div>
    </div>
  );
}

function RecommendationCard({ rec }: { rec: any }) {
  const priorityColors: Record<string, string> = {
    critical: "border-l-red-500",
    high: "border-l-orange-400",
    medium: "border-l-amber-400",
    low: "border-l-slate-300",
  };

  const name =
    rec.stakeholder?.name ||
    rec.stakeholderGroup?.name ||
    rec.initiative?.name;

  return (
    <Link
      href={rec.stakeholder ? `/stakeholders/${rec.stakeholder.id}` : "/recommendations"}
      className="block"
    >
      <div
        className={cn(
          "p-4 rounded-lg border border-slate-200 border-l-4 hover:bg-slate-50 transition-colors",
          priorityColors[rec.priority] ?? priorityColors.low
        )}
      >
        <div className="flex items-center gap-2 mb-1.5">
          <span className="text-xs font-semibold text-slate-500 uppercase tracking-wide">
            {labelify(rec.priority)}
          </span>
          {name && (
            <span className="text-xs text-slate-400">· {name}</span>
          )}
        </div>
        <p className="text-sm text-slate-700 leading-snug line-clamp-2">
          {rec.recommendationText}
        </p>
      </div>
    </Link>
  );
}
