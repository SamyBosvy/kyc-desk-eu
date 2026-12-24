<!-- LOVABLE:BEGIN -->
> [!IMPORTANT]
> This project is connected to [Lovable](https://lovable.dev). Avoid rewriting
> published git history — force pushing, or rebasing/amending/squashing commits
> that are already pushed — as it rewrites history on Lovable's side and the
> user will likely lose their project history.
>
> Commits you push to the connected branch sync back to Lovable and show up in
> the editor, so keep the branch in a working state.

## What Lovable manages

Rules outside this block are the project's own. Change the pieces below in
Lovable, not by hand. With the [Lovable MCP](https://mcp.lovable.dev)
connected, `send_message` asks Lovable to do it; otherwise ask the user to
use the editor.

- **Database.** Do not add or edit `supabase/migrations/` or `drizzle/`.
  Ask Lovable to change the schema.
- **Generated files.** Do not edit a file whose header says it is automatically
  generated.
- **AI gateway.** Keep model calls on Lovable's gateway, and keep
  `LOVABLE_API_KEY` out of browser code.
- **Connectors.** Lovable provides native connectors. `list_connectors` shows
  which are enabled; `add_connector` only returns the dashboard link. When a
  connector is enabled, calls go through the connector gateway and need
  `LOVABLE_API_KEY`. When Lovable does not provide one, users can bring their
  own key and store it in Secrets.
- **Secrets.** Lovable manages them. Do not put secret values in the repo.
<!-- LOVABLE:END -->

## KYC Desk architecture
- Keep French and English interface copy in src/locales; use the shared i18n context for labels and preferences.
- Public routes read only the demo workspace via publishable-key server functions; /desk routes sit under the authenticated layout and read with the caller's RLS client.
- Keep roles in user_roles, and verify every protected action server-side; owner bootstrap compares only OWNER_EMAIL inside the registration handler.
- Use database triggers for final-state locks, four-eyes decisions and append-only audit; UI disablement is not authorization.
- Store all persistent business data in Lovable Cloud; demo preferences are session-only, private preferences live in profiles.
- AI drafts are sourced suggestions only, using the server-only Gateway SDK; no AI action may mutate decisions or risk.
- Install support uses generated VitePWA worker with one preview-guarded registration module; never cache authenticated pages or API responses.

- Keep invite delivery optional: persist the invitation before sending through Resend, and return a manual setup link on missing sender credentials or delivery failure.
- Keep entity TIN checks structural and jurisdiction-scoped; never label a format pass as tax authority verification.
- Use dedicated desk modules for evidence, ownership, tax, lifecycle and exports; keep server writes in actions.functions.ts and tests outside routes.
- Format every date with the desk time zone (Europe/Dublin, src/lib/clock.ts) so server and client render the same text; the public demo uses the frozen DEMO_NOW, private desks use the real clock.
- Alert explanations are computed from the alert's linked transactions and stored facts (src/lib/alert-explain.ts); never hard-code example figures.
- Timelines hide automatic row-change audit events with no actor (src/lib/audit-labels.ts); the audit table itself stays append-only and complete.
- Keep the VitePWA outDir at "dist/client": that is where Lovable's build writes client assets (a local build writes .output/public, so the PWA step fails locally only).
- Sidebar counts come from the desk data, never hard-coded numbers; decided cases show no SLA and no decision, AI or save buttons.
- French copy is French as used in France for LCB-FT: commerçant (not marchand), vigilance renforcée, bénéficiaire effectif, PPE nationale, indices d’américanité, NIF, impayé, responsable LCB-FT; no anglicisms (escalader, diligence renforcée). App = l’outil/l’espace (never bureau); validateur, FATCA / CRS, presse négative, note (not mémo), test à blanc.
- Case tabs explain their verdicts from src/lib/case-insights.ts: UBO paths with the multiplication, complex-structure reasons, EDD triggers with reasons, US indicia with values, TIN format check (format only), weighted risk score and forced-High rules. Settings (threshold, weights, lists) come from workspace_settings.
- The Awaiting approval page (src/components/desk/approvals.tsx) lists only pending decisions and submitted report drafts with preparer, waiting time and required approver; alert charts use a real time axis (src/components/desk/alert-chart.tsx).
- Document name checks compare a person's documents with that person's full_name; only company documents are compared with the merchant legal name.
- Document warnings show the specific reason (days to/since expiry, issue date over 3 months, both names on mismatch) via src/lib/document-reasons.ts; no generic warning line.
- Case controls, the progress bar (case page + queue) and tab ticks all come from src/lib/case-controls.ts; facts.completion is no longer used. Decided cases count as complete.
- Top-right avatar shows the signed-in user's display name (links to settings); only the public demo shows Demo Visitor.
- Settings for the demo and non-owners show the live workspace_settings and monitoring_rules read-only (config-summary.tsx); rule text comes from rule parameters, never fixed copy.
- Queue 'Needs attention' is computed from live data (src/lib/attention.ts): overdue cases, confirmed PEPs, overdue alerts, open hits, EDD outstanding, tax mismatches; never hard-coded IDs.
- Case and alert tables sort by any column via ?sort=&dir= (src/lib/sorting.ts); status and risk sort by severity order, not alphabetically.
- Request documents opens RequestDocsDialog (checklist built by src/lib/document-request.ts, reply-by date, neutral editable message); stored in merchants.facts requested_items/requested_due. The demo can open it; sending is blocked.
- Document cards: 'Fictional document · metadata only' shows in the demo only; the private desk shows '{PDF|Image} attached' or 'No file attached yet' from documents.file_path.
- Bell = deskNotifications (src/lib/notifications.ts): approvals waiting, cases due today/tomorrow, overdue cases/alerts, confirmed PEPs. Alert volume panel = volumeProfile over all the merchant's card payments per calendar month vs the declared MONTHLY volume (facts.actual_volume is not used).
- /about is the public landing page (outside the desk layout). Guided tour = src/components/desk/tour.tsx (sessionStorage step, demo only; step targets are fixed demo IDs).
- Training mode: reference answer from src/lib/training.ts (derived from case data, nothing saved). Legal basis per control: src/lib/legal-basis.ts (EN + FR, PEP = CMF L. 561-10 1° since the 5th AMLD transposition). Ctrl/Cmd+K = command-palette.tsx over desk data.
- While a case is awaiting approval (status 'approval'), the header shows 'Awaiting second approval' (link to Approvals) instead of 'Propose a decision'.
- Case tab 'people' (people-tab.tsx): per person roles, PEP, identity, ownership share/paths from ownershipAnalysis, own documents (checked against their own name), missing ID/address, screening hits by person_id.
- Required documents (src/lib/required-documents.ts) by legal form, roles and risk feed the Documents control, progress, the request dialog and the checklist panel on the Documents tab.
- Document cards show whose document it is, a document-specific status label (docStatus_*), Verify/Reject only on pending documents of open cases, company documents first.
- Workspace transactions load once via txQuery (getDemoTransactions/getPrivateTransactions); used by the case transaction explorer, /network (shared cards, shared people) and the settings what-if tester (re-runs detectMonitoring, never saves).
- Dashboard: weekly trends + SLA compliance (src/lib/trends.ts), periodic review planner from risk_assessments.next_review, bars link to the filtered lists.
- Memo saves insert a new memos row (sections._saved_at, ai_used = AI suggestion accepted); latestMemo/memoVersions in src/lib/memo-history.ts. Never update memos in place.
- Approval conditions are stored in merchants.facts.conditions by submitDecision; ConditionsPanel computes cap breaches from transactions. "Check my memo" is rule-based (src/lib/memo-check.ts), not AI.
- Screening: company name hits have person_id null; MatchExplain shows which identifiers agree. Report drafts show the Tracfin-style fixed blocks (report-structure.tsx); typology is stored in sections.typology.
- Polish: theme follows prefers-color-scheme unless the user picks one (localStorage kyc-theme); defaultPendingComponent = PageSkeleton; keyboard shortcuts in layout (g+q/c/m/a/d/n, j/k, ?); stable merchant tile colour = tileTone(id); print and phone styles in styles.css. The "Edit with Lovable" badge is hidden from Lovable's project settings, never with CSS.
- 'ZZ' is the training data's fictional high-risk jurisdiction; show it with countryCode() (src/lib/country.ts), never as a bare code.
- The database API returns at most 1000 rows per request: page with .range() for anything that can exceed it (see readTransactions).
- Queue search params are stripped from URLs when they equal their defaults (queueStrip / indexStrip in lib/search.ts).
- A finished alert (closed or report) always sorts below open alerts when sorting by deadline.
- Notice already draws its own icon: never put another icon inside <Notice>.
- Each page has its own stat cards (lib/stat-cards.ts): queue = cases, monitoring = alerts, dashboard = live relationships + SLA.
- Empty accepts a text prop: every empty state says what is empty and what to do next (em_* keys).
- Loading placeholders are shaped per page (skeletonKind). Phone bottom bar uses short_* labels; analyst names use shortName().
- Live relationships carry facts.relationship_established_at; rules that look at merchant age use relationshipStart(). The dashboard's due-diligence panel (dueItems) lists reviews, condition dates and IDs expiring within 120 days.
- EDD needs every questionnaire answer (lib/edd-questions.ts, stored in facts.edd_answers) with evidence before it can be completed.
- Decided cases are read-only in the database, so a periodic review is a new case (startPeriodicReview) that carries profile, people and ownership, links back via facts.previous_case_id, and collects documents again.
- Approvers see ApproverView (proposal vs control state); a decision waiting more than 2 business days is flagged (lib/approval-sla.ts).
- Each screening run is appended to facts.screening_runs (last 20); the Screening tab shows the log per subject.
- Approval conditions are checked live (attention item 'conditions'): cap breach from transactions, overdue follow-up or expired conditions.
- Official high-risk country lists live in lib/risk-lists.ts with their dates and sources: update after each FATF plenary and EU amendment. EDD countries = FATF call for action + EU list (grey list is a risk factor only).
- Case-level screens load only their merchant's transactions (txForQuery); transaction pages are fetched in parallel after a count.
- Two guided tours share tour.tsx: 'tour' (product tour) and 'story' (investigation from the network view to the report awaiting validation); state is stored as name:step.
- A live relationship with an open review case (facts.previous_case_id) shows 'Review in progress' in the planner and on its case, instead of its cycle date.
- A load error whose message contains NOT_FOUND shows "This case/alert does not exist" (errors.tsx), not the generic error.
- Report sections render through orderedSections(); the demo's translated copy is only for ALT-2026-006, every other draft shows its own text.
- The documents control separates missing required documents from documents to review (ControlState.missing, controlCountLabel). The tax control also needs the FATCA/CRS self-certification on file.
- Network links group people by company (registration number), so an onboarding and its periodic review are one company.
- The PDF dossier uses the same labels as the screen: visible audit events only, readable action names, dates via dateLabel, one language per note.
- Escape closes the dialog on top by clicking its Close button (lib/dialogs.ts); every dialog must keep a button with aria-label t('close').
- The interface language is remembered in localStorage ('kyc-lang'), read after mount.
- Decided cases sort below open ones by deadline, like finished alerts. The bell includes condition breaches and names reports waiting for validation.
- Stored demo text is shown through localText() (lib/demo-fr.ts): French version when the interface is French, one half of "English / Français" notes. Add new demo strings there.
- French strings put a narrow no-break space ( ) before : ; ? ! (a test checks it).
- Detail loaders wrap the query in orNotFound(): a missing case or alert is a 404 with its own message.
- Quality & MI (/quality, /desk/quality; src/lib/quality.ts): QA sample = seeded random share + every report-filed, overridden or deadline-closed file; QA reviews are append-only audit_events (action 'qa.review', after_data) by a reviewer/owner who did not work the file; the demo uses lib/demo-qa.ts.
- Rule changes are maker-checker: proposals live in monitoring_rules.parameters._changes, shadow settings in parameters._shadow; keys starting with '_' are bookkeeping, never rule settings (liveParams). Backtests re-run detectMonitoring and compare with escalated/reported alerts.
- New feature strings go in src/locales/extra.ts (extraEn/extraFr, same keys); t() falls back to them.
- AI drafts (ai.functions.ts + lib/ai-evidence.ts): the model receives a numbered evidence index (E1…) and must return JSON sentences citing ids; the audit row (actor 'AI assistant') stores steps, assumptions and evidence used; accept/edit/reject is a separate audit row (ai.suggestion_*). ActorTag marks AI and AI+human entries in every timeline; the demo shows a saved example run on ALT-2026-006 (lib/demo-ai.ts).
- Report drafts show StrQualityPanel (lib/str-quality.ts): Tracfin 2025 quality markers (facts length vs 2,365 median, attachments, people/instruments named, offence) and the ERMES field checklist. Rule-based, never filed.
- Register check (lib/bo-register.ts, bo-register.tsx, AMLR Art. 24): qualifying UBOs vs merchants.facts.register_extract; a mismatch is tracked in facts.bo_discrepancy (customer_asked → corrected | reported, 14-day clock) via saveBoDiscrepancy.
- CDD record panel (lib/cdd-record.ts) on the case summary checks AMLR/RTS fields (legal vs trade name, register extract ≤3 months, names as on ID, nationality+DOB, no-BO path with senior managers); the dashboard's AMLR remediation panel lists live relationships with gaps and their 1-year/5-year clock.
- Alert list (alert-table.tsx): default sort = explained priority (lib/alert-priority.ts: rule score × 0.7 ± named factors, shown on hover and as two reasons); ?group=1 groups by merchant; open alerts can be closed in bulk with one reason (bulkCloseAlerts → alert_action) or muted per merchant+rule for 30/60/90 days (monitoring_rules.parameters._mutes, since decided merchants are read-only); an ended mute shows 're-review'.
- Network: sharedAttributes (lib/tx-tools.ts) links companies by facts.contact phone/iban/ip/device/address (synthetic demo values) and flags links to declined customers; shared cards are filtered by a linked-payment window (7/30/90 days, default 30, linkedWithin).
- Perpetual KYC: registry/media events (lib/registry-events.ts; audit rows registry.event + registry.event_assessed, demo feed DEMO_EVENTS) appear on the dashboard; 'material' opens a periodic review scoped to EVENT_SCOPE (facts.review_scope/review_trigger, shown on the case summary); owners can add synthetic events.
- Risk tab shows the model mapped to the EBA risk-factor groups (lib/eba-factors.ts: customer / countries / products-services-transactions / delivery channel as an unweighted indicator) with review frequency per risk class; cite EBA/GL/2021/02 Guideline 2 without paragraph numbers.
- Marketplace scenario: facts.marketplace on NW-2026-009 (lib/marketplace.ts, marketplace-panel.tsx): sub-merchant CDD status, our sample results, flags (missing UBO, pending CDD, high-risk country, 4× median volume, off-line MCC) and the next risk-based sample (DNB sub-merchant good practices).
- Rules lab ends with ModelCards (model-cards.tsx): purpose, settings (ruleText), owner, last approved change, results and known limits per rule and for the risk model.
- Case profile facts show their source (lib/lineage.ts: register extract / document / customer-declared, with date and verified tick).
- Quality page has a Query library tab (lib/saved-queries.ts): saved SQL shown with results computed from the loaded rows, CSV export.
- Dashboard shows the regulatory calendar (reg-calendar.tsx: AMLA CDD RTS final draft, AI Act Art. 50, AMLR 10 Jul 2027, AI Act high-risk 2 Dec 2027) with what changes in the desk; About offers three role paths (tour.tsx ROLE_STEPS rqa/rtm/rmlro).
- Case page: PinnedSide (case-side.tsx) pins the case timeline, ownership tree or transactions in a right panel beside any tab; the Journal tab opens with CaseTimeline (lib/case-timeline.ts), one filterable feed of actions, AI, documents, screening runs, alerts, decisions and memo versions.
- Keyboard triage in layout: X toggles the focused alert row, E/C/A click the [data-kb=escalate|closeAlert|assign] button (focus [data-kb=reason] when it is disabled), g+u opens Quality. Table density (lib/density.ts, settings) toggles html.density-compact, stored in localStorage kyc-density.
- Rule decisions keep every '_' bookkeeping key (mutes, shadow) except _changes; thresholds change only through the Rules lab (updateMonitoringRule rejects numeric changes, USE_RULES_LAB). Mutes are set and lifted by a reviewer or owner, lower priority by 20 and stop new synthetic alerts for that merchant+rule.
- Bulk close only sends visible open alerts and skips (never fails on) alerts without an adverse-media search or not open; a QA fail with "send back" opens a linked rework alert (facts.rework_of) or a scoped review case for the original analyst (openReviewCase), since closed alerts and decided cases are locked.
- The CDD record judges a decided case at its decision date (asOf), not today.
- Marketplace sub-merchant flags (high-risk country, missing UBO, outsized volume) feed forcedHighReasons and eddTriggers (forcedSubMerchant, trigMarketplace).
- Transaction types use txType() (txt_* keys) because they share names with rule codes; browser tab titles are translated client-side by tabTitle() in the i18n provider.
- QA timing: a due date is a calendar day, so only closing after the due day is 'late'; the demo rule change log lives in lib/demo-rule-changes.ts and feeds both the Rules lab and the rule cards.
- Every user-client update that the database can refuse ends with .select() and throws NOT_ALLOWED when no row changed, so a refused save never reports success.
- Sign-up assigns the invited role and creates the profile in registerInvitedAccount (service client, upsert that never overwrites); no trigger on auth.users is relied on.
- The private desk sidebar links the audit log (/desk/audit, key 'journal'); the demo has no audit page.
- Sign-up is also refused in the database: the refuse_uninvited_signup trigger (migration 0001, BEFORE INSERT on auth.users) raises INVITE_REQUIRED for any email not on allowed_emails. It only refuses; roles and profiles are still written by registerInvitedAccount. Why: the public key is in every browser, so a direct Auth API sign-up must be blocked by the database, not the page.
- Search: only /about is indexed (index, follow + canonical, listed in public/sitemap.xml). Every other page inherits noindex from __root (the deepest route's robots tag wins). robots.txt allows crawling so crawlers can read those noindex tags.
- Deadlines are calendar days: use isPastDue / overdueCases / overdueAlerts / casesDueSoon (src/lib/deadlines.ts) everywhere, never compare timestamps.
- Queries that are not prefetched by a loader go through useClientQuery (src/lib/use-client-query.ts) so the first client render matches the server; every list read in desk.functions.ts ends with a fixed order (ties broken by id) for the same reason.
- Show computed figures with figure() (src/lib/i18n.tsx): French uses a decimal comma and a space before %.
