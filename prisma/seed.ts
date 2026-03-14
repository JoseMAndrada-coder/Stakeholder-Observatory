import { PrismaClient } from "@prisma/client";
import { subDays, addDays } from "date-fns";

const prisma = new PrismaClient();

async function main() {
  console.log("🌱 Seeding Stakeholder Pulse...");

  // Clean up in dependency order
  await prisma.milestoneStakeholderRequirement.deleteMany();
  await prisma.milestone.deleteMany();
  await prisma.healthScoreSnapshot.deleteMany();
  await prisma.relationshipCoverage.deleteMany();
  await prisma.recommendation.deleteMany();
  await prisma.warning.deleteMany();
  await prisma.interaction.deleteMany();
  await prisma.stakeholder.deleteMany();
  await prisma.stakeholderGroup.deleteMany();
  await prisma.initiative.deleteMany();

  const now = new Date();

  // ─── Initiatives ──────────────────────────────────────────────────────────
  const erp = await prisma.initiative.create({
    data: {
      name: "ERP Modernisation Programme",
      description:
        "Full SAP S/4HANA migration replacing legacy ERP across 8 business units. €28M investment over 24 months.",
      status: "active",
      startDate: subDays(now, 180),
      endDate: addDays(now, 365),
      owner: "Sarah Chen",
    },
  });

  const cx = await prisma.initiative.create({
    data: {
      name: "CX Transformation",
      description:
        "End-to-end customer experience redesign across digital and physical touchpoints. Focus on NPS improvement from 32 to 60.",
      status: "active",
      startDate: subDays(now, 90),
      endDate: addDays(now, 270),
      owner: "Marcus Webb",
    },
  });

  const ops = await prisma.initiative.create({
    data: {
      name: "Operational Excellence",
      description:
        "Lean and automation programme targeting 18% cost reduction. Includes RPA rollout and process standardisation.",
      status: "active",
      startDate: subDays(now, 60),
      endDate: addDays(now, 300),
      owner: "Priya Nair",
    },
  });

  // ─── Stakeholder Groups ───────────────────────────────────────────────────
  const execGroup = await prisma.stakeholderGroup.create({
    data: {
      name: "Executive Sponsors",
      description:
        "C-suite and direct reports who hold budget authority and programme mandate.",
      owner: "Sarah Chen",
      linkedInitiativeId: erp.id,
    },
  });

  const itGroup = await prisma.stakeholderGroup.create({
    data: {
      name: "IT & Architecture",
      description:
        "Technical decision makers and enterprise architects responsible for integration standards.",
      owner: "Tom Barker",
      linkedInitiativeId: erp.id,
    },
  });

  const bizGroup = await prisma.stakeholderGroup.create({
    data: {
      name: "Business Change Leads",
      description:
        "Divisional change leads responsible for adoption within their business units.",
      owner: "Sarah Chen",
      linkedInitiativeId: erp.id,
    },
  });

  const cxGroup = await prisma.stakeholderGroup.create({
    data: {
      name: "Customer Experience Team",
      description:
        "Product owners, UX leads, and customer insight managers driving the CX agenda.",
      owner: "Marcus Webb",
      linkedInitiativeId: cx.id,
    },
  });

  const finGroup = await prisma.stakeholderGroup.create({
    data: {
      name: "Finance & Compliance",
      description:
        "Finance controllers and compliance officers with sign-off authority on budget and risk.",
      owner: "Priya Nair",
      linkedInitiativeId: ops.id,
    },
  });

  // ─── Stakeholders ─────────────────────────────────────────────────────────
  const stakeholders = await Promise.all([
    // Exec Sponsors
    prisma.stakeholder.create({
      data: {
        name: "Diana Hartley",
        title: "Chief Operating Officer",
        function: "Operations",
        businessUnit: "Corporate",
        geography: "London",
        email: "d.hartley@corp.example",
        stakeholderGroupId: execGroup.id,
        linkedInitiativeId: erp.id,
        influenceLevel: "critical",
        interestLevel: "high",
        stance: "supporter",
        strategicPriority: "critical",
        relationshipOwner: "Sarah Chen",
        decisionRole: "decision_maker",
        communicationPref: "Executive briefing, monthly",
        engagementStrategy:
          "Keep closely aligned. Monthly steering updates. Escalate risks early.",
        notes:
          "Strong advocate but very time-constrained. Prefers concise written updates over meetings.",
      },
    }),

    prisma.stakeholder.create({
      data: {
        name: "Robert Kavanagh",
        title: "Chief Financial Officer",
        function: "Finance",
        businessUnit: "Corporate",
        geography: "Dublin",
        email: "r.kavanagh@corp.example",
        stakeholderGroupId: execGroup.id,
        linkedInitiativeId: erp.id,
        influenceLevel: "critical",
        interestLevel: "medium",
        stance: "neutral",
        strategicPriority: "critical",
        relationshipOwner: "Sarah Chen",
        decisionRole: "decision_maker",
        communicationPref: "Monthly financial review",
        engagementStrategy:
          "Focus on ROI narrative and cost variance. Avoid technical detail.",
        notes:
          "Skeptical about timeline. Needs clear financial milestones. Not actively engaged since Q3.",
      },
    }),

    prisma.stakeholder.create({
      data: {
        name: "Vivienne Osei",
        title: "Chief People Officer",
        function: "HR",
        businessUnit: "Corporate",
        geography: "London",
        email: "v.osei@corp.example",
        stakeholderGroupId: execGroup.id,
        linkedInitiativeId: erp.id,
        influenceLevel: "high",
        interestLevel: "high",
        stance: "supporter",
        strategicPriority: "high",
        relationshipOwner: "Sarah Chen",
        decisionRole: "influencer",
        communicationPref: "Bi-weekly check-in",
        engagementStrategy:
          "Engage on people change impact. Leverage as internal champion.",
        notes:
          "Very engaged. Positive sentiment but concerned about pace of change comms.",
      },
    }),

    // IT Group
    prisma.stakeholder.create({
      data: {
        name: "Tom Barker",
        title: "VP Enterprise Architecture",
        function: "IT",
        businessUnit: "Technology",
        geography: "London",
        email: "t.barker@corp.example",
        stakeholderGroupId: itGroup.id,
        linkedInitiativeId: erp.id,
        influenceLevel: "high",
        interestLevel: "high",
        stance: "supporter",
        strategicPriority: "high",
        relationshipOwner: "Tom Barker",
        decisionRole: "decision_maker",
        communicationPref: "Weekly technical sync",
        engagementStrategy:
          "Keep in the decision loop. Technical co-ownership mindset.",
        notes: "Strong technical champion. Owns integration standards.",
      },
    }),

    prisma.stakeholder.create({
      data: {
        name: "Farouk Al-Rashid",
        title: "Head of Cybersecurity",
        function: "IT",
        businessUnit: "Technology",
        geography: "Dubai",
        email: "f.alrashid@corp.example",
        stakeholderGroupId: itGroup.id,
        linkedInitiativeId: erp.id,
        influenceLevel: "high",
        interestLevel: "low",
        stance: "blocker",
        strategicPriority: "high",
        relationshipOwner: "Tom Barker",
        decisionRole: "influencer",
        communicationPref: "Ad hoc when security reviews needed",
        engagementStrategy:
          "Proactively address security concerns. Pull into review gates early.",
        notes:
          "Raised data residency concerns in last security review. Not yet resolved. Potential blocker for go-live.",
      },
    }),

    prisma.stakeholder.create({
      data: {
        name: "Chloe Whitmore",
        title: "IT Programme Manager",
        function: "IT",
        businessUnit: "Technology",
        geography: "London",
        email: "c.whitmore@corp.example",
        stakeholderGroupId: itGroup.id,
        linkedInitiativeId: erp.id,
        influenceLevel: "medium",
        interestLevel: "high",
        stance: "supporter",
        strategicPriority: "medium",
        relationshipOwner: "Tom Barker",
        decisionRole: "executor",
        communicationPref: "Daily standup",
        engagementStrategy: "Day-to-day delivery partner.",
        notes: "Reliable executor. Needs clear priorities.",
      },
    }),

    // Business Change Leads
    prisma.stakeholder.create({
      data: {
        name: "James Thornton",
        title: "Finance Change Lead",
        function: "Finance",
        businessUnit: "Finance Division",
        geography: "London",
        email: "j.thornton@corp.example",
        stakeholderGroupId: bizGroup.id,
        linkedInitiativeId: erp.id,
        influenceLevel: "medium",
        interestLevel: "high",
        stance: "supporter",
        strategicPriority: "high",
        relationshipOwner: "Sarah Chen",
        decisionRole: "recommender",
        communicationPref: "Weekly change sync",
        engagementStrategy:
          "Keep informed and empowered to represent finance requirements.",
        notes: "Highly engaged. Good ambassador within Finance.",
      },
    }),

    prisma.stakeholder.create({
      data: {
        name: "Nneka Obasi",
        title: "Supply Chain Change Lead",
        function: "Supply Chain",
        businessUnit: "Operations",
        geography: "Lagos",
        email: "n.obasi@corp.example",
        stakeholderGroupId: bizGroup.id,
        linkedInitiativeId: erp.id,
        influenceLevel: "medium",
        interestLevel: "medium",
        stance: "neutral",
        strategicPriority: "high",
        relationshipOwner: "Sarah Chen",
        decisionRole: "recommender",
        communicationPref: "Fortnightly update call",
        engagementStrategy:
          "Needs more hands-on involvement. Risk of passive resistance.",
        notes:
          "Engagement has dropped. Last interaction was over 6 weeks ago. Supply chain module is critical path.",
      },
    }),

    prisma.stakeholder.create({
      data: {
        name: "David Schreiber",
        title: "HR Systems Lead",
        function: "HR",
        businessUnit: "HR Division",
        geography: "Frankfurt",
        email: "d.schreiber@corp.example",
        stakeholderGroupId: bizGroup.id,
        linkedInitiativeId: erp.id,
        influenceLevel: "low",
        interestLevel: "high",
        stance: "neutral",
        strategicPriority: "medium",
        relationshipOwner: "Sarah Chen",
        decisionRole: "executor",
        communicationPref: "Monthly update",
        engagementStrategy: "Share clear requirements and timelines.",
        notes:
          "Recently flagged concerns about HR module timeline. Follow-up outstanding.",
      },
    }),

    // CX Group
    prisma.stakeholder.create({
      data: {
        name: "Amara Singh",
        title: "VP Customer Experience",
        function: "Marketing",
        businessUnit: "Consumer",
        geography: "Singapore",
        email: "a.singh@corp.example",
        stakeholderGroupId: cxGroup.id,
        linkedInitiativeId: cx.id,
        influenceLevel: "high",
        interestLevel: "high",
        stance: "supporter",
        strategicPriority: "critical",
        relationshipOwner: "Marcus Webb",
        decisionRole: "decision_maker",
        communicationPref: "Weekly leadership sync",
        engagementStrategy:
          "Co-design partner. Keep in the strategic loop at all times.",
        notes:
          "Key sponsor in APAC. Very engaged but frustrated with pace of digital delivery.",
      },
    }),

    prisma.stakeholder.create({
      data: {
        name: "Luca Ferretti",
        title: "Head of Digital Product",
        function: "Product",
        businessUnit: "Digital",
        geography: "Milan",
        email: "l.ferretti@corp.example",
        stakeholderGroupId: cxGroup.id,
        linkedInitiativeId: cx.id,
        influenceLevel: "high",
        interestLevel: "high",
        stance: "neutral",
        strategicPriority: "high",
        relationshipOwner: "Marcus Webb",
        decisionRole: "decision_maker",
        communicationPref: "Bi-weekly product review",
        engagementStrategy:
          "Align on digital roadmap dependencies. Needs clearer vision from programme.",
        notes:
          "Has raised concerns about scope overlap with existing product team roadmap. Needs resolution.",
      },
    }),

    prisma.stakeholder.create({
      data: {
        name: "Sophia Müller",
        title: "Customer Insight Director",
        function: "Research",
        businessUnit: "Consumer",
        geography: "Berlin",
        email: "s.muller@corp.example",
        stakeholderGroupId: cxGroup.id,
        linkedInitiativeId: cx.id,
        influenceLevel: "medium",
        interestLevel: "high",
        stance: "supporter",
        strategicPriority: "medium",
        relationshipOwner: "Marcus Webb",
        decisionRole: "influencer",
        communicationPref: "Monthly insight review",
        engagementStrategy:
          "Leverage research capability. Share programme findings back.",
        notes: "Consistently positive. Good data sharing relationship.",
      },
    }),

    // Finance Group
    prisma.stakeholder.create({
      data: {
        name: "Helena Cross",
        title: "Group Financial Controller",
        function: "Finance",
        businessUnit: "Corporate",
        geography: "London",
        email: "h.cross@corp.example",
        stakeholderGroupId: finGroup.id,
        linkedInitiativeId: ops.id,
        influenceLevel: "high",
        interestLevel: "medium",
        stance: "blocker",
        strategicPriority: "critical",
        relationshipOwner: "Priya Nair",
        decisionRole: "decision_maker",
        communicationPref: "Quarterly business review",
        engagementStrategy:
          "Address control concerns directly. Engage on audit trail requirements.",
        notes:
          "Actively resistant to automation in month-end close. Influence is significant. Has escalated to CFO twice.",
      },
    }),

    prisma.stakeholder.create({
      data: {
        name: "Pierre Dupont",
        title: "Head of Compliance",
        function: "Legal & Compliance",
        businessUnit: "Corporate",
        geography: "Paris",
        email: "p.dupont@corp.example",
        stakeholderGroupId: finGroup.id,
        linkedInitiativeId: ops.id,
        influenceLevel: "high",
        interestLevel: "low",
        stance: "unknown",
        strategicPriority: "high",
        relationshipOwner: "Priya Nair",
        decisionRole: "influencer",
        communicationPref: "As needed",
        engagementStrategy:
          "Pull into compliance review checkpoints. Do not surprise.",
        notes:
          "Has not been formally engaged yet. Needs to sign off on automation framework before June.",
      },
    }),

    prisma.stakeholder.create({
      data: {
        name: "Kenji Yamamoto",
        title: "Head of Internal Audit",
        function: "Finance",
        businessUnit: "Corporate",
        geography: "Tokyo",
        email: "k.yamamoto@corp.example",
        stakeholderGroupId: finGroup.id,
        linkedInitiativeId: ops.id,
        influenceLevel: "medium",
        interestLevel: "low",
        stance: "neutral",
        strategicPriority: "medium",
        relationshipOwner: "Priya Nair",
        decisionRole: "observer",
        communicationPref: "Formal audit reporting cycle",
        engagementStrategy:
          "Keep informed at audit checkpoints. Low engagement needed.",
        notes: "Standard audit relationship. No issues to date.",
      },
    }),

    // Additional standalone stakeholders
    prisma.stakeholder.create({
      data: {
        name: "Marcus Webb",
        title: "Programme Director",
        function: "Transformation",
        businessUnit: "Corporate",
        geography: "London",
        email: "m.webb@corp.example",
        linkedInitiativeId: cx.id,
        influenceLevel: "critical",
        interestLevel: "high",
        stance: "supporter",
        strategicPriority: "critical",
        relationshipOwner: "Sarah Chen",
        decisionRole: "decision_maker",
        communicationPref: "Weekly leadership call",
        engagementStrategy: "Core team member. Weekly sync.",
        notes: "Programme Director for CX. Highly engaged.",
      },
    }),

    prisma.stakeholder.create({
      data: {
        name: "Priya Nair",
        title: "Head of Operational Excellence",
        function: "Operations",
        businessUnit: "Corporate",
        geography: "Bangalore",
        email: "p.nair@corp.example",
        linkedInitiativeId: ops.id,
        influenceLevel: "critical",
        interestLevel: "high",
        stance: "supporter",
        strategicPriority: "critical",
        relationshipOwner: "Sarah Chen",
        decisionRole: "decision_maker",
        communicationPref: "Weekly ops review",
        engagementStrategy: "Ops lead. Weekly programme sync.",
        notes: "Strong delivery focus. Excellent stakeholder manager.",
      },
    }),

    prisma.stakeholder.create({
      data: {
        name: "Sarah Chen",
        title: "Group Transformation Director",
        function: "Transformation",
        businessUnit: "Corporate",
        geography: "London",
        email: "s.chen@corp.example",
        linkedInitiativeId: erp.id,
        influenceLevel: "critical",
        interestLevel: "high",
        stance: "supporter",
        strategicPriority: "critical",
        relationshipOwner: "Diana Hartley",
        decisionRole: "decision_maker",
        communicationPref: "Weekly SteerCo",
        engagementStrategy: "Programme owner. Core team.",
        notes: "Overall programme sponsor. Excellent engagement.",
      },
    }),

    prisma.stakeholder.create({
      data: {
        name: "Olumide Adeyemi",
        title: "Regional Director, Africa",
        function: "Sales",
        businessUnit: "Emerging Markets",
        geography: "Lagos",
        email: "o.adeyemi@corp.example",
        linkedInitiativeId: cx.id,
        influenceLevel: "medium",
        interestLevel: "low",
        stance: "unknown",
        strategicPriority: "medium",
        relationshipOwner: "Marcus Webb",
        decisionRole: "observer",
        communicationPref: "Quarterly business review",
        engagementStrategy:
          "Include in regional rollout planning. Not yet engaged.",
        notes: "Needs to be onboarded to the programme. Low current awareness.",
      },
    }),

    prisma.stakeholder.create({
      data: {
        name: "Elena Vasquez",
        title: "Head of Change Management",
        function: "HR",
        businessUnit: "Corporate",
        geography: "Madrid",
        email: "e.vasquez@corp.example",
        linkedInitiativeId: erp.id,
        influenceLevel: "medium",
        interestLevel: "high",
        stance: "supporter",
        strategicPriority: "high",
        relationshipOwner: "Sarah Chen",
        decisionRole: "executor",
        communicationPref: "Weekly change team sync",
        engagementStrategy:
          "Change management lead. Weekly structured touchpoint.",
        notes:
          "Excellent. Owns OCM workstream. Proactively raising issues. Healthy relationship.",
      },
    }),
  ]);

  const [
    diana,
    robert,
    vivienne,
    tom,
    farouk,
    chloe,
    james,
    nneka,
    david,
    amara,
    luca,
    sophia,
    helena,
    pierre,
    kenji,
    marcus,
    priya,
    sarah,
    olumide,
    elena,
  ] = stakeholders;

  // ─── Interactions ─────────────────────────────────────────────────────────
  const interactions = [
    // Diana - healthy, regular
    {
      stakeholderId: diana.id,
      date: subDays(now, 5),
      channel: "meeting",
      type: "steering_committee",
      summary:
        "Monthly SteerCo. Reviewed Q3 progress, budget variance approved. Diana confirmed continued support and requested executive summary for board pack.",
      sentiment: "positive",
      engagementQuality: "high",
      commitmentsMade:
        "Provide board-ready exec summary by next Friday. Escalate data migration risks.",
      followUpDate: addDays(now, 2),
      followUpStatus: "pending",
      keyTopics: ["budget", "board pack", "data migration"],
    },
    {
      stakeholderId: diana.id,
      date: subDays(now, 35),
      channel: "meeting",
      type: "steering_committee",
      summary:
        "Reviewed Phase 2 plan. Diana requested clearer milestone definition. Agreed to tighten scope for Q4.",
      sentiment: "positive",
      engagementQuality: "high",
      commitmentsMade: "Refine Phase 2 milestone plan.",
      followUpDate: subDays(now, 28),
      followUpStatus: "completed",
      keyTopics: ["milestones", "scope", "Phase 2"],
    },
    {
      stakeholderId: diana.id,
      date: subDays(now, 65),
      channel: "meeting",
      type: "steering_committee",
      summary: "Programme kick-off SteerCo. Full alignment on vision and scope.",
      sentiment: "positive",
      engagementQuality: "high",
      commitmentsMade: "Finalise charter by end of month.",
      followUpDate: subDays(now, 55),
      followUpStatus: "completed",
      keyTopics: ["kick-off", "charter", "vision"],
    },

    // Robert - slipping
    {
      stakeholderId: robert.id,
      date: subDays(now, 48),
      channel: "meeting",
      type: "one_to_one",
      summary:
        "Quarterly financial review. Robert raised concern about ERP implementation costs vs budget. Questioned ROI model assumptions.",
      sentiment: "mixed",
      engagementQuality: "medium",
      commitmentsMade:
        "Revise ROI model with updated assumptions. Share by end of month.",
      followUpDate: subDays(now, 20),
      followUpStatus: "overdue",
      keyTopics: ["ROI", "budget", "cost overrun"],
    },
    {
      stakeholderId: robert.id,
      date: subDays(now, 95),
      channel: "meeting",
      type: "steering_committee",
      summary:
        "Attended SteerCo. Largely silent. Requested more detail on financial controls design.",
      sentiment: "neutral",
      engagementQuality: "low",
      commitmentsMade: "Send financial controls documentation.",
      followUpDate: subDays(now, 80),
      followUpStatus: "completed",
      keyTopics: ["controls", "financials"],
    },

    // Vivienne - engaged
    {
      stakeholderId: vivienne.id,
      date: subDays(now, 8),
      channel: "call",
      type: "check_in",
      summary:
        "Quick check-in ahead of HR workstream kick-off. Vivienne confirmed HR team resource allocation. Enthusiastic about people analytics features.",
      sentiment: "positive",
      engagementQuality: "high",
      commitmentsMade: "Nominate HR project rep by Friday.",
      followUpDate: addDays(now, 1),
      followUpStatus: "pending",
      keyTopics: ["HR workstream", "resource", "people analytics"],
    },
    {
      stakeholderId: vivienne.id,
      date: subDays(now, 22),
      channel: "meeting",
      type: "workshop",
      summary:
        "HR requirements workshop. Productive session. 43 requirements captured. Vivienne co-facilitated effectively.",
      sentiment: "positive",
      engagementQuality: "high",
      commitmentsMade: "Sign off requirements by next sprint.",
      followUpDate: subDays(now, 15),
      followUpStatus: "completed",
      keyTopics: ["requirements", "HR", "workshop"],
    },

    // Tom - solid
    {
      stakeholderId: tom.id,
      date: subDays(now, 4),
      channel: "meeting",
      type: "one_to_one",
      summary:
        "Weekly technical sync. Reviewed integration architecture for Modules 3 and 4. Agreement reached on API gateway approach.",
      sentiment: "positive",
      engagementQuality: "high",
      commitmentsMade:
        "Document integration pattern by Thursday. Share with vendor.",
      followUpDate: addDays(now, 3),
      followUpStatus: "pending",
      keyTopics: ["integration", "API", "architecture"],
    },
    {
      stakeholderId: tom.id,
      date: subDays(now, 11),
      channel: "meeting",
      type: "one_to_one",
      summary:
        "Reviewed security architecture decisions. Tom supportive of proposed approach. Minor concerns about legacy system interfaces.",
      sentiment: "positive",
      engagementQuality: "high",
      commitmentsMade: "Resolve legacy interface spec with Farouk.",
      followUpDate: subDays(now, 4),
      followUpStatus: "completed",
      keyTopics: ["security", "architecture", "legacy"],
    },

    // Farouk - risky
    {
      stakeholderId: farouk.id,
      date: subDays(now, 42),
      channel: "meeting",
      type: "one_to_one",
      summary:
        "Security review meeting. Farouk raised significant concerns about data residency in the UAE and compliance with local data sovereignty laws. Meeting ended without resolution.",
      sentiment: "negative",
      engagementQuality: "low",
      commitmentsMade: "Provide legal opinion on data residency by end of Q3.",
      followUpDate: subDays(now, 12),
      followUpStatus: "overdue",
      keyTopics: ["data residency", "UAE compliance", "security"],
    },

    // Chloe - healthy
    {
      stakeholderId: chloe.id,
      date: subDays(now, 2),
      channel: "meeting",
      type: "team_meeting",
      summary:
        "Sprint review. All sprint goals met. Integration testing started on schedule.",
      sentiment: "positive",
      engagementQuality: "high",
      commitmentsMade: "Produce test results summary for SteerCo.",
      followUpDate: addDays(now, 5),
      followUpStatus: "pending",
      keyTopics: ["sprint", "testing", "delivery"],
    },

    // James - engaged
    {
      stakeholderId: james.id,
      date: subDays(now, 10),
      channel: "meeting",
      type: "workshop",
      summary:
        "Finance process mapping session. 12 finance processes documented. James highly engaged and brought two senior analysts.",
      sentiment: "positive",
      engagementQuality: "high",
      commitmentsMade: "Validate process maps by end of week.",
      followUpDate: subDays(now, 3),
      followUpStatus: "completed",
      keyTopics: ["process mapping", "finance", "workshop"],
    },
    {
      stakeholderId: james.id,
      date: subDays(now, 28),
      channel: "call",
      type: "check_in",
      summary:
        "Monthly check-in. James positive about programme momentum. Flagged potential resource conflict in December.",
      sentiment: "positive",
      engagementQuality: "high",
      commitmentsMade: "Review December resource plan.",
      followUpDate: subDays(now, 20),
      followUpStatus: "completed",
      keyTopics: ["resource", "December", "planning"],
    },

    // Nneka - drifting
    {
      stakeholderId: nneka.id,
      date: subDays(now, 52),
      channel: "call",
      type: "check_in",
      summary:
        "Brief call. Nneka raised that supply chain requirements have changed since last workshop. Needs rescheduling.",
      sentiment: "mixed",
      engagementQuality: "medium",
      commitmentsMade: "Reschedule supply chain workshop.",
      followUpDate: subDays(now, 38),
      followUpStatus: "overdue",
      keyTopics: ["supply chain", "requirements", "workshop reschedule"],
    },

    // David - some concern
    {
      stakeholderId: david.id,
      date: subDays(now, 31),
      channel: "email",
      type: "update",
      summary:
        "Email update on HR module timeline. David replied expressing concern that the go-live date conflicts with their year-end payroll cycle.",
      sentiment: "mixed",
      engagementQuality: "medium",
      commitmentsMade: "Review HR go-live date with steering committee.",
      followUpDate: subDays(now, 17),
      followUpStatus: "overdue",
      keyTopics: ["HR module", "go-live", "payroll conflict"],
    },

    // Amara - strong
    {
      stakeholderId: amara.id,
      date: subDays(now, 6),
      channel: "meeting",
      type: "one_to_one",
      summary:
        "Weekly sync. Reviewed APAC digital rollout plan. Amara confirmed regional leadership support. Flagged concern about mobile-first UX not being prioritised.",
      sentiment: "positive",
      engagementQuality: "high",
      commitmentsMade:
        "Prioritise mobile UX sprint. Present roadmap update next week.",
      followUpDate: addDays(now, 1),
      followUpStatus: "pending",
      keyTopics: ["APAC", "mobile UX", "rollout"],
    },
    {
      stakeholderId: amara.id,
      date: subDays(now, 20),
      channel: "meeting",
      type: "workshop",
      summary:
        "APAC customer journey mapping workshop. Productive. 8 priority journeys identified.",
      sentiment: "positive",
      engagementQuality: "high",
      commitmentsMade: "Finalise journey maps.",
      followUpDate: subDays(now, 13),
      followUpStatus: "completed",
      keyTopics: ["journey mapping", "APAC", "CX"],
    },

    // Luca - tension
    {
      stakeholderId: luca.id,
      date: subDays(now, 16),
      channel: "meeting",
      type: "one_to_one",
      summary:
        "Product roadmap alignment meeting. Luca frustrated that programme is duplicating features already on the product roadmap. Meeting was tense.",
      sentiment: "negative",
      engagementQuality: "low",
      commitmentsMade: "Produce feature overlap analysis and share by EOW.",
      followUpDate: subDays(now, 9),
      followUpStatus: "overdue",
      keyTopics: ["roadmap", "duplication", "scope conflict"],
    },
    {
      stakeholderId: luca.id,
      date: subDays(now, 40),
      channel: "meeting",
      type: "one_to_one",
      summary:
        "Initial alignment meeting. Luca interested but cautious. Wants assurance on programme governance.",
      sentiment: "neutral",
      engagementQuality: "medium",
      commitmentsMade: "Share programme governance framework.",
      followUpDate: subDays(now, 33),
      followUpStatus: "completed",
      keyTopics: ["governance", "CX programme", "alignment"],
    },

    // Sophia - healthy
    {
      stakeholderId: sophia.id,
      date: subDays(now, 14),
      channel: "meeting",
      type: "one_to_one",
      summary:
        "Monthly insight review. Shared latest NPS data. Positive discussion about insight integration into the CX platform.",
      sentiment: "positive",
      engagementQuality: "high",
      commitmentsMade: "Share NPS data feed specification.",
      followUpDate: subDays(now, 7),
      followUpStatus: "completed",
      keyTopics: ["NPS", "insight", "data integration"],
    },

    // Helena - resistant
    {
      stakeholderId: helena.id,
      date: subDays(now, 19),
      channel: "meeting",
      type: "one_to_one",
      summary:
        "Meeting to discuss automation of month-end close. Helena strongly opposed. Expressed concerns about loss of control and audit trail.",
      sentiment: "negative",
      engagementQuality: "low",
      commitmentsMade:
        "Produce detailed control framework showing how audit trail is maintained.",
      followUpDate: subDays(now, 5),
      followUpStatus: "overdue",
      keyTopics: ["automation", "controls", "audit trail"],
    },
    {
      stakeholderId: helena.id,
      date: subDays(now, 55),
      channel: "meeting",
      type: "one_to_one",
      summary:
        "Initial programme introduction. Helena was polite but raised immediate concerns about scope of automation.",
      sentiment: "mixed",
      engagementQuality: "medium",
      commitmentsMade: "Send programme scope overview.",
      followUpDate: subDays(now, 48),
      followUpStatus: "completed",
      keyTopics: ["scope", "automation", "introduction"],
    },

    // Pierre - not yet engaged
    // No interactions seeded

    // Kenji - minimal
    {
      stakeholderId: kenji.id,
      date: subDays(now, 88),
      channel: "email",
      type: "update",
      summary: "Sent quarterly programme update email. No response received.",
      sentiment: "neutral",
      engagementQuality: "low",
      commitmentsMade: null,
      followUpDate: null,
      followUpStatus: "none",
      keyTopics: ["update", "audit"],
    },

    // Elena - excellent
    {
      stakeholderId: elena.id,
      date: subDays(now, 3),
      channel: "meeting",
      type: "one_to_one",
      summary:
        "Weekly OCM sync. Change impact assessment 80% complete. Training plan drafted. Elena flagged need for sponsor comms to be sent before training starts.",
      sentiment: "positive",
      engagementQuality: "high",
      commitmentsMade: "Draft sponsor comms email for review.",
      followUpDate: addDays(now, 4),
      followUpStatus: "pending",
      keyTopics: ["OCM", "training", "sponsor comms"],
    },
    {
      stakeholderId: elena.id,
      date: subDays(now, 10),
      channel: "meeting",
      type: "workshop",
      summary:
        "Change impact workshop with business leads. 120 change impacts documented across 6 workstreams.",
      sentiment: "positive",
      engagementQuality: "high",
      commitmentsMade: "Prioritise top 20 impacts for mitigation planning.",
      followUpDate: subDays(now, 3),
      followUpStatus: "completed",
      keyTopics: ["change impact", "workshop", "workstreams"],
    },
  ];

  for (const interaction of interactions) {
    await prisma.interaction.create({ data: interaction as any });
  }

  // ─── Milestones ───────────────────────────────────────────────────────────
  const m1 = await prisma.milestone.create({
    data: {
      initiativeId: erp.id,
      name: "Architecture & Design Sign-off",
      description: "Technical architecture approved by all stakeholders",
      dueDate: addDays(now, 14),
      status: "in_progress",
    },
  });

  const m2 = await prisma.milestone.create({
    data: {
      initiativeId: erp.id,
      name: "Phase 1 Go-Live: Finance Module",
      description: "Finance module go-live across 3 pilot business units",
      dueDate: addDays(now, 60),
      status: "upcoming",
    },
  });

  const m3 = await prisma.milestone.create({
    data: {
      initiativeId: erp.id,
      name: "Full Rollout",
      description: "All modules live across all business units",
      dueDate: addDays(now, 180),
      status: "upcoming",
    },
  });

  const m4 = await prisma.milestone.create({
    data: {
      initiativeId: cx.id,
      name: "APAC Digital Launch",
      description: "New digital CX platform launch in APAC markets",
      dueDate: addDays(now, 45),
      status: "in_progress",
    },
  });

  const m5 = await prisma.milestone.create({
    data: {
      initiativeId: cx.id,
      name: "Global Platform Rollout",
      description: "Full global rollout of CX platform",
      dueDate: addDays(now, 120),
      status: "upcoming",
    },
  });

  const m6 = await prisma.milestone.create({
    data: {
      initiativeId: ops.id,
      name: "RPA Phase 1 Deployment",
      description: "First 12 automation bots deployed in Finance",
      dueDate: addDays(now, 30),
      status: "at_risk",
    },
  });

  const m7 = await prisma.milestone.create({
    data: {
      initiativeId: ops.id,
      name: "Compliance Framework Approval",
      description: "Automation compliance framework approved by Legal",
      dueDate: addDays(now, 21),
      status: "at_risk",
    },
  });

  // Milestone requirements
  await prisma.milestoneStakeholderRequirement.createMany({
    data: [
      {
        milestoneId: m1.id,
        stakeholderId: farouk.id,
        requiredEngagementType: "security_review_sign_off",
        engagedStatus: "not_started",
      },
      {
        milestoneId: m1.id,
        stakeholderId: tom.id,
        requiredEngagementType: "architecture_sign_off",
        engagedStatus: "completed",
      },
      {
        milestoneId: m2.id,
        stakeholderId: diana.id,
        requiredEngagementType: "executive_sign_off",
        engagedStatus: "in_progress",
      },
      {
        milestoneId: m2.id,
        stakeholderId: robert.id,
        requiredEngagementType: "financial_sign_off",
        engagedStatus: "not_started",
      },
      {
        milestoneId: m6.id,
        stakeholderId: helena.id,
        requiredEngagementType: "controls_sign_off",
        engagedStatus: "not_started",
      },
      {
        milestoneId: m7.id,
        stakeholderId: pierre.id,
        requiredEngagementType: "compliance_sign_off",
        engagedStatus: "not_started",
      },
    ],
  });

  // ─── Warnings ─────────────────────────────────────────────────────────────
  await prisma.warning.createMany({
    data: [
      {
        stakeholderId: robert.id,
        type: "overdue_follow_up",
        severity: "high",
        description:
          "ROI model revision promised to Robert Kavanagh (CFO) is 28 days overdue. He raised cost concerns in last meeting and is awaiting response.",
        status: "open",
        triggeredAt: subDays(now, 8),
      },
      {
        stakeholderId: nneka.id,
        type: "no_recent_interaction",
        severity: "high",
        description:
          "No interaction with Nneka Obasi (Supply Chain Change Lead) for 52 days. She is a high-priority stakeholder on the critical path for ERP supply chain module.",
        status: "open",
        triggeredAt: subDays(now, 22),
      },
      {
        stakeholderId: farouk.id,
        type: "blocker_before_milestone",
        severity: "critical",
        description:
          "Farouk Al-Rashid (Cybersecurity) is unresolved on data residency concerns and must sign off Architecture milestone in 14 days. Follow-up is 30 days overdue.",
        status: "open",
        triggeredAt: subDays(now, 5),
      },
      {
        stakeholderId: pierre.id,
        type: "no_recent_interaction",
        severity: "critical",
        description:
          "Pierre Dupont (Head of Compliance) has never been engaged. He must approve the automation compliance framework before the milestone in 21 days.",
        status: "open",
        triggeredAt: subDays(now, 7),
      },
      {
        stakeholderId: helena.id,
        type: "sentiment_decline",
        severity: "high",
        description:
          "Helena Cross has expressed negative sentiment in 2 consecutive interactions. She has escalated to the CFO and is blocking RPA deployment.",
        status: "open",
        triggeredAt: subDays(now, 12),
      },
      {
        stakeholderId: luca.id,
        type: "sentiment_decline",
        severity: "medium",
        description:
          "Luca Ferretti's last interaction was negative (roadmap conflict). Feature overlap analysis follow-up is 9 days overdue.",
        status: "open",
        triggeredAt: subDays(now, 9),
      },
      {
        stakeholderGroupId: finGroup.id,
        type: "coverage_risk",
        severity: "high",
        description:
          "Finance & Compliance group is single-threaded on Priya Nair. No second relationship owner. Two critical stakeholders (Helena, Pierre) are resistant or unengaged.",
        status: "open",
        triggeredAt: subDays(now, 14),
      },
      {
        initiativeId: ops.id,
        type: "initiative_risk",
        severity: "critical",
        description:
          "Operational Excellence programme has 2 critical milestones at risk within 30 days with key blocker stakeholders not yet resolved.",
        status: "open",
        triggeredAt: subDays(now, 3),
      },
      {
        stakeholderId: david.id,
        type: "overdue_follow_up",
        severity: "medium",
        description:
          "HR go-live date conflict raised by David Schreiber has not been reviewed with SteerCo. Follow-up 17 days overdue.",
        status: "open",
        triggeredAt: subDays(now, 10),
      },
    ],
  });

  // ─── Recommendations ──────────────────────────────────────────────────────
  await prisma.recommendation.createMany({
    data: [
      {
        stakeholderId: farouk.id,
        type: "urgent_engagement",
        priority: "critical",
        recommendationText:
          "Request an urgent 1:1 with Farouk Al-Rashid this week. Bring legal opinion on data residency. Aim to reach a documented resolution or escalation path before Architecture milestone.",
        rationale:
          "Farouk is a critical gate for Architecture sign-off in 14 days. His data residency concerns are unresolved and no meeting has taken place in 42 days. Risk of milestone delay is high.",
        status: "open",
      },
      {
        stakeholderId: pierre.id,
        type: "first_engagement",
        priority: "critical",
        recommendationText:
          "Schedule an introductory meeting with Pierre Dupont (Compliance) this week. Present the automation compliance framework and agree a formal sign-off process before the 21-day milestone.",
        rationale:
          "Pierre has never been formally engaged and holds sign-off authority on a milestone at risk. First contact must happen immediately.",
        status: "open",
      },
      {
        stakeholderId: helena.id,
        type: "sponsor_re_engagement",
        priority: "high",
        recommendationText:
          "Arrange a sponsor-led meeting with Diana Hartley (COO) and Helena Cross to reset the relationship and address her audit trail concerns at a senior level.",
        rationale:
          "Helena has negative sentiment across 2 interactions and has already escalated to the CFO. Peer-level engagement is no longer sufficient. Senior sponsorship is needed to unlock this.",
        status: "open",
      },
      {
        stakeholderId: robert.id,
        type: "overdue_deliverable",
        priority: "high",
        recommendationText:
          "Complete and deliver the revised ROI model to Robert Kavanagh this week. Include sensitivity analysis and a risk-adjusted scenario. Follow up personally, do not send by email alone.",
        rationale:
          "The ROI model has been overdue for 28 days since Robert raised financial concerns. Continued delay risks loss of CFO confidence and potential budget challenge.",
        status: "open",
      },
      {
        stakeholderId: nneka.id,
        type: "re_engagement",
        priority: "high",
        recommendationText:
          "Re-engage Nneka Obasi with a direct call this week. Acknowledge the gap, ask what has changed in supply chain requirements, and reschedule the requirements workshop.",
        rationale:
          "52 days without interaction on a high-priority stakeholder on the critical path. The supply chain module depends on her engagement. Passive drift becoming active risk.",
        status: "open",
      },
      {
        stakeholderId: luca.id,
        type: "conflict_resolution",
        priority: "medium",
        recommendationText:
          "Complete the feature overlap analysis and arrange a structured alignment workshop with Luca Ferretti and the programme team to resolve roadmap conflicts.",
        rationale:
          "Luca has negative sentiment due to perceived duplication. An unresolved overdue deliverable is compounding the tension. Clear feature delineation will resolve this.",
        status: "open",
      },
      {
        stakeholderGroupId: finGroup.id,
        type: "coverage_improvement",
        priority: "high",
        recommendationText:
          "Add a second relationship owner for the Finance & Compliance group. Consider assigning a senior programme manager to manage Helena Cross and Pierre Dupont directly.",
        rationale:
          "Single-thread risk on Priya Nair for a group with two critical resistant/unengaged stakeholders. Coverage diversification is needed.",
        status: "open",
      },
      {
        stakeholderId: olumide.id,
        type: "onboarding",
        priority: "medium",
        recommendationText:
          "Onboard Olumide Adeyemi with a programme introduction briefing. Share programme summary and regional rollout timeline. Establish a quarterly touchpoint.",
        rationale:
          "Olumide has zero interactions and is categorised as unknown stance. Regional director in a key market that will be affected by the CX programme rollout.",
        status: "open",
      },
    ],
  });

  // ─── Health Score Snapshots ───────────────────────────────────────────────
  const healthSnapshots = [
    {
      stakeholderId: diana.id,
      scoreNumeric: 88,
      ragStatus: "green",
      factorsJson: {
        recency: 18,
        frequency: 18,
        sentiment: 16,
        followUp: 12,
        stance: 12,
        warnings: 10,
        priority: 2,
      },
    },
    {
      stakeholderId: robert.id,
      scoreNumeric: 38,
      ragStatus: "red",
      factorsJson: {
        recency: 6,
        frequency: 8,
        sentiment: 8,
        followUp: 2,
        stance: 8,
        warnings: 4,
        priority: 2,
      },
    },
    {
      stakeholderId: vivienne.id,
      scoreNumeric: 84,
      ragStatus: "green",
      factorsJson: {
        recency: 17,
        frequency: 16,
        sentiment: 16,
        followUp: 13,
        stance: 12,
        warnings: 8,
        priority: 2,
      },
    },
    {
      stakeholderId: tom.id,
      scoreNumeric: 90,
      ragStatus: "green",
      factorsJson: {
        recency: 20,
        frequency: 18,
        sentiment: 18,
        followUp: 14,
        stance: 12,
        warnings: 8,
        priority: 0,
      },
    },
    {
      stakeholderId: farouk.id,
      scoreNumeric: 22,
      ragStatus: "red",
      factorsJson: {
        recency: 4,
        frequency: 6,
        sentiment: 4,
        followUp: 0,
        stance: 0,
        warnings: 6,
        priority: 2,
      },
    },
    {
      stakeholderId: chloe.id,
      scoreNumeric: 86,
      ragStatus: "green",
      factorsJson: {
        recency: 19,
        frequency: 16,
        sentiment: 16,
        followUp: 13,
        stance: 12,
        warnings: 10,
        priority: 0,
      },
    },
    {
      stakeholderId: james.id,
      scoreNumeric: 91,
      ragStatus: "green",
      factorsJson: {
        recency: 18,
        frequency: 18,
        sentiment: 18,
        followUp: 15,
        stance: 12,
        warnings: 10,
        priority: 0,
      },
    },
    {
      stakeholderId: nneka.id,
      scoreNumeric: 34,
      ragStatus: "red",
      factorsJson: {
        recency: 3,
        frequency: 5,
        sentiment: 8,
        followUp: 2,
        stance: 8,
        warnings: 6,
        priority: 2,
      },
    },
    {
      stakeholderId: david.id,
      scoreNumeric: 52,
      ragStatus: "amber",
      factorsJson: {
        recency: 9,
        frequency: 8,
        sentiment: 10,
        followUp: 4,
        stance: 8,
        warnings: 8,
        priority: 5,
      },
    },
    {
      stakeholderId: amara.id,
      scoreNumeric: 82,
      ragStatus: "green",
      factorsJson: {
        recency: 18,
        frequency: 16,
        sentiment: 16,
        followUp: 14,
        stance: 12,
        warnings: 6,
        priority: 0,
      },
    },
    {
      stakeholderId: luca.id,
      scoreNumeric: 45,
      ragStatus: "amber",
      factorsJson: {
        recency: 10,
        frequency: 10,
        sentiment: 6,
        followUp: 3,
        stance: 8,
        warnings: 6,
        priority: 2,
      },
    },
    {
      stakeholderId: sophia.id,
      scoreNumeric: 80,
      ragStatus: "green",
      factorsJson: {
        recency: 16,
        frequency: 14,
        sentiment: 16,
        followUp: 14,
        stance: 12,
        warnings: 8,
        priority: 0,
      },
    },
    {
      stakeholderId: helena.id,
      scoreNumeric: 18,
      ragStatus: "red",
      factorsJson: {
        recency: 8,
        frequency: 6,
        sentiment: 2,
        followUp: 0,
        stance: 0,
        warnings: 0,
        priority: 2,
      },
    },
    {
      stakeholderId: pierre.id,
      scoreNumeric: 15,
      ragStatus: "red",
      factorsJson: {
        recency: 0,
        frequency: 0,
        sentiment: 5,
        followUp: 5,
        stance: 5,
        warnings: 0,
        priority: 0,
      },
    },
    {
      stakeholderId: kenji.id,
      scoreNumeric: 58,
      ragStatus: "amber",
      factorsJson: {
        recency: 5,
        frequency: 5,
        sentiment: 10,
        followUp: 10,
        stance: 8,
        warnings: 10,
        priority: 10,
      },
    },
    {
      stakeholderId: marcus.id,
      scoreNumeric: 88,
      ragStatus: "green",
      factorsJson: {
        recency: 18,
        frequency: 18,
        sentiment: 16,
        followUp: 14,
        stance: 12,
        warnings: 10,
        priority: 0,
      },
    },
    {
      stakeholderId: priya.id,
      scoreNumeric: 85,
      ragStatus: "green",
      factorsJson: {
        recency: 17,
        frequency: 16,
        sentiment: 16,
        followUp: 14,
        stance: 12,
        warnings: 10,
        priority: 0,
      },
    },
    {
      stakeholderId: sarah.id,
      scoreNumeric: 92,
      ragStatus: "green",
      factorsJson: {
        recency: 20,
        frequency: 18,
        sentiment: 18,
        followUp: 14,
        stance: 12,
        warnings: 10,
        priority: 0,
      },
    },
    {
      stakeholderId: olumide.id,
      scoreNumeric: 42,
      ragStatus: "red",
      factorsJson: {
        recency: 0,
        frequency: 0,
        sentiment: 8,
        followUp: 10,
        stance: 8,
        warnings: 8,
        priority: 8,
      },
    },
    {
      stakeholderId: elena.id,
      scoreNumeric: 93,
      ragStatus: "green",
      factorsJson: {
        recency: 20,
        frequency: 18,
        sentiment: 18,
        followUp: 15,
        stance: 12,
        warnings: 10,
        priority: 0,
      },
    },
  ];

  for (const snap of healthSnapshots) {
    await prisma.healthScoreSnapshot.create({ data: snap as any });
  }

  // Group health snapshots
  await prisma.healthScoreSnapshot.createMany({
    data: [
      {
        stakeholderGroupId: execGroup.id,
        scoreNumeric: 70,
        ragStatus: "amber",
        factorsJson: { average_stakeholder_score: 70, count: 3 },
      },
      {
        stakeholderGroupId: itGroup.id,
        scoreNumeric: 66,
        ragStatus: "amber",
        factorsJson: { average_stakeholder_score: 66, count: 3 },
      },
      {
        stakeholderGroupId: bizGroup.id,
        scoreNumeric: 59,
        ragStatus: "amber",
        factorsJson: { average_stakeholder_score: 59, count: 3 },
      },
      {
        stakeholderGroupId: cxGroup.id,
        scoreNumeric: 69,
        ragStatus: "amber",
        factorsJson: { average_stakeholder_score: 69, count: 3 },
      },
      {
        stakeholderGroupId: finGroup.id,
        scoreNumeric: 30,
        ragStatus: "red",
        factorsJson: { average_stakeholder_score: 30, count: 3 },
      },
    ],
  });

  // Initiative health snapshots
  await prisma.healthScoreSnapshot.createMany({
    data: [
      {
        initiativeId: erp.id,
        scoreNumeric: 62,
        ragStatus: "amber",
        factorsJson: { group_avg: 62, open_warnings: 4, at_risk_milestones: 1 },
      },
      {
        initiativeId: cx.id,
        scoreNumeric: 71,
        ragStatus: "amber",
        factorsJson: { group_avg: 71, open_warnings: 1, at_risk_milestones: 0 },
      },
      {
        initiativeId: ops.id,
        scoreNumeric: 30,
        ragStatus: "red",
        factorsJson: { group_avg: 30, open_warnings: 3, at_risk_milestones: 2 },
      },
    ],
  });

  // ─── Relationship Coverage ─────────────────────────────────────────────────
  await prisma.relationshipCoverage.createMany({
    data: [
      {
        stakeholderGroupId: execGroup.id,
        coverageScore: 72,
        singleThreadRisk: false,
        sponsorCoverage: true,
        breadthNotes:
          "Diana and Vivienne well covered. Robert drifting. Two relationship owners across group.",
      },
      {
        stakeholderGroupId: itGroup.id,
        coverageScore: 68,
        singleThreadRisk: false,
        sponsorCoverage: false,
        breadthNotes:
          "Tom and Chloe well covered. Farouk at risk with unresolved blocker.",
      },
      {
        stakeholderGroupId: bizGroup.id,
        coverageScore: 59,
        singleThreadRisk: true,
        sponsorCoverage: false,
        breadthNotes:
          "Single-thread risk on Sarah Chen. Nneka disengaged. David concern emerging.",
      },
      {
        stakeholderGroupId: cxGroup.id,
        coverageScore: 70,
        singleThreadRisk: true,
        sponsorCoverage: true,
        breadthNotes:
          "Marcus Webb is single point of contact for all three CX group members. Amara strong, Luca at risk.",
      },
      {
        stakeholderGroupId: finGroup.id,
        coverageScore: 28,
        singleThreadRisk: true,
        sponsorCoverage: false,
        breadthNotes:
          "Critical single-thread on Priya. Helena resistant, Pierre never engaged. No sponsor coverage in group.",
      },
    ],
  });

  console.log("✅ Seed complete.");
  console.log(`   Initiatives: 3`);
  console.log(`   Groups: 5`);
  console.log(`   Stakeholders: 20`);
  console.log(`   Interactions: ${interactions.length}`);
  console.log(`   Milestones: 7`);
  console.log(`   Warnings: 9`);
  console.log(`   Recommendations: 8`);
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
