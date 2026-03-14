# Stakeholder Pulse

A production-ready stakeholder intelligence platform for consultants, programme leaders, change managers, and business leaders.

## What it does

Stakeholder Pulse helps you answer:
- Which stakeholders are healthy, at risk, or critical?
- Where am I under-engaged or single-threaded?
- Which high-influence people are drifting away?
- What actions should I take this week?
- What should I know before my next meeting?

## Tech Stack

- **Next.js 15** (App Router, TypeScript)
- **Tailwind CSS** + custom design system
- **TanStack Query** for data fetching
- **React Hook Form + Zod** for form validation
- **Prisma ORM** + PostgreSQL
- **Recharts** for visualisations

## Quick Start

### Prerequisites

- Node.js 18+
- PostgreSQL running locally

### Setup

```bash
# 1. Clone and install dependencies
npm install

# 2. Configure environment
cp .env.example .env
# Edit .env with your database credentials

# 3. Create database and push schema
createdb stakeholder_pulse
npx prisma db push

# 4. Seed with demo data
npm run db:seed

# 5. Start development server
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) — it redirects to the Dashboard.

### Environment Variables

| Variable | Description |
|---|---|
| `DATABASE_URL` | PostgreSQL connection string |
| `NEXTAUTH_URL` | App URL (default: `http://localhost:3000`) |
| `NEXTAUTH_SECRET` | Secret for NextAuth sessions |
| `DEMO_MODE` | Set `true` to bypass auth in local demo |

## Demo Data

The seed script creates a realistic programme scenario:
- **3 initiatives**: ERP Modernisation, CX Transformation, Operational Excellence
- **5 stakeholder groups** with coverage analysis
- **20 stakeholders** across influence/interest levels with mixed stances
- **25+ interactions** spanning several months with varied sentiment
- **9 warnings** including critical blockers and engagement gaps
- **8 recommendations** prioritised by urgency
- **7 milestones** including 2 at-risk items
- Health scores from 15 (critical risk) to 93 (excellent)

## Application Structure

```
/app
  /(dashboard)           # Main app layout with sidebar
    /dashboard           # Overview + KPIs
    /stakeholders        # List + detail pages
    /groups              # Stakeholder groups
    /initiatives         # Initiative risk view
    /warnings            # Warning management
    /recommendations     # Action management
    /reports             # Analytics + influence matrix
  /api                   # REST API routes

/components
  /dashboard             # Dashboard widgets
  /stakeholders          # Stakeholder list + detail + add modal
  /groups                # Group cards
  /initiatives           # Initiative cards
  /warnings              # Warning management
  /recommendations       # Recommendation cards
  /interactions          # Interaction log modal
  /reports               # Reports + influence matrix
  /shared                # Reusable: badges, loading, empty states

/services
  health-engine.ts       # Transparent 0-100 scoring + RAG
  warning-engine.ts      # Rule-based warning detection
  recommendation-engine.ts  # Action generation + meeting briefs

/hooks                   # TanStack Query hooks
/types                   # Shared TypeScript types
/lib                     # Prisma client + utils
/prisma                  # Schema + seed
```

## Intelligence Features

### Health Scoring (0-100)

Each stakeholder is scored across 8 dimensions:
- **Recency** (20pts) — Days since last interaction
- **Frequency** (15pts) — Interactions in last 90 days
- **Sentiment** (18pts) — Weighted recent sentiment trend
- **Follow-up** (12pts) — Commitment completion rate
- **Stance** (15pts) — Supporter to Blocker
- **Warnings** (10pts) — Open warning penalties
- **Priority** (5pts) — Strategic priority bonus
- **Coverage** (5pts) — Single-thread risk penalty

RAG: Green >= 75 | Amber 45-74 | Red < 45

### Warning Detection

Auto-generated from rules:
- No interaction with critical stakeholder > 21 days
- No interaction with high-priority stakeholder > 30 days
- Overdue follow-ups
- 2+ negative/mixed sentiment interactions recently
- Blocker stance before milestone
- Health score drop > 15 points
- Single-thread relationship risk

### Recommendation Engine

Concrete actions with rationale:
- Urgent 1:1 scheduling
- Sponsor-led re-engagement
- Coverage improvement
- Overdue deliverable completion
- Milestone alignment
- Sentiment recovery

### Meeting Brief

Before-your-next-meeting panel on each stakeholder:
- Last interaction summary
- Current health status
- Open commitments
- Likely stance
- Recommended objective
- Suggested talking points

All rule-based — no external AI required.

### Influence / Interest Matrix

Visual 2x2 quadrant view:
- **Manage Closely** — High influence, High interest
- **Keep Satisfied** — High influence, Low interest
- **Keep Informed** — Low influence, High interest
- **Monitor** — Low influence, Low interest

## Key Pages

| Page | Path |
|---|---|
| Dashboard | `/dashboard` |
| Stakeholders | `/stakeholders` |
| Stakeholder Detail | `/stakeholders/:id` |
| Groups | `/groups` |
| Initiatives | `/initiatives` |
| Warnings | `/warnings` |
| Actions | `/recommendations` |
| Reports + Matrix | `/reports` |

## Scripts

```bash
npm run dev          # Development server
npm run build        # Production build
npm run db:push      # Sync schema to DB (no migration)
npm run db:seed      # Seed demo data
npm run db:studio    # Prisma Studio GUI
npm run db:migrate   # Run migrations (production)
```
