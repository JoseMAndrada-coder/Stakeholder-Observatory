/**
 * Stakeholder Health Engine
 *
 * Computes a transparent 0–100 health score for a stakeholder.
 * Each dimension is independently capped and explained.
 *
 * Score breakdown (total = 100 pts):
 *   Recency of last interaction    : 20 pts
 *   Interaction frequency          : 15 pts
 *   Sentiment trend                : 18 pts
 *   Follow-up completion           : 12 pts
 *   Stakeholder stance             : 15 pts
 *   Unresolved warnings            : 10 pts
 *   Strategic priority adjustment  :  5 pts
 *   Relationship coverage bonus    :  5 pts
 *
 * RAG thresholds:
 *   Green : 75 – 100
 *   Amber : 45 – 74
 *   Red   : 0  – 44
 */

import { differenceInDays } from "date-fns";

export interface ScoringInput {
  interactions: Array<{
    date: Date | string;
    sentiment: string;
    engagementQuality: string;
    followUpStatus: string;
    followUpDate: Date | string | null;
  }>;
  stance: string;
  strategicPriority: string;
  openWarnings: number;
  criticalWarnings: number;
  isSingleThread?: boolean;
}

export interface ScoreFactors {
  recency: number;
  frequency: number;
  sentiment: number;
  followUp: number;
  stance: number;
  warnings: number;
  priority: number;
  coverage: number;
  total: number;
}

export interface HealthResult {
  score: number;
  ragStatus: "green" | "amber" | "red";
  factors: ScoreFactors;
  summary: string;
}

// ─── Configuration (single source of truth) ──────────────────────────────────

const CONFIG = {
  maxRecency: 20,
  maxFrequency: 15,
  maxSentiment: 18,
  maxFollowUp: 12,
  maxStance: 15,
  maxWarnings: 10,
  maxPriority: 5,
  maxCoverage: 5,

  // Days thresholds for recency scoring
  recencyThresholds: {
    full: 7,      // 0–7 days: full score
    good: 14,     // 8–14 days: good score
    ok: 30,       // 15–30 days: ok
    weak: 60,     // 31–60 days: weak
    poor: 90,     // 61–90 days: poor
    // >90 days: minimal
  },

  // How many interactions in last 90 days for full frequency score
  frequencyTarget: 6,

  // Sentiment weights (used to compute a weighted average)
  sentimentWeights: {
    positive: 1.0,
    neutral: 0.6,
    mixed: 0.3,
    negative: 0.0,
  },

  ragThresholds: { green: 75, amber: 45 },
} as const;

// ─── Scoring functions ────────────────────────────────────────────────────────

function scoreRecency(interactions: ScoringInput["interactions"]): number {
  if (interactions.length === 0) return 0;
  const lastDate = interactions
    .map((i) => new Date(i.date))
    .sort((a, b) => b.getTime() - a.getTime())[0];
  const days = differenceInDays(new Date(), lastDate);

  if (days <= CONFIG.recencyThresholds.full) return CONFIG.maxRecency;
  if (days <= CONFIG.recencyThresholds.good)
    return Math.round(CONFIG.maxRecency * 0.85);
  if (days <= CONFIG.recencyThresholds.ok)
    return Math.round(CONFIG.maxRecency * 0.65);
  if (days <= CONFIG.recencyThresholds.weak)
    return Math.round(CONFIG.maxRecency * 0.40);
  if (days <= CONFIG.recencyThresholds.poor)
    return Math.round(CONFIG.maxRecency * 0.20);
  return Math.round(CONFIG.maxRecency * 0.05);
}

function scoreFrequency(interactions: ScoringInput["interactions"]): number {
  const cutoff = new Date();
  cutoff.setDate(cutoff.getDate() - 90);
  const recent = interactions.filter((i) => new Date(i.date) >= cutoff);
  const ratio = Math.min(recent.length / CONFIG.frequencyTarget, 1.0);
  return Math.round(CONFIG.maxFrequency * ratio);
}

function scoreSentiment(interactions: ScoringInput["interactions"]): number {
  if (interactions.length === 0) return Math.round(CONFIG.maxSentiment * 0.5);
  // Weight recent interactions more (last 3 get double weight)
  const sorted = [...interactions].sort(
    (a, b) => new Date(b.date).getTime() - new Date(a.date).getTime()
  );
  const recents = sorted.slice(0, 3);
  const older = sorted.slice(3);

  const weightedSum = [
    ...recents.map((i) => ({
      weight: 2,
      score: CONFIG.sentimentWeights[i.sentiment as keyof typeof CONFIG.sentimentWeights] ?? 0.5,
    })),
    ...older.map((i) => ({
      weight: 1,
      score: CONFIG.sentimentWeights[i.sentiment as keyof typeof CONFIG.sentimentWeights] ?? 0.5,
    })),
  ];

  const totalWeight = weightedSum.reduce((s, x) => s + x.weight, 0);
  const totalScore = weightedSum.reduce((s, x) => s + x.weight * x.score, 0);
  const avg = totalWeight > 0 ? totalScore / totalWeight : 0.5;
  return Math.round(CONFIG.maxSentiment * avg);
}

function scoreFollowUp(interactions: ScoringInput["interactions"]): number {
  const withFollowUp = interactions.filter(
    (i) => i.followUpStatus !== "none"
  );
  if (withFollowUp.length === 0) return CONFIG.maxFollowUp;

  const overdue = withFollowUp.filter((i) => i.followUpStatus === "overdue");
  const pending = withFollowUp.filter((i) => i.followUpStatus === "pending");
  const completed = withFollowUp.filter(
    (i) => i.followUpStatus === "completed"
  );

  // Penalise overdue heavily
  const total = withFollowUp.length;
  const penalty = (overdue.length * 3 + pending.length * 0.5) / (total * 3);
  const bonus = completed.length / total;
  const ratio = Math.max(0, bonus - penalty + 0.5);
  return Math.round(CONFIG.maxFollowUp * Math.min(ratio, 1));
}

function scoreStance(stance: string): number {
  const map: Record<string, number> = {
    supporter: 1.0,
    neutral: 0.6,
    unknown: 0.4,
    blocker: 0.0,
  };
  return Math.round(CONFIG.maxStance * (map[stance] ?? 0.4));
}

function scoreWarnings(openWarnings: number, criticalWarnings: number): number {
  if (openWarnings === 0) return CONFIG.maxWarnings;
  const penalty = criticalWarnings * 4 + (openWarnings - criticalWarnings) * 2;
  return Math.max(0, CONFIG.maxWarnings - penalty);
}

function scorePriority(strategicPriority: string): number {
  // Higher priority = more weight on getting it right (bonus if healthy, no penalty here)
  // This dimension is a small bonus for effort invested in critical stakeholders
  const map: Record<string, number> = {
    critical: 5,
    high: 4,
    medium: 3,
    low: 2,
  };
  return map[strategicPriority] ?? 3;
}

function scoreCoverage(isSingleThread?: boolean): number {
  return isSingleThread ? 0 : CONFIG.maxCoverage;
}

// ─── Main export ──────────────────────────────────────────────────────────────

export function computeHealthScore(input: ScoringInput): HealthResult {
  const recency = scoreRecency(input.interactions);
  const frequency = scoreFrequency(input.interactions);
  const sentiment = scoreSentiment(input.interactions);
  const followUp = scoreFollowUp(input.interactions);
  const stance = scoreStance(input.stance);
  const warnings = scoreWarnings(input.openWarnings, input.criticalWarnings);
  const priority = scorePriority(input.strategicPriority);
  const coverage = scoreCoverage(input.isSingleThread);

  const total = Math.min(
    100,
    recency + frequency + sentiment + followUp + stance + warnings + priority + coverage
  );

  const ragStatus =
    total >= CONFIG.ragThresholds.green
      ? "green"
      : total >= CONFIG.ragThresholds.amber
        ? "amber"
        : "red";

  const summary = buildSummary(total, ragStatus, {
    recency, frequency, sentiment, followUp, stance, warnings, priority, coverage
  });

  return {
    score: total,
    ragStatus,
    factors: { recency, frequency, sentiment, followUp, stance, warnings, priority, coverage, total },
    summary,
  };
}

function buildSummary(
  score: number,
  rag: string,
  factors: Omit<ScoreFactors, "total">
): string {
  const issues: string[] = [];

  if (factors.recency < 8) issues.push("no recent interaction");
  if (factors.frequency < 6) issues.push("infrequent engagement");
  if (factors.sentiment < 8) issues.push("negative sentiment trend");
  if (factors.followUp < 5) issues.push("overdue follow-ups");
  if (factors.stance === 0) issues.push("stakeholder is a blocker");
  if (factors.warnings < 4) issues.push("multiple open warnings");
  if (factors.coverage === 0) issues.push("single-thread relationship risk");

  if (rag === "green") return `Score ${score}/100 — Healthy relationship.`;
  if (issues.length === 0) return `Score ${score}/100 — Monitor closely.`;
  return `Score ${score}/100 — Issues: ${issues.join(", ")}.`;
}

// ─── Group / Initiative aggregation ──────────────────────────────────────────

export function aggregateGroupHealth(
  scores: number[]
): { score: number; ragStatus: "green" | "amber" | "red" } {
  if (scores.length === 0) return { score: 0, ragStatus: "red" };
  const avg = scores.reduce((s, x) => s + x, 0) / scores.length;
  const score = Math.round(avg);
  const ragStatus =
    score >= CONFIG.ragThresholds.green
      ? "green"
      : score >= CONFIG.ragThresholds.amber
        ? "amber"
        : "red";
  return { score, ragStatus };
}
