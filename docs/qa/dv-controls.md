# DV intake controls · 2026-12-19 UTC

> This is the pre-change baseline. See the [local implementation and verification results](dv-service-quality.md) for current behavior.

[DV-INTAKE-01 v1 and evidence](dv-intake.md) · main 2f20a88 · local 127.0.0.1 port 3000 · signed out. File names below refer to src/components unless otherwise noted. Passed means only the described check passed. Blocked means a valid write, protected role or provider was required. Not checked means no behavioral claim. Repeated controls share a row when they use the same implementation.

## Entry and boundaries

| Screen and controls | Destination or condition | Evidence and status | Source |
|---|---|---|---|
| Home, Start Your Launchpad — $195 | Opens part 1 | Hero passed. Alternate header instance not checked | src/App.tsx 467–575 |
| Launchpad, Close Launchpad questionnaire and Continue to Part 2 | Exit or validate current step | Passed for exit and rejecting blank answers. Focus remained on Continue | Step0DiagnosticModal.tsx 420, 1080 |
| Part 1, industry presets, Full Name, Business Name, Industry, revenue tier, team size, social handle, email, phone, referral list, Q1 and Q2 | Set personal details and first answers | Render passed. Input variants not checked | Step0DiagnosticModal.tsx 721–1000 |
| Parts 2–3, Q3–Q8, preferred call window, Back, Continue to Part 3, Submit Launchpad Snapshot | Return, proceed or save diagnostic | Not checked. Valid submission blocked | Step0DiagnosticModal.tsx 971–1103 |
| Launchpad receipt, retry, Continue to 01. Positioning, Return to Sorted Ventures | Regenerate, prefill positioning, reset to site | Blocked | Step0DiagnosticModal.tsx 530–579, 1050 |
| Pay $195 Launchpad Fee or Send $195 Invoice to Email, Book 30-Min Review Call or texting status | External links when configured, otherwise fallback | Blocked for provider proof. Fallback failed source check | Step0DiagnosticModal.tsx 581–677 |
| Home, Free Test Sandbox | Opens #test, also routed by #sandbox | Passed for #test. Alias not checked | src/App.tsx 72, 232–237, 1443 |
| Sandbox, Also Save to DB and 08. Scorecard | Toggle applies to native generators. Shortcut opens normal form | Off observed. Navigation passed. Isolation failed in source. Toggle never enabled | OwnerTestSandbox.tsx 505, 616–740, 951–968, 1087 |
| Sandbox, 03. Journey, 06. Connecting, 07. Protection, Horizon | Prefilled normal intakes | Buttons rendered. Clicks not checked. Direct destinations passed | OwnerTestSandbox.tsx 840–984 |
| Home, Operator Admin | Opens #admin | Signed-out gate passed | src/App.tsx 192–194, 1443–1459 |
| Console, Free Test Sandbox, Preview 01. Positioning, Public Site, Sign in with Google | Shortcuts and Google authentication | Render passed. Shortcuts not checked. Sign-in blocked | AdminDashboard.tsx 1314–1379 |

## Shared client controls on all five screens

| Controls | Expected outcome | Status | Source |
|---|---|---|---|
| EN and Español | Change language while keeping form values | Scorecard switch passed for main content, failed for existing errors. Mobile overlap failed across five routes | src/lib/i18n.tsx 90–139, BrickIntakeShell.tsx 504–529 |
| Main Site / Sitio Principal | Return home, retain draft | Scorecard passed. Other instances not checked | BrickIntakeShell.tsx 522 |
| Clear Saved Draft / Borrar Borrador | Restore initial fields, default mode and no errors | Scorecard reset passed for Q1 and mode. Failed for stale summary and clear notice | BrickIntakeShell.tsx 266–280, 643 |
| Full Name, Business Name, Email (Links to File) | Prefill from link or draft, allow corrections | Render passed. All 15 inputs had zero associated HTML labels. Same-module draft isolation failed on Scorecard | BrickIntakeShell.tsx 176–237, 667–715 |
| Solo Operator and Multi-Crew / Trade Shop | Scorecard only. Select operating model | Solo default, Multi-Crew selection, reload and reset passed. Other modules not applicable | ScorecardIntakePage.tsx 37–64, BrickIntakeShell.tsx 717–780 |
| Q1–Q5, listed below | Each named textarea accepts 5–2,000 trimmed characters for submission | Render passed for 25 questions in both views. Q1 short edit and reload passed on Scorecard. Other edits not checked | BrickIntakeShell.tsx 281–302, 781–808 |
| Localized Lock In action | Validate before creating a New intake | Empty Scorecard rejection passed. Error recovery failed. Valid saves blocked for all | BrickIntakeShell.tsx 437–500, 810–838 |
| Return to Sorted Ventures, Retry Generation and conditional Continue | Home, retry same intake ID, prefill next module | Blocked. Horizon has no next action beyond return. Readiness text failed source check | BrickIntakeShell.tsx 533–627 |
| Print / Save PDF, Download Sheet, Copy Client Email, Email Customer | Print, HTML file, clipboard, mailto draft | Blocked. No send or receipt implied | DeliverableViewer.tsx 39–109 |
| Show / Hide Operator QA | Toggle flags that also affect HTML download | Failed separation by source. Generated view blocked | DeliverableViewer.tsx 40, 111–125, 1264–1278 |

## Field and handoff inventory

Each key identifies the bilingual question by its stable HTML ID suffix. Prefix it with the route name and a hyphen. Each row was rendered on a 1,280 px English desktop and a 375 px Spanish phone. Next actions are source mappings only.

| Hash and source | Q1 through Q5 | Submit label | Collection and next action |
|---|---|---|---|
| #journey · JourneyIntakePage.tsx | q1BookingToStart, q2PrepConfusion, q3DeliveryTouchpoints, q4UpdateChasing, q5PostJobCloseout | Lock In 03. Journey & Build Blueprint | journeyIntakes → Continue to 04. Systems |
| #connecting · ConnectingIntakePage.tsx | q1LeadChannels, q2FirstQuestions, q3TopObjections, q4WhereLeadsGhost, q5BookingGoal | Lock In 06. Connecting & Build Playbook | connectingIntakes → Continue to 07. Protection |
| #protection · ProtectionIntakePage.tsx | q1EntityStructure, q2BankingSeparation, q3InsuranceCoverage, q4ContractsAndDeposits, q5NeededAdvisors | Lock In 07. Protection & Build Audit | protectionIntakes → Continue to 08. Scorecard |
| #scorecard · ScorecardIntakePage.tsx | q1CurrentTracking, q2WeeklyTargets, q3JobMarginVisibility, q4FinancialBlindSpots, q5CadenceAndCpa | Lock In 08. Scorecard & Build Sheet | scorecardIntakes → Continue to Horizon |
| #horizon · HorizonIntakePage.tsx | q1WorkloadCeiling, q2TwelveMonthGoal, q3NextHireRole, q4DelegationBlockers, q5PeerReferralNetwork | Lock In Horizon & Build Graduation Roadmap | horizonIntakes → Return home |

## Operator handoff controls

Verified operator required. All rows below are **blocked** for interaction. Each module repeats the same controls for each available intake. This is a source inventory of the receiving path only.

| Controls | Effect | AdminDashboard.tsx |
|---|---|---|
| Linked · View Launchpad, status dropdown | Open matched client, update intake status | 699–718, 2036–2083 |
| Next link when present, Copy for AI, Inspect | Copy next module URL or prompt, open record | 1910–1954, 1981–2001, 2085–2137 |
| Print Brief, Close brick inspector, Client Link, ES Link, Copy Prompt, Delete this intake record | Print, dismiss, copy prefilled links or prompt, delete record. Deletion excluded | 3276–3355 |
| Mark Released / Revert to Draft, EN / ES, generate or regenerate | Change release status, select output language, create or update deliverable | 1099–1234, 3360–3465 |
| Viewer controls, notes text area, Save QA Notes | Shared delivery controls above, edit and save internal notes | 3450–3500 |

Unreviewed controls include unrelated marketing pages, partner intake, native sandbox generators, older module questionnaires and administrative tools beyond this handoff. No claim of whole-app coverage.
