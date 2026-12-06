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
- Six owner-editable rules: structuring, rapid in-and-out, mule pattern, high-risk corridor, volume spike, refund/chargeback abuse
- Alert page with the rule explained in plain words, a transaction timeline, and the onboarding profile compared with actual activity
- Adverse-media search log
- Close, escalate, or prepare a training suspicious-transaction report draft, with a tipping-off warning on every screen

**Controls**
- 4-eyes approval enforced in the database: the approver must be a different person from the preparer. EDD, sanctions cases and report drafts need the Owner/MLRO.
- Append-only audit log: no role can edit or delete an entry, the Owner included
- Role-based access (Owner, Analyst, Reviewer, Viewer) enforced with row-level security
- AI only drafts text; it never dispositions, rates, approves or escalates anything

## Demo

A public read-only demo runs on a fictional payments firm, Northwind Payments. It has 20 merchant case files, about 6 months of synthetic transactions for 8 approved merchants, 12 monitoring alerts and fictional news items.

## Stack

Built with [Lovable](https://lovable.dev): TanStack Start, TypeScript, Tailwind CSS, shadcn/ui, Lovable Cloud (Postgres with row-level security, auth, storage) and Lovable AI. Installable as a PWA.

**Data residency:** the database, auth and file storage run in the EU (Ireland region).

## Status

In progress (December 2026). First build complete; upgrades and polish come next, before publishing.

---

Built by Samy Bosvy.
