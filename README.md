# KYC Desk

A merchant onboarding (KYB) and transaction-monitoring review desk for payments compliance teams. English by default, with a full French switch.

**Training and portfolio simulator: synthetic data only.** It does not connect to real sanctions, PEP, news or company registries, does not receive real transactions, and never files anything with Tracfin or any other financial intelligence unit.

## What it does

**Onboarding review (KYB)**
- Case queue sorted by SLA, with overdue and due-soon badges
- Document checklist with automatic checks (expired ID, proof of address or company register extract older than 3 months, name mismatch)
- UBO tree: indirect ownership calculated through each layer, 25% threshold (configurable), senior managing official fallback, complex-structure flag
- Sanctions, PEP and adverse-media screening against fictional watchlists, with fuzzy matching and a side-by-side comparison; every hit needs a documented disposition
- Automatic EDD triggers (PEP, high-risk third country, complex structure, high-risk MCC, unusual volume, unevidenced source of funds)
- FATCA/CRS self-certification check with US-indicia flags
- Weighted risk rating with forced-High rules and a documented override
- Structured decision memo, with an optional AI draft that is always labelled "Suggestion IA, à vérifier"

**Transaction monitoring**
- Six monitoring rules: structuring, rapid in-and-out, mule pattern, high-risk corridor, volume spike, refund/chargeback abuse. Thresholds change only through the Rules lab: backtest, optional shadow run, then one person proposes and a second approves
- Alert page with the rule explained in plain words, a transaction timeline, and the onboarding profile compared with actual activity
- Adverse-media search log
- Close, escalate, or prepare a training suspicious-transaction report draft, with a tipping-off warning on every screen

**Controls**
- 4-eyes approval enforced in the database: the approver must be a different person from the preparer. EDD, sanctions cases and report drafts need the Owner/MLRO.
- Append-only audit log: no role can edit or delete an entry, the Owner included
- Role-based access (Owner, Analyst, Reviewer, Viewer) enforced with row-level security
- AI only drafts text; it never dispositions, rates, approves or escalates anything

**Investigation tools**
- Network view: cards that pay at several merchants and people who appear on several cases, on a map and in lists
- Transaction explorer per merchant with filters, monthly totals and CSV export
- What-if: replay the demo transactions against edited rule settings before saving them
- Required-documents checklist built from legal form, roles and risk, plus a document request with due date
- Approval with conditions (volume cap, restrictions, expiry, follow-up date) tracked on the case
- Memo version history with changed sections, and a rule-based memo check before submission
- Report draft structured like a Tracfin declaration (reporter, persons concerned, operations, typology)
- Legal basis shown for each control (French Monetary and Financial Code, EU AML directives)

**Desk experience**
- Dashboard with weekly trends, SLA compliance, a periodic-review planner and clickable breakdowns
- Training mode: work a case blind, then compare with the reference answer and get a score
- Ctrl+K search, keyboard shortcuts, notification bell, guided tour and a landing page
- PDF case file with cover page and watermark; dark mode; phone and print layouts

## Demo

A public read-only demo runs on a fictional payments firm, Northwind Payments. It has 22 merchant case files, about 6 months of synthetic transactions for 8 approved merchants, 13 monitoring alerts and fictional news items.

## Stack

Built with [Lovable](https://lovable.dev): TanStack Start, TypeScript, Tailwind CSS, shadcn/ui, Lovable Cloud (Postgres with row-level security, auth, storage) and Lovable AI. Installable as a PWA.

**Data residency:** the database, auth and file storage run in the EU (Ireland region).

## Screenshots

Live demo: https://kycdesk.samybosvy.com (read-only, fictional data; no sign-in needed). Project page: https://kycdesk.samybosvy.com/about

5-minute video walkthrough: https://www.loom.com/share/91de0b3e4ca94cb88d75284183594a30

Built by Samy Bosvy ([LinkedIn](https://www.linkedin.com/in/samy-bosvy)).

| | |
|---|---|
| ![My queue](public/screenshots/01-queue.webp) | ![Monitoring queue](public/screenshots/02-monitoring.webp) |
| My queue: cases and alerts in priority order | Monitoring: alerts ranked by an explained priority score |
| ![Alert with AI work log](public/screenshots/03-alert-ai.webp) | ![Report quality check](public/screenshots/04-report-quality.webp) |
| Alert with the AI work log: every claim cites numbered evidence | Suspicious activity report draft with a quality check |
| ![Network map](public/screenshots/05-network.webp) | ![QA review](public/screenshots/06-quality-qa.webp) |
| Network map: shared cards, owners and contact details | Quality assurance: sample, pass rate, calibration |
| ![Rules lab](public/screenshots/07-rules-lab.webp) | ![Case file in French](public/screenshots/08-case-fr.webp) |
| Rules lab: backtest, shadow rule, maker-checker change | A case file in French |

## Status

December 2026: feature-complete and published as a public read-only demo at https://kycdesk.samybosvy.com. 156 automated tests.

---

Built by Samy Bosvy.

© 2026 Samy Bosvy. All rights reserved. See [LICENSE](LICENSE).
