"use client";

import { useStakeholders } from "@/hooks/use-stakeholders";
import { useDashboard } from "@/hooks/use-dashboard";
import { LoadingSpinner } from "@/components/shared/loading";
import { RagBadge } from "@/components/shared/rag-badge";
import { StanceBadge } from "@/components/shared/stance-badge";
import { InfluenceMatrix } from "@/components/reports/influence-matrix";
import { formatDate, labelify, cn } from "@/lib/utils";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
} from "recharts";
import { BarChart3, Download, Users, Target } from "lucide-react";

export function ReportsClient() {
  const { data: stakeholders, isLoading: loadingStakeholders } =
    useStakeholders();
  const { data: dashboard, isLoading: loadingDashboard } = useDashboard();

  if (loadingStakeholders || loadingDashboard) return <LoadingSpinner />;
  if (!stakeholders || !dashboard) return null;

  // Build influence distribution data
  const influenceDist = ["low", "medium", "high", "critical"].map((level) => ({
    name: labelify(level),
    count: stakeholders.filter((s) => s.influenceLevel === level).length,
  }));

  // Stance distribution
  const stanceDist = ["supporter", "neutral", "unknown", "blocker"].map(
    (stance) => ({
      name: labelify(stance),
      count: stakeholders.filter((s) => s.stance === stance).length,
      fill: {
        supporter: "#10b981",
        neutral: "#94a3b8",
        unknown: "#cbd5e1",
        blocker: "#ef4444",
      }[stance] as string,
    })
  );

  // Priority distribution
  const priorityDist = ["low", "medium", "high", "critical"].map((p) => ({
    name: labelify(p),
    count: stakeholders.filter((s) => s.strategicPriority === p).length,
  }));

  // At-risk stakeholders (red)
  const atRisk = stakeholders.filter(
    (s) => s.latestHealthScore?.ragStatus === "red"
  );

  // Engagement gap: no interaction in > 30 days (high/critical priority)
  const engagementGaps = stakeholders.filter((s) => {
    const priority = s.strategicPriority;
    if (priority !== "high" && priority !== "critical") return false;
    if (!s.latestInteraction) return true;
    const days =
      (Date.now() - new Date(s.latestInteraction.date).getTime()) /
      (1000 * 60 * 60 * 24);
    return days > 30;
  });

  return (
    <div className="space-y-8">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-slate-900">Reports</h2>
          <p className="text-sm text-slate-500 mt-1">
            Stakeholder intelligence analytics and executive summary.
          </p>
        </div>
      </div>

      {/* Executive summary cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          {
            label: "Total Stakeholders",
            value: stakeholders.length,
            color: "text-indigo-600",
          },
          {
            label: "At Critical Risk",
            value: dashboard.ragDistribution.red,
            color: "text-red-600",
          },
          {
            label: "Open Warnings",
            value: dashboard.openWarnings,
            color: "text-orange-600",
          },
          {
            label: "Open Actions",
            value: dashboard.topRecommendations?.length ?? 0,
            color: "text-emerald-600",
          },
        ].map((item) => (
          <div
            key={item.label}
            className="bg-white rounded-xl border border-slate-200 p-5"
          >
            <div className={cn("text-3xl font-bold mb-1", item.color)}>
              {item.value}
            </div>
            <div className="text-xs text-slate-500">{item.label}</div>
          </div>
        ))}
      </div>

      {/* Charts row */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <ChartCard title="Influence Distribution">
          <ResponsiveContainer width="100%" height={180}>
            <BarChart data={influenceDist} margin={{ top: 5, right: 5, bottom: 5, left: -20 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
              <XAxis dataKey="name" tick={{ fontSize: 11, fill: "#64748b" }} />
              <YAxis tick={{ fontSize: 11, fill: "#64748b" }} />
              <Tooltip
                contentStyle={{
                  fontSize: "12px",
                  border: "1px solid #e2e8f0",
                  borderRadius: "8px",
                }}
              />
              <Bar dataKey="count" fill="#6366f1" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </ChartCard>

        <ChartCard title="Stance Distribution">
          <ResponsiveContainer width="100%" height={180}>
            <PieChart>
              <Pie
                data={stanceDist}
                cx="50%"
                cy="50%"
                outerRadius={70}
                dataKey="count"
                label={({ name, count }) => count > 0 ? `${name}: ${count}` : ""}
                labelLine={false}
              >
                {stanceDist.map((entry) => (
                  <Cell key={entry.name} fill={entry.fill} />
                ))}
              </Pie>
              <Tooltip
                contentStyle={{
                  fontSize: "12px",
                  border: "1px solid #e2e8f0",
                  borderRadius: "8px",
                }}
              />
            </PieChart>
          </ResponsiveContainer>
        </ChartCard>

        <ChartCard title="Strategic Priority Distribution">
          <ResponsiveContainer width="100%" height={180}>
            <BarChart data={priorityDist} margin={{ top: 5, right: 5, bottom: 5, left: -20 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
              <XAxis dataKey="name" tick={{ fontSize: 11, fill: "#64748b" }} />
              <YAxis tick={{ fontSize: 11, fill: "#64748b" }} />
              <Tooltip
                contentStyle={{
                  fontSize: "12px",
                  border: "1px solid #e2e8f0",
                  borderRadius: "8px",
                }}
              />
              <Bar dataKey="count" fill="#f59e0b" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </ChartCard>
      </div>

      {/* Influence / Interest Matrix */}
      <div className="bg-white rounded-xl border border-slate-200 p-6">
        <h3 className="text-sm font-semibold text-slate-700 mb-4">
          Influence / Interest Matrix
        </h3>
        <InfluenceMatrix stakeholders={stakeholders} />
      </div>

      {/* Stakeholder risk table */}
      <div className="bg-white rounded-xl border border-slate-200 overflow-hidden">
        <div className="px-6 py-4 border-b border-slate-100">
          <h3 className="text-sm font-semibold text-slate-700">
            Stakeholder Risk Report
          </h3>
          <p className="text-xs text-slate-400 mt-0.5">
            All stakeholders sorted by health score ascending
          </p>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="bg-slate-50 border-b border-slate-100">
                {[
                  "Stakeholder",
                  "Function",
                  "Priority",
                  "Influence",
                  "Stance",
                  "Health",
                  "Last Contact",
                ].map((h) => (
                  <th
                    key={h}
                    className="text-left text-xs font-semibold text-slate-500 uppercase tracking-wide px-4 py-3"
                  >
                    {h}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-50">
              {[...stakeholders]
                .sort(
                  (a, b) =>
                    (a.latestHealthScore?.scoreNumeric ?? 0) -
                    (b.latestHealthScore?.scoreNumeric ?? 0)
                )
                .map((s) => (
                  <tr
                    key={s.id}
                    className="hover:bg-slate-50/50 transition-colors"
                  >
                    <td className="px-4 py-3">
                      <div className="font-medium text-slate-800">{s.name}</div>
                      <div className="text-xs text-slate-400">{s.title}</div>
                    </td>
                    <td className="px-4 py-3 text-xs text-slate-500">
                      {s.function ?? "—"}
                    </td>
                    <td className="px-4 py-3">
                      <span className="text-xs text-slate-600">
                        {labelify(s.strategicPriority)}
                      </span>
                    </td>
                    <td className="px-4 py-3">
                      <span className="text-xs text-slate-600">
                        {labelify(s.influenceLevel)}
                      </span>
                    </td>
                    <td className="px-4 py-3">
                      <StanceBadge stance={s.stance} size="sm" />
                    </td>
                    <td className="px-4 py-3">
                      <RagBadge
                        status={
                          s.latestHealthScore?.ragStatus ?? "red"
                        }
                        score={s.latestHealthScore?.scoreNumeric}
                        size="sm"
                      />
                    </td>
                    <td className="px-4 py-3 text-xs text-slate-400">
                      {s.latestInteraction
                        ? formatDate(s.latestInteraction.date)
                        : "Never"}
                    </td>
                  </tr>
                ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Engagement Gap Analysis */}
      {engagementGaps.length > 0 && (
        <div className="bg-white rounded-xl border border-slate-200 overflow-hidden">
          <div className="px-6 py-4 border-b border-slate-100 bg-amber-50">
            <h3 className="text-sm font-semibold text-amber-800">
              Engagement Gap Analysis
            </h3>
            <p className="text-xs text-amber-600 mt-0.5">
              {engagementGaps.length} high/critical priority stakeholder(s) not
              contacted in 30+ days
            </p>
          </div>
          <div className="p-6 space-y-3">
            {engagementGaps.map((s) => (
              <div
                key={s.id}
                className="flex items-center gap-4 p-3 rounded-lg bg-amber-50/50 border border-amber-100"
              >
                <div className="flex-1">
                  <p className="text-sm font-medium text-slate-800">{s.name}</p>
                  <p className="text-xs text-slate-400">
                    {s.title} ·{" "}
                    <span className="font-medium text-amber-600">
                      {labelify(s.strategicPriority)} priority
                    </span>
                  </p>
                </div>
                <RagBadge
                  status={s.latestHealthScore?.ragStatus ?? "red"}
                  score={s.latestHealthScore?.scoreNumeric}
                  size="sm"
                />
                <span className="text-xs text-slate-400">
                  {s.latestInteraction
                    ? `Last: ${formatDate(s.latestInteraction.date)}`
                    : "Never contacted"}
                </span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

function ChartCard({
  title,
  children,
}: {
  title: string;
  children: React.ReactNode;
}) {
  return (
    <div className="bg-white rounded-xl border border-slate-200 p-6">
      <h3 className="text-sm font-semibold text-slate-700 mb-4">{title}</h3>
      {children}
    </div>
  );
}
