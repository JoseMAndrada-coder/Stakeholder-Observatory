// Core domain types matching the Prisma schema

export type InfluenceLevel = "low" | "medium" | "high" | "critical";
export type InterestLevel = "low" | "medium" | "high";
export type Stance = "supporter" | "neutral" | "blocker" | "unknown";
export type StrategicPriority = "low" | "medium" | "high" | "critical";
export type DecisionRole =
  | "decision_maker"
  | "influencer"
  | "recommender"
  | "executor"
  | "observer";

export type Channel =
  | "meeting"
  | "email"
  | "slack"
  | "teams"
  | "call"
  | "workshop"
  | "informal";
export type InteractionType =
  | "one_to_one"
  | "team_meeting"
  | "steering_committee"
  | "workshop"
  | "update"
  | "escalation"
  | "check_in";
export type Sentiment = "positive" | "neutral" | "mixed" | "negative";
export type EngagementQuality = "low" | "medium" | "high";
export type FollowUpStatus = "none" | "pending" | "completed" | "overdue";

export type Severity = "low" | "medium" | "high" | "critical";
export type WarningStatus = "open" | "acknowledged" | "resolved";
export type RecommendationStatus = "open" | "actioned" | "dismissed";
export type RecommendationPriority = "low" | "medium" | "high" | "critical";

export type RagStatus = "green" | "amber" | "red";

export type InitiativeStatus =
  | "active"
  | "paused"
  | "completed"
  | "cancelled";
export type MilestoneStatus =
  | "upcoming"
  | "in_progress"
  | "completed"
  | "at_risk"
  | "missed";

// ─── Rich types returned from API ────────────────────────────────────────────

export interface Stakeholder {
  id: string;
  name: string;
  title: string | null;
  function: string | null;
  businessUnit: string | null;
  geography: string | null;
  email: string | null;
  stakeholderGroupId: string | null;
  linkedInitiativeId: string | null;
  influenceLevel: InfluenceLevel;
  interestLevel: InterestLevel;
  stance: Stance;
  strategicPriority: StrategicPriority;
  relationshipOwner: string | null;
  communicationPref: string | null;
  decisionRole: DecisionRole | null;
  engagementStrategy: string | null;
  notes: string | null;
  createdAt: string;
  updatedAt: string;
  // Relations
  stakeholderGroup?: StakeholderGroup | null;
  initiative?: Initiative | null;
  interactions?: Interaction[];
  warnings?: Warning[];
  recommendations?: Recommendation[];
  healthScoreSnapshots?: HealthScoreSnapshot[];
  // Computed
  latestHealthScore?: HealthScoreSnapshot | null;
  latestInteraction?: Interaction | null;
  // Meeting brief (returned by stakeholder detail API)
  meetingBrief?: {
    lastInteractionSummary: string;
    currentHealth: string;
    openWarningsSummary: string[];
    unresolvedCommitments: string[];
    likelyStance: string;
    recommendedObjective: string;
    suggestedTalkingPoints: string[];
  } | null;
}

export interface StakeholderGroup {
  id: string;
  name: string;
  description: string | null;
  owner: string;
  linkedInitiativeId: string | null;
  createdAt: string;
  updatedAt: string;
  initiative?: Initiative | null;
  stakeholders?: Stakeholder[];
  healthScoreSnapshots?: HealthScoreSnapshot[];
  warnings?: Warning[];
  recommendations?: Recommendation[];
  relationshipCoverages?: RelationshipCoverage[];
  latestHealthScore?: HealthScoreSnapshot | null;
  latestCoverage?: RelationshipCoverage | null;
}

export interface Initiative {
  id: string;
  name: string;
  description: string | null;
  status: InitiativeStatus;
  startDate: string | null;
  endDate: string | null;
  owner: string;
  createdAt: string;
  updatedAt: string;
  stakeholderGroups?: StakeholderGroup[];
  stakeholders?: Stakeholder[];
  milestones?: Milestone[];
  warnings?: Warning[];
  recommendations?: Recommendation[];
  healthScoreSnapshots?: HealthScoreSnapshot[];
  latestHealthScore?: HealthScoreSnapshot | null;
}

export interface Interaction {
  id: string;
  stakeholderId: string;
  date: string;
  channel: Channel;
  type: InteractionType;
  summary: string;
  sentiment: Sentiment;
  engagementQuality: EngagementQuality;
  commitmentsMade: string | null;
  followUpDate: string | null;
  followUpStatus: FollowUpStatus;
  meetingOutcome: string | null;
  keyTopics: string[];
  createdAt: string;
  updatedAt: string;
  stakeholder?: Stakeholder;
}

export interface Warning {
  id: string;
  stakeholderId: string | null;
  stakeholderGroupId: string | null;
  initiativeId: string | null;
  type: string;
  severity: Severity;
  description: string;
  status: WarningStatus;
  triggeredAt: string;
  resolvedAt: string | null;
  stakeholder?: Stakeholder | null;
  stakeholderGroup?: StakeholderGroup | null;
  initiative?: Initiative | null;
}

export interface Recommendation {
  id: string;
  stakeholderId: string | null;
  stakeholderGroupId: string | null;
  initiativeId: string | null;
  type: string;
  priority: RecommendationPriority;
  recommendationText: string;
  rationale: string;
  status: RecommendationStatus;
  createdAt: string;
  updatedAt: string;
  stakeholder?: Stakeholder | null;
  stakeholderGroup?: StakeholderGroup | null;
  initiative?: Initiative | null;
}

export interface HealthScoreSnapshot {
  id: string;
  stakeholderId: string | null;
  stakeholderGroupId: string | null;
  initiativeId: string | null;
  scoreNumeric: number;
  ragStatus: RagStatus;
  factorsJson: Record<string, number>;
  calculatedAt: string;
}

export interface RelationshipCoverage {
  id: string;
  stakeholderGroupId: string | null;
  initiativeId: string | null;
  coverageScore: number;
  singleThreadRisk: boolean;
  sponsorCoverage: boolean;
  breadthNotes: string | null;
  calculatedAt: string;
}

export interface Milestone {
  id: string;
  initiativeId: string;
  name: string;
  description: string | null;
  dueDate: string;
  status: MilestoneStatus;
  createdAt: string;
  updatedAt: string;
  stakeholderRequirements?: MilestoneStakeholderRequirement[];
}

export interface MilestoneStakeholderRequirement {
  id: string;
  milestoneId: string;
  stakeholderId: string;
  requiredEngagementType: string;
  engagedStatus: string;
  lastCheckedAt: string;
  stakeholder?: Stakeholder;
  milestone?: Milestone;
}

// ─── Dashboard / aggregated types ────────────────────────────────────────────

export interface DashboardStats {
  totalStakeholders: number;
  ragDistribution: { green: number; amber: number; red: number };
  openWarnings: number;
  criticalWarnings: number;
  overdueFollowUps: number;
  topRecommendations: Recommendation[];
  stakeholderRiskLeaderboard: Array<
    Stakeholder & { latestHealthScore: HealthScoreSnapshot }
  >;
  initiativeHealthSummary: Array<
    Initiative & { latestHealthScore: HealthScoreSnapshot }
  >;
}

// ─── Form types ───────────────────────────────────────────────────────────────

export interface CreateStakeholderInput {
  name: string;
  title?: string;
  function?: string;
  businessUnit?: string;
  geography?: string;
  email?: string;
  stakeholderGroupId?: string;
  linkedInitiativeId?: string;
  influenceLevel: InfluenceLevel;
  interestLevel: InterestLevel;
  stance: Stance;
  strategicPriority: StrategicPriority;
  relationshipOwner?: string;
  communicationPref?: string;
  decisionRole?: DecisionRole;
  engagementStrategy?: string;
  notes?: string;
}

export interface CreateInteractionInput {
  stakeholderId: string;
  date: string;
  channel: Channel;
  type: InteractionType;
  summary: string;
  sentiment: Sentiment;
  engagementQuality: EngagementQuality;
  commitmentsMade?: string;
  followUpDate?: string;
  followUpStatus: FollowUpStatus;
  meetingOutcome?: string;
  keyTopics?: string[];
}
