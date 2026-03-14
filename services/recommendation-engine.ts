/**
 * Recommendation Engine
 *
 * Generates actionable recommendations based on warnings,
 * stakeholder profile, and engagement patterns.
 */

import { differenceInDays } from "date-fns";

export interface RecommendationInput {
  stakeholderId: string;
  name: string;
  stance: string;
  strategicPriority: string;
  influenceLevel: string;
  decisionRole: string | null;
  openWarnings: Array<{ type: string; severity: string }>;
  lastInteractionDate?: Date | string | null;
  overdueFollowUps: number;
  sentiment: string | null;
  isSingleThread?: boolean;
  hasUpcomingMilestone?: boolean;
  existingRecommendations: Array<{ type: string; status: string }>;
}

export interface GeneratedRecommendation {
  stakeholderId: string;
  type: string;
  priority: "low" | "medium" | "high" | "critical";
  recommendationText: string;
  rationale: string;
}

export function generateRecommendations(
  input: RecommendationInput
): GeneratedRecommendation[] {
  const recs: GeneratedRecommendation[] = [];
  const existing = new Set(
    input.existingRecommendations
      .filter((r) => r.status === "open")
      .map((r) => r.type)
  );

  const daysSinceLast = input.lastInteractionDate
    ? differenceInDays(new Date(), new Date(input.lastInteractionDate))
    : 9999;

  const warningTypes = new Set(input.openWarnings.map((w) => w.type));
  const hasCriticalWarning = input.openWarnings.some(
    (w) => w.severity === "critical"
  );

  // Rec 1: Urgent 1:1 if critical/high priority and no recent interaction
  if (
    !existing.has("urgent_engagement") &&
    daysSinceLast > 21 &&
    (input.strategicPriority === "critical" || input.strategicPriority === "high")
  ) {
    recs.push({
      stakeholderId: input.stakeholderId,
      type: "urgent_engagement",
      priority: input.strategicPriority === "critical" ? "critical" : "high",
      recommendationText: `Schedule a 1:1 with ${input.name} this week to re-establish direct engagement.`,
      rationale: `${input.name} is a ${input.strategicPriority}-priority stakeholder with no interaction for ${daysSinceLast} days.`,
    });
  }

  // Rec 2: Sponsor-led re-engagement for blockers
  if (
    !existing.has("sponsor_re_engagement") &&
    input.stance === "blocker" &&
    (input.strategicPriority === "critical" || input.strategicPriority === "high")
  ) {
    recs.push({
      stakeholderId: input.stakeholderId,
      type: "sponsor_re_engagement",
      priority: hasCriticalWarning ? "critical" : "high",
      recommendationText: `Arrange a sponsor-led engagement with ${input.name} to address concerns at a senior level. Do not continue at programme manager level only.`,
      rationale: `${input.name} has a blocker stance and continued peer-level engagement is insufficient to shift position.`,
    });
  }

  // Rec 3: Add second relationship owner for single-thread risk
  if (!existing.has("coverage_improvement") && input.isSingleThread) {
    recs.push({
      stakeholderId: input.stakeholderId,
      type: "coverage_improvement",
      priority: input.strategicPriority === "critical" ? "high" : "medium",
      recommendationText: `Add a second relationship owner for ${input.name} to reduce single-thread dependency.`,
      rationale: `The current relationship with ${input.name} is single-threaded. If the primary owner becomes unavailable, engagement will break.`,
    });
  }

  // Rec 4: Overdue follow-ups
  if (!existing.has("overdue_deliverable") && input.overdueFollowUps > 0) {
    recs.push({
      stakeholderId: input.stakeholderId,
      type: "overdue_deliverable",
      priority: input.strategicPriority === "critical" ? "high" : "medium",
      recommendationText: `Complete ${input.overdueFollowUps} overdue commitment(s) made to ${input.name} and follow up directly — do not just send by email.`,
      rationale: `Unresolved commitments erode trust. ${input.name} is waiting on outstanding actions.`,
    });
  }

  // Rec 5: Milestone alignment
  if (
    !existing.has("milestone_alignment") &&
    input.hasUpcomingMilestone &&
    input.stance !== "supporter"
  ) {
    recs.push({
      stakeholderId: input.stakeholderId,
      type: "milestone_alignment",
      priority: hasCriticalWarning ? "critical" : "high",
      recommendationText: `Align with ${input.name} before the upcoming milestone. Clarify the decision required and their expected role.`,
      rationale: `${input.name} has an upcoming milestone requirement and is not yet confirmed as a supporter.`,
    });
  }

  // Rec 6: Sentiment recovery after negative interaction
  if (
    !existing.has("sentiment_recovery") &&
    input.sentiment === "negative" &&
    input.strategicPriority !== "low"
  ) {
    recs.push({
      stakeholderId: input.stakeholderId,
      type: "sentiment_recovery",
      priority: "medium",
      recommendationText: `Follow up with ${input.name} after the last negative interaction. Address concerns raised and reset the relationship.`,
      rationale: `The last recorded interaction with ${input.name} was negative. Left unaddressed, this risks further relationship deterioration.`,
    });
  }

  // Rec 7: Move from broadcast to workshop for low engagement
  if (
    !existing.has("engagement_mode_change") &&
    warningTypes.has("no_recent_interaction") &&
    (input.influenceLevel === "critical" || input.influenceLevel === "high")
  ) {
    recs.push({
      stakeholderId: input.stakeholderId,
      type: "engagement_mode_change",
      priority: "medium",
      recommendationText: `Move from broadcast updates to direct workshop or co-design engagement with ${input.name}. Passive communication is not working.`,
      rationale: `${input.name} has high influence but low engagement. Broadcast-style updates are insufficient for this stakeholder profile.`,
    });
  }

  return recs;
}

// ─── Meeting Brief Generator ──────────────────────────────────────────────────

export interface MeetingBriefInput {
  name: string;
  title: string | null;
  stance: string;
  influenceLevel: string;
  strategicPriority: string;
  decisionRole: string | null;
  lastInteraction: {
    date: Date | string;
    summary: string;
    sentiment: string;
    commitmentsMade: string | null;
    followUpStatus: string;
  } | null;
  currentScore: number;
  ragStatus: string;
  openWarnings: Array<{ type: string; description: string; severity: string }>;
  openRecommendations: Array<{ type: string; recommendationText: string; priority: string }>;
}

export interface MeetingBrief {
  lastInteractionSummary: string;
  currentHealth: string;
  openWarningsSummary: string[];
  unresolvedCommitments: string[];
  likelyStance: string;
  recommendedObjective: string;
  suggestedTalkingPoints: string[];
}

export function generateMeetingBrief(input: MeetingBriefInput): MeetingBrief {
  const daysSince = input.lastInteraction
    ? differenceInDays(new Date(), new Date(input.lastInteraction.date))
    : null;

  const lastInteractionSummary = input.lastInteraction
    ? `Last met ${daysSince} day${daysSince === 1 ? "" : "s"} ago. ${input.lastInteraction.summary.slice(0, 120)}${input.lastInteraction.summary.length > 120 ? "..." : ""}`
    : "No previous interactions recorded.";

  const currentHealth = `Score ${Math.round(input.currentScore)}/100 — ${input.ragStatus.charAt(0).toUpperCase() + input.ragStatus.slice(1)}.`;

  const openWarningsSummary = input.openWarnings.map(
    (w) => `[${w.severity.toUpperCase()}] ${w.description.slice(0, 100)}`
  );

  const unresolvedCommitments =
    input.lastInteraction?.commitmentsMade &&
    input.lastInteraction.followUpStatus !== "completed"
      ? [
          `${input.lastInteraction.commitmentsMade.slice(0, 120)} (status: ${input.lastInteraction.followUpStatus})`,
        ]
      : [];

  // Determine likely stance and objective
  const stanceMap: Record<string, string> = {
    supporter: "Likely supportive. Keep informed and energised.",
    neutral: "Stance is neutral. Explore concerns and find alignment.",
    blocker: "Active resistance likely. Objective is to understand and address blockers.",
    unknown: "Stance unknown. Use this meeting to establish their position.",
  };
  const likelyStance = stanceMap[input.stance] ?? "Unknown";

  const objectiveMap: Record<string, string> = {
    supporter: `Reinforce the relationship, share progress, and maintain advocacy. Ask how you can support them.`,
    neutral: `Understand what is preventing stronger support. Address any concerns. Move from neutral to supporter.`,
    blocker: `Listen without defending. Acknowledge their concerns. Agree on a path to resolution or escalation.`,
    unknown: `Establish rapport. Understand their priorities and interests. Position the programme as relevant to them.`,
  };
  const recommendedObjective = objectiveMap[input.stance] ?? objectiveMap.unknown;

  // Talking points based on context
  const talkingPoints: string[] = [];

  if (input.openWarnings.length > 0) {
    talkingPoints.push(
      `Address open concerns: ${input.openWarnings[0].type.replace(/_/g, " ")}`
    );
  }

  if (unresolvedCommitments.length > 0) {
    talkingPoints.push("Provide update on outstanding commitment from last meeting");
  }

  if (input.stance === "blocker") {
    talkingPoints.push("Ask: What would need to be true for you to feel comfortable with this?");
    talkingPoints.push("Identify whether concerns are principled or political");
  }

  if (input.decisionRole === "decision_maker" || input.decisionRole === "influencer") {
    talkingPoints.push("Confirm their upcoming decision points and how to provide supporting information");
  }

  if (input.influenceLevel === "critical") {
    talkingPoints.push("Reinforce the strategic importance of their sponsorship or buy-in");
  }

  talkingPoints.push(`Ask: What's your current biggest concern or priority right now?`);
  talkingPoints.push(`Ask: What would make this programme more valuable to you personally?`);

  if (input.openRecommendations.length > 0) {
    talkingPoints.push(
      `Priority action: ${input.openRecommendations[0].recommendationText.slice(0, 80)}`
    );
  }

  return {
    lastInteractionSummary,
    currentHealth,
    openWarningsSummary,
    unresolvedCommitments,
    likelyStance,
    recommendedObjective,
    suggestedTalkingPoints: talkingPoints.slice(0, 6),
  };
}
