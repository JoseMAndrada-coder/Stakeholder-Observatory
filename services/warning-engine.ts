/**
 * Warning Detection Engine
 *
 * Evaluates a set of rules against stakeholder data and generates
 * Warning records when conditions are met.
 */

import { differenceInDays } from "date-fns";

export interface StakeholderWarningInput {
  id: string;
  name: string;
  stance: string;
  strategicPriority: string;
  influenceLevel: string;
  interactions: Array<{
    date: Date | string;
    sentiment: string;
    followUpDate: Date | string | null;
    followUpStatus: string;
  }>;
  existingWarnings: Array<{ type: string; status: string }>;
  previousScore?: number;
  currentScore: number;
  milestoneRequirements?: Array<{
    milestone: { dueDate: Date | string; name: string };
    engagedStatus: string;
  }>;
}

export interface GeneratedWarning {
  stakeholderId: string;
  type: string;
  severity: "low" | "medium" | "high" | "critical";
  description: string;
}

const RULES = {
  // Days without interaction thresholds
  noInteractionCritical: 21,
  noInteractionHigh: 30,
  noInteractionMedium: 45,

  // Follow-up overdue threshold in days
  overdueThreshold: 7,

  // Sentiment: number of recent negative/mixed to trigger warning
  negativeSentimentCount: 2,

  // Score drop to trigger health decline warning
  scoreDropThreshold: 15,

  // Days until milestone to trigger engagement risk
  milestoneRiskDays: 30,
} as const;

export function detectStakeholderWarnings(
  input: StakeholderWarningInput
): GeneratedWarning[] {
  const warnings: GeneratedWarning[] = [];
  const existing = new Set(
    input.existingWarnings
      .filter((w) => w.status !== "resolved")
      .map((w) => w.type)
  );

  const sorted = [...input.interactions].sort(
    (a, b) => new Date(b.date).getTime() - new Date(a.date).getTime()
  );
  const lastInteraction = sorted[0];
  const daysSinceLast = lastInteraction
    ? differenceInDays(new Date(), new Date(lastInteraction.date))
    : 9999;

  // Rule 1: No recent interaction
  if (!existing.has("no_recent_interaction")) {
    if (
      input.strategicPriority === "critical" &&
      daysSinceLast > RULES.noInteractionCritical
    ) {
      warnings.push({
        stakeholderId: input.id,
        type: "no_recent_interaction",
        severity: "critical",
        description: `No interaction with ${input.name} (critical priority) for ${daysSinceLast} days. Threshold: ${RULES.noInteractionCritical} days.`,
      });
    } else if (
      input.strategicPriority === "high" &&
      daysSinceLast > RULES.noInteractionHigh
    ) {
      warnings.push({
        stakeholderId: input.id,
        type: "no_recent_interaction",
        severity: "high",
        description: `No interaction with ${input.name} (high priority) for ${daysSinceLast} days. Threshold: ${RULES.noInteractionHigh} days.`,
      });
    } else if (
      input.influenceLevel === "critical" &&
      daysSinceLast > RULES.noInteractionCritical
    ) {
      warnings.push({
        stakeholderId: input.id,
        type: "no_recent_interaction",
        severity: "high",
        description: `No interaction with ${input.name} (critical influence) for ${daysSinceLast} days.`,
      });
    }
  }

  // Rule 2: Overdue follow-up
  const overdueFollowUps = input.interactions.filter((i) => {
    if (i.followUpStatus !== "overdue" && i.followUpDate) {
      const daysOver = differenceInDays(new Date(), new Date(i.followUpDate));
      return daysOver > RULES.overdueThreshold;
    }
    return i.followUpStatus === "overdue";
  });

  if (overdueFollowUps.length > 0 && !existing.has("overdue_follow_up")) {
    const severity =
      input.strategicPriority === "critical" || input.strategicPriority === "high"
        ? "high"
        : "medium";
    warnings.push({
      stakeholderId: input.id,
      type: "overdue_follow_up",
      severity,
      description: `${overdueFollowUps.length} overdue follow-up(s) with ${input.name}. Last commitment not fulfilled.`,
    });
  }

  // Rule 3: Multiple negative/mixed sentiments
  const recentInteractions = sorted.slice(0, 5);
  const negativeCount = recentInteractions.filter(
    (i) => i.sentiment === "negative" || i.sentiment === "mixed"
  ).length;

  if (
    negativeCount >= RULES.negativeSentimentCount &&
    !existing.has("sentiment_decline")
  ) {
    const severity =
      negativeCount >= 3
        ? "high"
        : input.strategicPriority === "critical"
          ? "high"
          : "medium";
    warnings.push({
      stakeholderId: input.id,
      type: "sentiment_decline",
      severity,
      description: `${negativeCount} of last ${recentInteractions.length} interactions with ${input.name} have negative or mixed sentiment.`,
    });
  }

  // Rule 4: Health score drop
  if (
    input.previousScore !== undefined &&
    input.previousScore - input.currentScore > RULES.scoreDropThreshold &&
    !existing.has("health_decline")
  ) {
    warnings.push({
      stakeholderId: input.id,
      type: "health_decline",
      severity: "medium",
      description: `Health score for ${input.name} dropped by ${Math.round(input.previousScore - input.currentScore)} points (from ${Math.round(input.previousScore)} to ${Math.round(input.currentScore)}).`,
    });
  }

  // Rule 5: Blocker stakeholder with upcoming milestone
  if (input.stance === "blocker" && input.milestoneRequirements) {
    const criticalMilestones = input.milestoneRequirements.filter((req) => {
      const days = differenceInDays(new Date(req.milestone.dueDate), new Date());
      return (
        days <= RULES.milestoneRiskDays &&
        days >= 0 &&
        req.engagedStatus !== "completed"
      );
    });

    if (criticalMilestones.length > 0 && !existing.has("blocker_before_milestone")) {
      warnings.push({
        stakeholderId: input.id,
        type: "blocker_before_milestone",
        severity: "critical",
        description: `${input.name} is a blocker stakeholder with unresolved engagement required before milestone: "${criticalMilestones[0].milestone.name}" due in ${differenceInDays(new Date(criticalMilestones[0].milestone.dueDate), new Date())} days.`,
      });
    }
  }

  return warnings;
}
