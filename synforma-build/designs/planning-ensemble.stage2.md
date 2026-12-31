# Stage 2: the planning ensemble in the product

Follows `planning-ensemble.stage1.md` (the core, a pure module with a fixed contract). This stage connects the core to
the server route and the browser, turns disputes into contested claims that a person rules on, and shows the readers
in Mission Control. Written before the core was finished: where the judge of the core competition reports an open
point, the coordinator's note at launch decides it.

## Goal

A program can be planned by several readers. Where they agree, the plan is what it would have been. Where they
disagree, the step that depends on it does not run by itself, the person sees who said what, rules once, and the plan
follows the ruling from then on. Without any model key the same works with the three rule readers, so the published
prototype can show it.

Off by default. With `PLANNER_ENSEMBLE` unset and the planner preference untouched, nothing in the product changes.

## 1. Server

- **`PLANNER_ENSEMBLE`**: unset, empty or `off` means off. Otherwise a comma-separated list of models in the form the
  job routes use (`provider` or `provider/model`, split at the first slash). An entry that is not valid or not
  configured is left out with one warning that names the position in the list and never the value. Duplicates count
  once. The order is the order of the members.
- **Status**: `GET /api/planner/status` gains `ensemble`, a list of `{ configured: true, provider, model }`, absent
  when off or when nothing in the list is usable. Nothing else about a model is revealed, as today.
- **Route**: a request may carry `member`, the same `provider` or `provider/model` text. It is accepted only when it
  names a participant; that model then answers the job. Anything else is `400` with the fixed text
  `"member not in the ensemble"`. A job routed to the rules (`PLANNER_ROUTE_…=rules`) stays the rules' for members
  too: `503`, as today. Without `member` the route behaves exactly as before.
- Origin check, rate limits, the body limit, the deadline and the daily budget apply to a member's call as to any
  other. Each member call is one call in the budget.
- A vendor's rate limit (`"planner provider rate limited"`) concerns that member. The route's own refusals
  (`"rate limit exceeded"`, `"daily planner budget reached"`) concern everyone, and the browser stops asking further
  members of that job when it sees one.
- docs/OPERATIONS.md: the variable, what is sent to which provider when it is set (every participant gets the
  objective and the field names of the discovered screens), the cost (up to ten calls a plan), and how to turn it off.

## 2. Browser client

- `lib/synforma/planner/member-call.ts`: `createMemberCall(endpoint?)` returns the core's `MemberCall`. One POST per
  call with `member`; the reply's result and meta on 200; otherwise `ok: false` with the body's error when it is one
  of `ROUTE_ERRORS`, else the fixed words for an unreachable route. It honours the signal and never throws.
- **Preference**: `plannerPreference` gains `"ensemble"` ("Several readers"). With it, planning uses the ensemble:
  the server's participants when there are any, otherwise the three rule readers alone. `"auto"` uses the ensemble
  only when the server names participants. `"heuristic"` and `"llm"` are as before.
- `createPlanner("ensemble", status, { decider, rulings })` builds an `EnsemblePlanner`. The other two jobs
  (`diagnose`, `composeAssistance`) go to the planner the status gives those jobs, as before: the ensemble planner
  takes that planner as a delegate for them, and its `takeCalls` and `kindFor` include the delegate's. This is the
  one addition to the core's contract.
- `resolvePlannerKind` and `programPlannerKind` know the new kind: a program planned by the ensemble is planned
  again by the ensemble while it is available, and by what the preference gives otherwise.
- Labels: "Ensemble planner · 3 readers" where a planner is named; the vendor map gains the kind.

## 3. Planning with the ensemble

In `components/demo/session/use-discovery.ts` (`plan`) and `app/dev/engine/page.tsx`:

- With an ensemble planner the decision model is handed to the planner and `decidePlan` is not called apart from it:
  the decision model is a member. The graph's decision marks come from the report.
- After planning, `planner.takeEnsemble()` is stored with the program (`program.ensemble`), next to the planner calls.
- The program keeps the person's rulings (`program.rulings`) and passes them at every plan.
- The discovery log gets one line in plain words: how many readers, how many items agreed, how many disputes.
- Stored programs can have been imported: the report and the rulings are read through a schema, and anything that
  does not fit is ignored, never trusted.

## 4. Disputes are contested claims

`claimsFromProgram` adds, for each dispute of the stored report:

- a claim with subject `requirement:<id>`, predicate `placement_disputed`, status `contested`, a statement that
  names every option with the readers behind it, and the reason "Readers disagree. Synforma does not choose between
  them; a person rules.";
- so that the trust engine stops autonomy for the step that fulfils that requirement, by the rule that already
  exists for contested claims. Check that it does in every caller: Mission Control's run, a single step, Get It Done,
  simulated runs.

A settled dispute gives a claim with predicate `placement_ruled`, status `validated`, validated by the person, with
the time.

## 5. Ruling

In the Understand phase, where contested claims are listed, each dispute gets a block:

- the requirement's number and text;
- each option: the field's name and screen, and the readers that named it, as plain text;
- one button per option ("Use this field") and "None of these: I do this myself";
- no option is preselected, the order is by the field's label and never by the number of readers, and nothing
  recommends;
- a model's own words (a rationale) are not shown here.

Choosing stores a `Ruling` (`itemId`, `answer`, `among`, `by`, `at`), writes an audit entry and plans again. The plan
then holds the ruling, and the block shows what was ruled, when, with "Change my ruling", which removes it and plans
again. A ruling whose options changed is shown as "no longer fits" and is not applied.

## 6. The readers, shown

- **Advanced view, Understand phase: "Readers".** Members with what each did per job (answered, failed and why,
  not asked and why), time and tokens where reported. Items by kind with each reader's answer, whether it counted,
  the outcome and what is in force. One line of counts and one of the budget used. Every number is a count from the
  stored report.
- **Simple view:** one line: "3 readers planned this and agree", or "1 disagreement needs your ruling" linking to it.
- **Waiting:** the planning wait line says how many readers are awaited (`onWait` with kind "ensemble").
- **Settings, planner section:** the new preference with one sentence on what it does and what it costs; the
  participants the server names; the budget. The model matrix marks the participants.
- **Model activity:** one row per reader and job, as the table already groups by provider and model. `mappingCall`
  and `plannerLabelFor` no longer assume one mapping call per plan.

## Tests

Unit: the variable's parsing and the status; the route with `member` (participant, stranger, a job routed to the
rules, every guard still in order); `createMemberCall` against a mock route (every status, a hang, the signal);
`createPlanner`, `resolvePlannerKind`, `programPlannerKind`; claims from disputes and from rulings; a stored report
and stored rulings of the wrong shape.

Browser, with a mock planner server that plays two models:

- they agree with the rules: the plan is the rules' plan, the Readers table shows it, the run reaches the approval;
- they disagree on one requirement of the CRM objective: the dispute block appears, a whole-workflow run stops at
  that step and says why, nothing is filled for it; the person rules; the plan follows; the run reaches the approval;
  "Change my ruling" brings the dispute back;
- one model fails or hangs: its row says so, the plan is made from the others, the wait ends on time;
- no model at all, preference "Several readers": the three rule readers plan each of the five default objectives;
  report what they disagree about, if anything;
- the waiting line, the Settings section and the activity table;
- without the variable and with the default preference: no request carries `member`, and the pages show no ensemble.

## Must not change

- The core's rules (stage 1), except the delegate for the two other jobs.
- What a plan is without the ensemble.
- The judgment rule: a judgment requirement moves only by a ruling.
- Keys stay on the server. The browser learns `{ configured, provider, model }` and nothing else about a model.

## Documents

docs/ENGINE.md (the ensemble: readers, items, outcomes, disputes, rulings, the budget, what it does not do),
docs/OPERATIONS.md (section 1 above), docs/ARCHITECTURE.md, README, `.env.example`.
