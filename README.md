# Stakeholder Observatory

A Power Apps canvas app for project and program teams to manage stakeholders, track engagement, and visualize influence and sentiment across a portfolio.

---

## Table of Contents

1. [Overview](#overview)
2. [Data Model (Dataverse)](#data-model-dataverse)
3. [App Screens](#app-screens)
4. [Step-by-Step Build Guide](#step-by-step-build-guide)
5. [Power Automate Flows](#power-automate-flows)
6. [Security & Access](#security--access)

---

## Overview

**Platform:** Microsoft Power Apps (Canvas App)  
**Data:** Microsoft Dataverse  
**Users:** Internal project/program team members  

### Core Features

| Feature | Description |
|---|---|
| Stakeholder Directory | Full list of stakeholders with search and filter |
| Stakeholder Profile | Name, org, role, contact details, influence, interest, sentiment |
| Influence/Interest Matrix | Visual 2x2 map plotting all stakeholders |
| Interaction Log | Meeting notes and touchpoints per stakeholder |
| Sentiment Tracker | Engagement score over time per stakeholder |
| Dashboard | Summary stats — total stakeholders, at-risk, overdue follow-ups |

---

## Data Model (Dataverse)

### Table 1: `so_Stakeholder`

| Column | Type | Notes |
|---|---|---|
| `so_name` | Text | Full name |
| `so_organization` | Text | Company / department |
| `so_role` | Text | Job title or project role |
| `so_email` | Email | Primary contact |
| `so_phone` | Phone | Optional |
| `so_influence_level` | Choice | Low / Medium / High |
| `so_interest_level` | Choice | Low / Medium / High |
| `so_influence_score` | Whole Number | 1–10, used for matrix positioning |
| `so_interest_score` | Whole Number | 1–10, used for matrix positioning |
| `so_sentiment` | Choice | Unaware / Resistant / Neutral / Supportive / Champion |
| `so_engagement_score` | Whole Number | 1–10, calculated or manually set |
| `so_next_followup` | Date | Next scheduled touchpoint |
| `so_status` | Choice | Active / Inactive / Archived |
| `so_notes` | Multiline Text | General notes |
| `so_project` | Lookup → `so_Project` | Which project this stakeholder belongs to |

---

### Table 2: `so_Interaction`

| Column | Type | Notes |
|---|---|---|
| `so_date` | Date/Time | When the interaction occurred |
| `so_type` | Choice | Meeting / Email / Call / Workshop / Other |
| `so_summary` | Multiline Text | What was discussed |
| `so_outcome` | Choice | Positive / Neutral / Negative |
| `so_next_action` | Text | Follow-up action agreed |
| `so_next_action_date` | Date | Due date for follow-up |
| `so_stakeholder` | Lookup → `so_Stakeholder` | Related stakeholder |
| `so_created_by` | Lookup (System) | Auto-populated |

---

### Table 3: `so_Project` *(optional — for multi-project teams)*

| Column | Type | Notes |
|---|---|---|
| `so_project_name` | Text | Project name |
| `so_description` | Multiline Text | Brief description |
| `so_status` | Choice | Active / Closed |

---

## App Screens

### Screen 1: Dashboard (Home)

**Purpose:** Quick summary of the stakeholder landscape.

**Controls:**
- KPI cards: Total Stakeholders, Champions, At-Risk (Resistant), Overdue Follow-ups
- Pie chart: Sentiment breakdown
- Gallery: Stakeholders with overdue follow-ups (sorted by `so_next_followup`)
- Button: "Add Stakeholder"

**Key formula (overdue follow-ups count):**
```
CountIf(
    so_Stakeholder,
    so_next_followup < Today() && so_status = 'so_status (so_Stakeholder)'.Active
)
```

---

### Screen 2: Stakeholder Directory

**Purpose:** Browse, search, and filter all stakeholders.

**Controls:**
- Search box bound to a Gallery
- Filter dropdowns: Influence Level, Sentiment, Project
- Gallery showing: Name, Org, Sentiment chip (color-coded), Next Follow-up
- Tap row → navigate to Stakeholder Profile screen

**Key formula (gallery Items):**
```
Filter(
    so_Stakeholder,
    (SearchBox.Text = "" || StartsWith(so_name, SearchBox.Text)),
    (DropdownSentiment.Selected.Value = "All" || so_sentiment = DropdownSentiment.Selected.Value),
    (DropdownInfluence.Selected.Value = "All" || so_influence_level = DropdownInfluence.Selected.Value)
)
```

**Sentiment color coding (gallery item fill):**
```
Switch(
    ThisItem.so_sentiment,
    "Champion",  Color.Green,
    "Supportive", RGBA(144, 238, 144, 1),
    "Neutral",   Color.LightGray,
    "Resistant",  RGBA(255, 165, 0, 1),
    "Unaware",   Color.White
)
```

---

### Screen 3: Stakeholder Profile

**Purpose:** View and edit a single stakeholder's full record.

**Layout:** Two-column form

**Left column:**
- EditForm bound to `so_Stakeholder` for: Name, Org, Role, Email, Phone, Project, Status, Notes
- Save / Cancel buttons using `SubmitForm()` and `ResetForm()`

**Right column:**
- Influence score slider (1–10)
- Interest score slider (1–10)
- Sentiment dropdown
- Engagement score display (average of recent interaction outcomes)
- Next Follow-up date picker
- "Add Interaction" button → navigates to New Interaction screen

**Below the form:**
- Gallery of linked `so_Interaction` records, sorted by date descending
- Each row shows: Date, Type, Summary (truncated), Outcome chip

---

### Screen 4: Influence / Interest Matrix

**Purpose:** Visual 2x2 map of all stakeholders by influence and interest scores.

**Implementation approach:**

Power Apps does not have a native scatter plot, so use a **Canvas with overlaid labels** approach:

1. Add a `Rectangle` or `Image` control as the 2x2 background (four quadrants: Monitor / Keep Informed / Keep Satisfied / Manage Closely)
2. Use a **Gallery with WrapCount layout** or individual labels positioned using formulas based on `so_influence_score` and `so_interest_score`
3. For each stakeholder dot, use an `HTML Text` control or small `Circle` shape positioned dynamically:

```
// X position (Interest axis, left=low, right=high)
MatrixContainer.X + (ThisItem.so_interest_score / 10) * MatrixContainer.Width - 10

// Y position (Influence axis, bottom=low, top=high)
MatrixContainer.Y + MatrixContainer.Height - (ThisItem.so_influence_score / 10) * MatrixContainer.Height - 10
```

4. Color each dot by sentiment using the same Switch formula as the Directory screen
5. Tap a dot → navigate to that stakeholder's Profile screen

**Quadrant labels:**
| Quadrant | Strategy |
|---|---|
| High Influence, Low Interest | Keep Satisfied |
| High Influence, High Interest | Manage Closely |
| Low Influence, Low Interest | Monitor |
| Low Influence, High Interest | Keep Informed |

---

### Screen 5: New / Edit Interaction

**Purpose:** Log a new interaction or edit an existing one.

**Controls:**
- EditForm bound to `so_Interaction`
- Fields: Date, Type, Summary, Outcome, Next Action, Next Action Date
- Stakeholder is pre-filled from navigation context (pass via `Navigate()` with a parameter)
- On Save: `SubmitForm()` then update `so_next_followup` on the parent stakeholder:

```
Patch(
    so_Stakeholder,
    LookupStakeholder,
    {so_next_followup: NextActionDatePicker.SelectedDate}
);
Navigate(StakeholderProfileScreen, ScreenTransition.Back)
```

---

### Screen 6: New / Edit Stakeholder

**Purpose:** Add a new stakeholder or edit an existing one (can reuse Screen 3 in edit mode).

**Controls:**
- EditForm in `New` mode
- All fields from `so_Stakeholder`
- On Save → navigate to Stakeholder Profile for the new record

---

## Step-by-Step Build Guide

### Step 1: Set up Dataverse

1. Go to [make.powerapps.com](https://make.powerapps.com)
2. Select your environment → **Dataverse** → **Tables**
3. Create tables `so_Project`, `so_Stakeholder`, `so_Interaction` using the columns above
4. Set relationships: `so_Stakeholder` has a Many-to-One lookup to `so_Project`; `so_Interaction` has a Many-to-One lookup to `so_Stakeholder`
5. Add Choice columns for: `so_influence_level`, `so_interest_level`, `so_sentiment`, `so_status`, `so_type`, `so_outcome`

### Step 2: Create the Canvas App

1. **New app** → **Canvas** → **Tablet layout** (recommended for matrix screen)
2. **Data** panel → Add `so_Stakeholder`, `so_Interaction`, `so_Project` as data sources
3. Create each screen listed above, naming them clearly (e.g., `ScreenDashboard`, `ScreenDirectory`, etc.)
4. Add a bottom navigation bar or side nav with icons for each main screen

### Step 3: Build the Navigation Bar

Add a horizontal container at the bottom with icon buttons:

```
// Each nav button OnSelect
Navigate(ScreenDashboard, ScreenTransition.Fade)
```

Use `Fill` on the container and highlight the active screen's button.

### Step 4: Build Each Screen

Follow the screen specs above in order: Dashboard → Directory → Profile → Matrix → Interaction form.

### Step 5: Test & Publish

1. Use **Preview** (F5) to test all navigation and form submissions
2. Check that the matrix positions update when scores change
3. **File → Save** then **Publish**
4. Share the app with your team via **Share** → add users or AAD group

---

## Power Automate Flows

### Flow 1: Follow-up Reminder

**Trigger:** Scheduled (daily at 8am)  
**Action:** Query `so_Stakeholder` where `so_next_followup = Today()`  
**Action:** Send an email or Teams message to the record owner with stakeholder name and action due

### Flow 2: New Stakeholder Notification

**Trigger:** When a row is added to `so_Stakeholder`  
**Action:** Post a Teams message to the project channel — "New stakeholder added: [Name]"

### Flow 3: Sentiment Change Alert

**Trigger:** When a row is modified in `so_Stakeholder`, `so_sentiment` column  
**Condition:** New value = "Resistant"  
**Action:** Send email alert to project manager

---

## Security & Access

### Recommended Dataverse Security Roles

| Role | Access |
|---|---|
| Team Member | Read all, Create/Edit own records |
| Project Lead | Read/Write all records in their project |
| Admin | Full access |

### Row-Level Security (optional)

Use Dataverse **Column Security Profiles** to restrict sensitive fields (e.g., phone/email) to specific roles if needed.

---

## Suggested Enhancements (Phase 2)

- **Power BI embed** — embed a stakeholder engagement report directly in the app
- **AI sentiment analysis** — use AI Builder to auto-score sentiment from interaction notes
- **Export to PDF** — use Power Automate + Word template to generate a stakeholder report
- **Mobile layout** — add a phone-sized version of the Directory and Profile screens
