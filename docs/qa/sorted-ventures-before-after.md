# Sorted Ventures | Before and after

**The owner should leave with a decision they can act on and a tool someone else can use.** The updated site starts with the business problem, shows what the client is buying and explains when the owner can stop. The bilingual Spiral stays in place.

[Open the local website](http://localhost:3000/) · [Compare prices](http://localhost:3000/#pricing) · [Open private practice](http://localhost:3000/#test) · [Read the milestones and source references](./sorted-ventures-goal.md)

## What a client buys

**A new client starts with the $195 Launchpad.** David reviews the written answers and discusses the one-page plan in a 30-minute call. The first decision is which problem deserves attention. The owner can use the plan independently. The existing $195 bundle credit applies within seven calendar days of receiving the plan.

**A returning client can choose any one of modules 01–08 for $250.** On the pricing page, choosing a service explains what it solves. The request opens an email draft. Scope and payment are confirmed separately. In this testing app, the client identifies themselves as returning. The site does not check payment or customer history. Existing bundle prices and contents are preserved.

## What changed for the owner

| Owner's question | Before | Now |
| --- | --- | --- |
| Where do I start? | Pricing and Positioning gave conflicting instructions. The single-service path could start another diagnostic. | The homepage, Spiral, pricing and module entry points distinguish the required first step from returning work. |
| What actually needs attention? | Launchpad could identify two customer groups. The next form received little beyond contact details. | The plan identifies up to two supported bottlenecks and up to three buyer groups. The owner selects what goes forward. Weak evidence leaves an open question. |
| **01** Who buys, and what do they need? | The Positioning workbook captured detailed needs. Much of that context stopped there. | The owner can approve a problem, intended outcome, supporting words and boundaries for each buyer. Menu keeps these separate from existing draft answers. |
| **02** What can I reliably offer? | Five prompts asked the owner to design packages first. Inclusions could disappear in the email. | Start with how the work gets done, reusable resources and gaps. Decide whether tiers, modules or custom work fit. State what is included, who gets access and who approves changes. |
| **03** What should the buyer expect? | The next step could lose the chosen service. | A buyer guide explains preparation, milestones, updates and acceptance. A separate owner plan covers how the team delivers it. |
| **04** Can someone else deliver it? | A checklist could be disconnected from the package. | Work is tied to roles, preparation, execution, exceptions, quality checks and evidence of completion. |
| **05** What does it cost and how do I quote it? | The catalog and cost basis could drift apart. Preset percentages risked becoming assumptions. | Review five cost and catalog questions where applicable. Organize six core items, add-ons and exceptions. Separate complexity from quality and compare unit cost, markup, margin and minimums using supplied figures. |
| **06** How do I explain its value? | The sales conversation could lose the approved benefit. | Use the buyer's problem and the offer's boundaries to explain the benefit and agree on a next action. |
| **07** Who else should help? | A specialist question could wait until late in the sequence. | Open the optional Protection worksheet as early as Launchpad. The owner decides whether to contact anyone. |
| **08** What should I measure? | The same measures could miss a capacity constraint or a change in service mix. | Select measures using maturity and available records. Give each a source, responsible person, review schedule and decision. Establish a baseline when a target is unknown. |
| **Horizon** Can the business run without me? | Hiring and delegation could be treated as one decision. | Check readiness to hire and readiness to delegate separately, then plan what must work during an owner absence over the next 12 months. |

## The most useful walkthrough

1. Open [pricing](http://localhost:3000/#pricing) and then [direct Menu entry](http://localhost:3000/#menu). Check both the first-time and returning choices. Opening the questionnaire incurs no charge.
2. Use [Positioning practice](http://localhost:3000/#positioning?practice=1&lang=en) to select a need. In [Menu practice](http://localhost:3000/#menu?practice=1&lang=en) or [Menú en español](http://localhost:3000/#menu?practice=1&lang=es), compare the buyer page with the staff instructions and owner decisions. The buyer should be able to choose without seeing internal strategy. The team should know when to ask for approval.
3. Follow the chosen service into [Journey](http://localhost:3000/#journey?practice=1&lang=en), [Systems](http://localhost:3000/#systems?practice=1&lang=en) or [Pricing](http://localhost:3000/#pricing-engine?practice=1&lang=es). The interface follows bundle inclusions and allows a stop. Use the in-app handoff to carry selections forward. Standalone links open individual practice views.

Practice avoids live submissions and generation calls. Download local workbook edits you want to keep before leaving. Use only the buyer copy when sharing offers with a prospect.

## How David can check the service

- **Before handoff**, compare the draft with written answers and clarify uncertain points. Use the Menu whiteboard when an offer needs regrouping. Review the evidence, check terms, record who will use the tool and confirm the owner approved this version. Changes require another review.
- **At handoff**, save the reviewed copy and share the appropriate document separately. Saving never emails the client. Consultant notes and active time stay out of customer documents. Save before closing the review. The operator controls are in English. Client materials support English and Spanish.
- **After handoff**, check whether a team member used the tool without needing David to interpret it. For Menu, compare up to five past opportunities when available, then log the next ten inquiries using anonymous references. Review unclear scope, missing options and exceptions. Use recurring mismatches to revise the offer.
- **For delivery effort**, compare active time with the working targets of 45–60 minutes for Launchpad, 45 for Positioning and 60 for Menu. Other modules record elapsed work without imposing a target. Waiting for an owner response should be excluded by pausing the timer.

A reviewed tool establishes what was delivered. A record of someone using it establishes adoption. A claim about sales, profit, quality or time saved requires actual measurements. The owner remains responsible for the underlying product, execution and business results. The beta notes and practice screens illustrate the process. No commercial outcome has been established by these checks.

## Verification and release boundary

The local checks passed 39 intake and interface tests, three isolated private-build tests, TypeScript, the production build and whitespace checks. Browser checks covered 13 routes in two languages at two widths. They included field labels, overflow and runtime errors, with selected keyboard checks. These are targeted accessibility checks. Independent Sol review passed the implementation scopes after repairs.

Isolated handlers exercised ten report types in both languages with a substitute provider. The checks also covered unsupported evidence, malformed input, draft recovery, retry and contradictory package terms. No live AI, Firebase access, payment, email delivery, printer hardware or production environment was exercised for this work. The main script remains about 1.29 MB minified, 385 KB compressed. Vite also flags a future configuration-loader change.

This report covers the local DV working tree. No push or deployment was performed for this goal. A separately documented private preview is an earlier snapshot.
