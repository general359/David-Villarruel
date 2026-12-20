# DV intake review · DV-INTAKE-01 v1

> This is the pre-change baseline. See the [local implementation and verification results](dv-service-quality.md) for current behavior.

2026-12-19 UTC · Sorted Ventures · local development build · DV · main · 2f20a883288c3a18f85f64e996a20f4c7867b6de

## Scope and authority

Workflow Map covers all four requested names. This is a discovery and verification pass. The latest change introduced five intakes. The primary actor is a signed-out English or Spanish speaking business owner opening a Scorecard link and continuing to Horizon. A verified operator should see the correct intake and its deliverable. Journey, Connecting and Protection are sibling checks. Launchpad entry, booking and billing are upstream dependencies. Exclude other module internals, partner recruitment, complete admin CRUD and deployment.

Keep this worktree, branch and thread. Only QA documentation, local checks and disposable browser interactions are in scope. No product edits, commits, pushes, Google AI Studio changes, deployments, credential use, permission or policy changes, payments, recipients, messages, destructive actions or remote data operations. The Firebase target is the remote project specified in firebase-applet-config.json. No isolated database or local Gemini key. No signed-in identity. No sensitive data in evidence.

## Baseline contract and handoffs

Use http://127.0.0.1:3000/ separately from the open localhost tab. No sample jobs or app records. Use blank fields, selection changes and short non-personal draft markers only. Never submit valid forms. Clear only owned input via UI. Close temporary tabs and reset viewport. No clock-dependent acceptance. No prior run ledger. Compare behavior, not performance.

1. Home → Start Your Launchpad → inspect entry and return. Separately inspect Free Test Sandbox → 08. Scorecard. Expect clear test boundaries. Do not run generation or toggle database writes.
2. Direct client link → Scorecard → choose Multi-Crew → edit an answer → reload → check same mode and draft → switch language. Expect consistent language, accessible labels and no cross-client carryover when another link opens. Check desktop and phone.
3. Submit incomplete answers. Expect field-specific errors, a way back to the first mistake, and no save request. Clear draft and check recovery. Open the four other new routes independently, checking five questions and destination per module.
4. Valid submission requires isolation. Expect one New intake with exact mode and five answers, one matching draft deliverable by intake ID and kind, accurate loading, failure and retry, and preserved answers. Verify grounded output and admin readback before accepting. No customer-visible success before a confirmed action.
5. Continue to Horizon with the same identity and language, then submit and verify the final roadmap and operator association. No cross-client data, unintended notifications or false payment confirmation. A direct Horizon visit cannot prove continuity.

On divergence log the first mismatch and hypothesis. For later repairs repeat the failed action, adjacent handoff and complete journey under the same conditions. Do not reseed a broken journey. No release or speedup claim.

## Current map

Home → Launchpad → Positioning → Menu → **Journey** → Systems → Pricing Engine → **Connecting** → **Protection** → **Scorecard** → **Horizon** → return home.
Each new form → browser draft → validate → Firestore intake → optional webhook and local generation API → Gemini → viewer and Firestore deliverable → operator review. The next form receives name, business and email via hash. The operator can also issue links independently. See src/App.tsx 61–134 and 239–405.

## Run log

- Source inspection. The owner tool starts with database saving off, but shortcut buttons open regular forms. No isolation follows the user into those forms. Stop before valid submission. Local health returned ok.
- Browser session. Home → Launchpad → invalid Continue stayed at part 1. Close → Sandbox → 08. Scorecard opened prefilled regular intake with Also Save to DB visibly off on the preceding screen. Stopped before submit.
- Direct Scorecard. Multi-Crew and a two-character Q1 marker survived reload. Same-tab switches A → B leaked the marker and mode into B after reload in two runs. The second exercise used distinct reserved .invalid addresses, confirmed B blank first, and kept language unchanged. Cleared owned markers through UI. No real customer information or records used.
- Phone 375 × 812. English empty Scorecard showed eight errors. Focus stayed on a button, first input 2,094 px above viewport. Switching to Español retained English errors. Borrar Borrador removed inline errors but left English summary. All five Spanish headers overlapped by 71 px. English Scorecard overlap 46 px. Desktop 1280 px English headers did not overlap. Verified DOM geometry and inspected Scorecard screenshot.
- Direct routes. Five modules × two responsive/language combinations each had three identity inputs, five matching questions and a localized action. Operator Admin showed Google sign-in gate only. No sign-in attempted. Viewport reset and temporary tab closed. Browser may retain auto-saved blank defaults or built-in shortcut prefills on 127.0.0.1. Original localhost tab untouched.
- Local checks. npm run lint (tsc --noEmit) exited 0. A focused field-name comparison found all 25 question keys in the shared shell, matching rules validators, corresponding prompt builders and admin source. This checks spelling, not stored values. Direct local POST /api/deliverables/generate for Scorecard in Spanish returned 400 with empty data and 503 with only name and business markers. Both errors were in English. The latter reached the missing-key check without five answers. No provider call. These requests affect only the local rate counter.

## FAIL — FEATURE-SCOPED

One attempted client journey, no verified completion. The first divergence on the primary story was switching Scorecard links. The first upstream safety gap was the sandbox shortcut leaving test mode. All results are fresh. This is a baseline, with no fixes, retests or timing comparison. Product code and remote configuration are unchanged.

| Acceptance criterion | Evidence level | Result |
|---|---|---|
| Reach Launchpad and stop an incomplete continuation | Continuous local UI from home | Passed |
| Practice remains isolated when opening Scorecard | Continuous UI to shortcut and source trace beyond it | Failed. No verified test boundary after the shortcut |
| Direct routes and bilingual question sets | Local desktop and phone DOM, 10 visits | Passed for rendering |
| Resume the same draft after reload | Local Scorecard mode and Q1 | Passed |
| Keep another client's draft separate | Same-tab switches, including after refresh | Failed twice |
| Read header and recover from validation errors | Phone geometry, focus and language tests | Failed |
| Reject missing identity and surface generation unavailability | Direct local API only | 400 and 503 observed. Spanish localization failed |
| Persist once, retry, release, link to Horizon, read back as operator | Live data and provider evidence required | Blocked. Direct Horizon rendering only |
| Keep internal review separate from client output | Source trace | Failed in client viewer design. No real output inspected |
| Verify roles | Signed-out local screen | Sign-in gate passed. Authenticated allow and deny untested |

## Priorities for the local build

### 1. Protect customer drafts and file matching

**Reproduce** Open /#scorecard?email=dvqa2%40example.invalid with a clean browser, confirm blank and return home. Open /#scorecard?email=dvqa1%40example.invalid, select Multi-Crew and enter QA in the first question. Change only the fragment to the second link in the same tab. Reload. Expect a blank Solo draft. Observed Multi-Crew and QA on the second link. This was local browser state. No evidence of a cross-account server read.

**Cause and action** BrickIntakeShell.tsx 176–237 initializes form state once. A changed email changes the autosave key while the old form is still mounted. Remount or reload before enabling writes. Replace lossy punctuation replacement, 48-character truncation and shared default keys with collision-safe draft identities. Test A → B → A with two distinct saved drafts, blank links and reloads. Preserve existing drafts during migration.

AdminDashboard.tsx 369–428 and 699–718 matches the first email or business name among the last 200 submissions. That can produce an ambiguous or missing match. Client links also include contact details in the URL fragment (src/lib/firebase.ts 701–729). Use a stable case reference across handoffs, explicitly resolve ambiguous historical matches and avoid embedding contact information in shareable links. No real mismatches or shared links were inspected.

### 2. Separate practice and operator work from customer delivery

- OwnerTestSandbox.tsx 505, 616–740, 840–984 and 1087 plus App.tsx 289–405. The save toggle covers the two built-in generators. The shortcuts leave that context. BrickIntakeShell.tsx 471–490 writes directly on valid submission. Carry an isolated practice context through every shortcut and block writes, notifications and paid calls in that mode. Until isolated, label those shortcuts as standard forms and prevent practice submission. Test with zero external operations.
- BrickIntakeShell.tsx 398–425, 538–601 and DeliverableViewer.tsx 23–40, 111–125, 1264–1278. The client receives the generated draft before operator release. The viewer offers Show Operator QA, and Download Sheet includes those flags when enabled. The prompt explicitly calls them internal (server.ts 952). Keep operator-only material out of customer responses, exports and print views. Decide separately whether the public output is an immediate preview or requires approval. No actual disclosure was tested.

### 3. Make confirmations truthful and recoverable

- A saved intake triggers a headline saying the deliverable is ready while generation is still pending or has failed. The shared shell checks submittedId for the headline, then renders progress or retry independently. It also suppresses deliverable save failures and permits continuing before the result is available. See BrickIntakeShell.tsx 398–433, 471–490, 533–627 and each module's successHeadlineEn. Show distinct received, generating, saved, and failed states. Retry against the original ID, expose failed persistence and confirm readback before promising availability.
- Step0DiagnosticModal.tsx 597–635 and 659–677, src/config/siteConfig.ts 16–20 and 49–65. Without checkout, calendar or webhook settings, the page can say an invoice is queued and time slots are being texted. The invoice action sets success unconditionally, the webhook returns immediately when unset and the text status is static. Show an honest manual follow-up path unless a provider acknowledges the request. Check missing configuration, rejection, retry and duplicate clicks. No invoice, text or appointment was requested.
- server.ts 1059–1083 and src/lib/deliverables.ts 518–539. Validate all required module fields before generation and localize errors by code. Retest missing answers, unavailable generation and valid output in both languages.

### 4. Fix the shared phone layout and error recovery

- BrickIntakeShell.tsx 504–529. The non-wrapping wordmark collides with the language buttons. Use the mark alone on small screens or move controls to a second row. Retest at 320, 375, 390 and desktop widths in both languages.
- Lines 266–303, 437–448 and 665–834. Connect the three identity labels to their inputs, associate errors, focus the first invalid field and announce a summary. Store error identifiers so translations follow the current language. Reset the summary on clear. Keep a clear confirmation visible until the next edit instead of immediately announcing another save.

## Proof boundaries and next check

Local UI and API failure paths were exercised. Firestore rules were read only from the repository. No remote database access was used for verification. Hosted Google AI Studio, provider output, live payments, email/SMS receipt, public release, authenticated operator access and customer-visible exports remain unverified. See [the control inventory](dv-controls.md). Only these QA files were added.

First repair the draft boundary and replay the two-link test. Before exercising valid submissions, connect an isolated test database and controlled provider harness. Follow one intake ID through successful generation, forced save failure, retry, operator review and onward navigation. Verify real provider quality and delivery separately with authorized targets. Keep Google AI Studio sync for the agreed release step.
