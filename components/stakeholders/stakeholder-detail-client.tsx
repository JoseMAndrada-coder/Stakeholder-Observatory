"use client";

import { useStakeholder } from "@/hooks/use-stakeholders";
import { LoadingSpinner } from "@/components/shared/loading";
import { RagBadge } from "@/components/shared/rag-badge";
import { StanceBadge } from "@/components/shared/stance-badge";
import { SeverityBadge } from "@/components/shared/severity-badge";
import { InteractionLogModal } from "@/components/interactions/interaction-log-modal";
import {
  formatDate,
  formatRelative,
  labelify,
  cn,
  SENTIMENT_COLORS,
  INFLUENCE_COLORS,
} from "@/lib/utils";
import {
  ArrowLeft,
  Mail,
  MapPin,
  Building2,
  User,
  Calendar,
  MessageSquare,
  AlertTriangle,
  Zap,
  ClipboardList,
  Target,
  Plus,
  CheckCircle2,
  Clock,
  TrendingUp,
} from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  CartesianGrid,
} from "recharts";

export function StakeholderDetailClient({ id }: { id: string }) {
  const { data: stakeholder, isLoading, error } = useStakeholder(id);
  const [showLogInteraction, setShowLogInteraction] = useState(false);

  if (isLoading) return <LoadingSpinner />;
  if (error || !stakeholder) {
    return (
      <div className="flex items-center justify-center py-20">
        <p className="text-red-600">Stakeholder not found.</p>
      </div>
    );
  }

  const score = stakeholder.latestHealthScore?.scoreNumeric ?? 0;
  const rag = stakeholder.latestHealthScore?.ragStatus ?? "red";
  const factors = (stakeholder.latestHealthScore?.factorsJson as Record<string, number>) ?? {};

  // Build sentiment trend data
  const sentimentChartData = [...(stakeholder.interactions ?? [])]
    .sort(
      (a, b) => new Date(a.date).getTime() - new Date(b.date).getTime()
    )
    .slice(-8)
    .map((interaction, i) => ({
      date: formatDate(interaction.date),
      sentiment:
        { positive: 3, neutral: 2, mixed: 1, negative: 0 }[
          interaction.sentiment
        ] ?? 2,
      label: interaction.sentiment,
    }));

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Back nav */}
      <Link
        href="/stakeholders"
        className="inline-flex items-center gap-1.5 text-sm text-slate-500 hover:text-slate-700 transition-colors"
      >
        <ArrowLeft className="w-4 h-4" />
        Back to Stakeholders
      </Link>

      {/* Header card */}
      <div className="bg-white rounded-xl border border-slate-200 p-6">
        <div className="flex items-start justify-between gap-4">
          <div className="flex items-start gap-5">
            <div className="flex items-center justify-center w-14 h-14 rounded-2xl bg-indigo-100 text-indigo-700 text-xl font-bold shrink-0">
              {stakeholder.name.charAt(0)}
            </div>
            <div>
              <h2 className="text-xl font-bold text-slate-900">
                {stakeholder.name}
              </h2>
              <p className="text-sm text-slate-500 mt-0.5">
                {stakeholder.title ?? ""}
                {stakeholder.function ? ` · ${stakeholder.function}` : ""}
              </p>
              <div className="flex flex-wrap items-center gap-2 mt-3">
                <StanceBadge stance={stakeholder.stance} />
                <span
                  className={cn(
                    "inline-flex items-center px-2.5 py-1 rounded-full text-xs font-medium",
                    INFLUENCE_COLORS[stakeholder.influenceLevel].bg,
                    INFLUENCE_COLORS[stakeholder.influenceLevel].text
                  )}
                >
                  {labelify(stakeholder.influenceLevel)} Influence
                </span>
                <span className="text-xs text-slate-400 bg-slate-100 px-2.5 py-1 rounded-full">
                  {labelify(stakeholder.strategicPriority)} Priority
                </span>
                {stakeholder.decisionRole && (
                  <span className="text-xs text-indigo-600 bg-indigo-50 px-2.5 py-1 rounded-full">
                    {labelify(stakeholder.decisionRole)}
                  </span>
                )}
              </div>
            </div>
          </div>
          <div className="flex flex-col items-end gap-3 shrink-0">
            <RagBadge status={rag} score={score} size="lg" />
            <button
              onClick={() => setShowLogInteraction(true)}
              className="flex items-center gap-2 px-4 py-2 bg-indigo-600 text-white text-sm font-medium rounded-lg hover:bg-indigo-700 transition-colors"
            >
              <Plus className="w-4 h-4" />
              Log Interaction
            </button>
          </div>
        </div>

        {/* Meta row */}
        <div className="flex flex-wrap gap-4 mt-5 pt-5 border-t border-slate-100">
          {stakeholder.email && (
            <MetaItem
              icon={<Mail className="w-3.5 h-3.5" />}
              value={stakeholder.email}
            />
          )}
          {stakeholder.geography && (
            <MetaItem
              icon={<MapPin className="w-3.5 h-3.5" />}
              value={stakeholder.geography}
            />
          )}
          {stakeholder.businessUnit && (
            <MetaItem
              icon={<Building2 className="w-3.5 h-3.5" />}
              value={stakeholder.businessUnit}
            />
          )}
          {stakeholder.relationshipOwner && (
            <MetaItem
              icon={<User className="w-3.5 h-3.5" />}
              label="Owner"
              value={stakeholder.relationshipOwner}
            />
          )}
          {stakeholder.stakeholderGroup && (
            <MetaItem
              icon={<Building2 className="w-3.5 h-3.5" />}
              label="Group"
              value={stakeholder.stakeholderGroup.name}
            />
          )}
          {stakeholder.initiative && (
            <MetaItem
              icon={<Target className="w-3.5 h-3.5" />}
              label="Initiative"
              value={stakeholder.initiative.name}
            />
          )}
        </div>
      </div>

      {/* Main grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left column */}
        <div className="lg:col-span-2 space-y-6">
          {/* Warnings */}
          {(stakeholder.warnings?.length ?? 0) > 0 && (
            <Section
              title="Active Warnings"
              icon={<AlertTriangle className="w-4 h-4 text-orange-500" />}
            >
              <div className="space-y-2">
                {stakeholder.warnings?.map((w) => (
                  <div
                    key={w.id}
                    className="flex items-start gap-3 p-3.5 rounded-lg bg-orange-50/50 border border-orange-100"
                  >
                    <SeverityBadge severity={w.severity} size="sm" />
                    <p className="text-sm text-slate-700">{w.description}</p>
                  </div>
                ))}
              </div>
            </Section>
          )}

          {/* Recommendations */}
          {(stakeholder.recommendations?.length ?? 0) > 0 && (
            <Section
              title="Recommended Actions"
              icon={<Zap className="w-4 h-4 text-indigo-500" />}
            >
              <div className="space-y-2">
                {stakeholder.recommendations?.map((r) => {
                  const priorityColors: Record<string, string> = {
                    critical: "border-l-red-500",
                    high: "border-l-orange-400",
                    medium: "border-l-amber-400",
                    low: "border-l-slate-300",
                  };
                  return (
                    <div
                      key={r.id}
                      className={cn(
                        "p-4 rounded-lg border border-slate-200 border-l-4",
                        priorityColors[r.priority] ?? "border-l-slate-300"
                      )}
                    >
                      <p className="text-xs font-semibold text-slate-500 uppercase tracking-wide mb-1">
                        {labelify(r.priority)} Priority
                      </p>
                      <p className="text-sm text-slate-800">
                        {r.recommendationText}
                      </p>
                      <p className="text-xs text-slate-400 mt-1.5">
                        {r.rationale}
                      </p>
                    </div>
                  );
                })}
              </div>
            </Section>
          )}

          {/* Interaction timeline */}
          <Section
            title="Interaction Timeline"
            icon={<MessageSquare className="w-4 h-4 text-slate-400" />}
            action={
              <button
                onClick={() => setShowLogInteraction(true)}
                className="text-xs text-indigo-600 hover:text-indigo-700 font-medium"
              >
                + Log
              </button>
            }
          >
            {(stakeholder.interactions?.length ?? 0) === 0 ? (
              <p className="text-sm text-slate-400 py-4 text-center">
                No interactions logged yet.
              </p>
            ) : (
              <div className="space-y-3">
                {stakeholder.interactions?.map((i) => (
                  <InteractionEntry key={i.id} interaction={i} />
                ))}
              </div>
            )}
          </Section>
        </div>

        {/* Right column */}
        <div className="space-y-6">
          {/* Health Score breakdown */}
          <Section
            title="Health Score"
            icon={<TrendingUp className="w-4 h-4 text-emerald-500" />}
          >
            <div className="space-y-3">
              {Object.entries(factors)
                .filter(([k]) => k !== "total")
                .map(([key, value]) => (
                  <ScoreBar
                    key={key}
                    label={labelify(key)}
                    value={value}
                    max={key === "recency" ? 20 : key === "frequency" ? 15 : key === "sentiment" ? 18 : key === "followUp" ? 12 : key === "stance" ? 15 : key === "warnings" ? 10 : 5}
                  />
                ))}
              <div className="pt-2 border-t border-slate-100 flex justify-between">
                <span className="text-xs font-semibold text-slate-500">
                  Total
                </span>
                <span className="text-sm font-bold text-slate-900">
                  {Math.round(score)}/100
                </span>
              </div>
            </div>
          </Section>

          {/* Sentiment trend */}
          {sentimentChartData.length > 1 && (
            <Section title="Sentiment Trend" icon={null}>
              <ResponsiveContainer width="100%" height={100}>
                <LineChart data={sentimentChartData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
                  <XAxis
                    dataKey="date"
                    tick={{ fontSize: 9, fill: "#94a3b8" }}
                    tickLine={false}
                    hide
                  />
                  <YAxis
                    domain={[0, 3]}
                    ticks={[0, 1, 2, 3]}
                    tick={{ fontSize: 9, fill: "#94a3b8" }}
                    tickFormatter={(v) =>
                      ["Neg", "Mixed", "Neutral", "Pos"][v] ?? ""
                    }
                    tickLine={false}
                    axisLine={false}
                    width={40}
                  />
                  <Tooltip
                    formatter={(v) =>
                      ["Negative", "Mixed", "Neutral", "Positive"][
                        v as number
                      ] ?? v
                    }
                    contentStyle={{
                      fontSize: "11px",
                      border: "1px solid #e2e8f0",
                      borderRadius: "8px",
                    }}
                  />
                  <Line
                    type="monotone"
                    dataKey="sentiment"
                    stroke="#6366f1"
                    strokeWidth={2}
                    dot={{ r: 3, fill: "#6366f1" }}
                  />
                </LineChart>
              </ResponsiveContainer>
            </Section>
          )}

          {/* Meeting Brief */}
          {stakeholder.meetingBrief && (
            <MeetingBriefPanel brief={stakeholder.meetingBrief} />
          )}

          {/* Notes */}
          {stakeholder.notes && (
            <Section
              title="Notes"
              icon={<ClipboardList className="w-4 h-4 text-slate-400" />}
            >
              <p className="text-sm text-slate-600 leading-relaxed">
                {stakeholder.notes}
              </p>
            </Section>
          )}
        </div>
      </div>

      {showLogInteraction && (
        <InteractionLogModal
          stakeholderId={id}
          stakeholderName={stakeholder.name}
          onClose={() => setShowLogInteraction(false)}
        />
      )}
    </div>
  );
}

// ─── Sub-components ───────────────────────────────────────────────────────────

function Section({
  title,
  icon,
  action,
  children,
}: {
  title: string;
  icon: React.ReactNode;
  action?: React.ReactNode;
  children: React.ReactNode;
}) {
  return (
    <div className="bg-white rounded-xl border border-slate-200 p-5">
      <div className="flex items-center justify-between mb-4">
        <h3 className="flex items-center gap-2 text-sm font-semibold text-slate-700">
          {icon}
          {title}
        </h3>
        {action}
      </div>
      {children}
    </div>
  );
}

function MetaItem({
  icon,
  label,
  value,
}: {
  icon: React.ReactNode;
  label?: string;
  value: string;
}) {
  return (
    <div className="flex items-center gap-1.5 text-sm text-slate-500">
      <span className="text-slate-400">{icon}</span>
      {label && <span className="text-slate-400">{label}:</span>}
      <span>{value}</span>
    </div>
  );
}

function InteractionEntry({ interaction }: { interaction: any }) {
  const sentColors =
    SENTIMENT_COLORS[interaction.sentiment as keyof typeof SENTIMENT_COLORS];

  return (
    <div className="flex gap-3">
      <div className="flex flex-col items-center">
        <div
          className={cn("w-2.5 h-2.5 rounded-full mt-1.5 shrink-0", `bg-[${sentColors.hex}]`)}
          style={{ backgroundColor: sentColors.hex }}
        />
        <div className="w-px flex-1 bg-slate-100 mt-1" />
      </div>
      <div className="pb-4 flex-1">
        <div className="flex items-center gap-2 mb-1">
          <span className="text-xs font-semibold text-slate-700">
            {formatDate(interaction.date)}
          </span>
          <span className="text-xs text-slate-400">·</span>
          <span className="text-xs text-slate-500">
            {labelify(interaction.channel)} · {labelify(interaction.type)}
          </span>
          <span
            className={cn(
              "text-xs font-medium px-1.5 py-0.5 rounded",
              sentColors.bg,
              sentColors.text
            )}
          >
            {labelify(interaction.sentiment)}
          </span>
        </div>
        <p className="text-sm text-slate-700 leading-relaxed">
          {interaction.summary}
        </p>
        {interaction.commitmentsMade && (
          <div className="flex items-start gap-1.5 mt-2">
            <Clock className="w-3 h-3 text-slate-400 mt-0.5 shrink-0" />
            <p className="text-xs text-slate-500">
              Commitment: {interaction.commitmentsMade}
            </p>
            <span
              className={cn(
                "text-xs px-1.5 py-0.5 rounded ml-auto",
                interaction.followUpStatus === "completed"
                  ? "bg-emerald-50 text-emerald-600"
                  : interaction.followUpStatus === "overdue"
                    ? "bg-red-50 text-red-600"
                    : "bg-slate-100 text-slate-500"
              )}
            >
              {labelify(interaction.followUpStatus)}
            </span>
          </div>
        )}
      </div>
    </div>
  );
}

function ScoreBar({
  label,
  value,
  max,
}: {
  label: string;
  value: number;
  max: number;
}) {
  const pct = max > 0 ? Math.min((value / max) * 100, 100) : 0;
  const color =
    pct >= 70 ? "bg-emerald-500" : pct >= 40 ? "bg-amber-400" : "bg-red-400";

  return (
    <div>
      <div className="flex justify-between mb-1">
        <span className="text-xs text-slate-500">{label}</span>
        <span className="text-xs font-medium text-slate-700">
          {value}/{max}
        </span>
      </div>
      <div className="w-full bg-slate-100 rounded-full h-1.5">
        <div
          className={cn("h-1.5 rounded-full transition-all", color)}
          style={{ width: `${pct}%` }}
        />
      </div>
    </div>
  );
}

function MeetingBriefPanel({ brief }: { brief: any }) {
  return (
    <div className="bg-indigo-50 border border-indigo-100 rounded-xl p-5">
      <h3 className="flex items-center gap-2 text-sm font-semibold text-indigo-800 mb-4">
        <Calendar className="w-4 h-4" />
        Before Your Next Meeting
      </h3>
      <div className="space-y-3">
        <BriefRow label="Last contact" value={brief.lastInteractionSummary} />
        <BriefRow label="Current health" value={brief.currentHealth} />
        {brief.unresolvedCommitments.length > 0 && (
          <BriefRow
            label="Open commitments"
            value={brief.unresolvedCommitments[0]}
            alert
          />
        )}
        <BriefRow label="Likely stance" value={brief.likelyStance} />
        <BriefRow label="Objective" value={brief.recommendedObjective} />
        {brief.suggestedTalkingPoints.length > 0 && (
          <div>
            <p className="text-xs font-semibold text-indigo-600 mb-1.5">
              Talking points
            </p>
            <ul className="space-y-1">
              {brief.suggestedTalkingPoints.map((pt: string, i: number) => (
                <li key={i} className="text-xs text-slate-600 flex items-start gap-1.5">
                  <span className="text-indigo-400 mt-0.5">→</span>
                  {pt}
                </li>
              ))}
            </ul>
          </div>
        )}
      </div>
    </div>
  );
}

function BriefRow({
  label,
  value,
  alert,
}: {
  label: string;
  value: string;
  alert?: boolean;
}) {
  return (
    <div>
      <p className="text-xs font-semibold text-indigo-600 mb-0.5">{label}</p>
      <p className={cn("text-xs leading-relaxed", alert ? "text-red-600" : "text-slate-600")}>
        {value}
      </p>
    </div>
  );
}
