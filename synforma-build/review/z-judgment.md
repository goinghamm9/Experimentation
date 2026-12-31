# Finding judgment-1 (major, demonstrated): an agent run invents the values of judgment fields

## What the product says
- CLAUDE.md: "judgment steps are never automated".
- The step rationale the planner writes for a judgment step: "Synforma guides and never guesses."
- Mission Control, simple view, under the work context: "Judgment fields are never guessed from these."
- The CRM demo script in lib/synforma/targets.ts: "the agent fills the routine fields, leaves the judgment field, asks before it commits."

## What happens
Only a run with `policy.scope: "routine"` (Get It Done in the employee guide) leaves judgment fields alone. Every other
run fills them with a value the engine picks:

- `components/demo/session/use-act-run.ts` (Mission Control "Run it"): `scope: "all"`, actor "agent".
- `app/dev/engine/page.tsx` `act()` unless `routineOnly` is passed.
- `components/employee/guide/use-assist.ts` ("Do this step for me"): `scope: "all"`, one step.
- `components/employee/guide/use-get-it-done.ts` line 103 (the commit step after approval): `scope: "all"`.

The runner (`lib/synforma/engine/runner.ts`) computes `stepTrust`, which answers `guide` for a judgment step, and then
only abandons when the Autonomy Contract says `never` for the action class. Otherwise it goes on and performs every
action of the step. The value comes from `resolveValue` in `lib/synforma/planner/heuristic.ts`, which, when the work
context holds nothing for the requirement, falls back to: the first accepted value; an option the requirement names; for
a requirement that mentions decision, buyer, contact or stakeholder, the first option with a senior title (VP, director,
chief, head, CFO, ...); the first option; "true" for a checkbox; a computed date; the first accepted value or the word
"Confirmed" for free text.

## Evidence
Script: /tmp/claude-0/-home-user-Experimentation/e8f09b00-2ef2-5b22-af78-394ebff83284/scratchpad/judgment/probe.ts
(run it with node_modules/.bin/tsx from the working copy after changing the two absolute import paths to your own
working copy). Output on the branch before this fix:

```
r1 | judgment: true | A named decision-maker contact
r2 | judgment: true | Budget status confirmed (Approved or Allocated)
r3 | judgment: false | A decision timeline (not Unknown)
r4 | judgment: false | Competitors recorded, or "None identified"
r5 | judgment: false | A next step scheduled within 14 days
context given to the agent: {"entryUrl":"/sandbox/crm/leads/L-1001","amount":"48000","stage":"Qualification","nextStep":"Discovery call with the decision-maker"}
decision-maker chosen: "Helen Marsh — VP Operations"
decision-maker with no senior title among the options: "Tom Reyes — Procurement Analyst"
funding stage chosen: "Approved"
billing / erp / assistant / data judgment requirements: (none)
```

The browser spec `engine` prints `ACT V2 {"outcome":"completed","requirementsMet":["r1","r2","r3","r4","r5"], ...
"decisions":{"asked":0,"accepted":0}}`: an agent run that met the decision-maker requirement with no person involved.

The default objectives of the other four applications have no judgment requirement, so today this shows on the CRM
only; any objective whose requirements the rules or a model flag as judgment is affected.

## The rule to implement (decided; follow it)

**An agent enters a value into a judgment field only when a person gave that value for this run. It never chooses one.
Without a value it leaves the field untouched, says so, and does not submit on its own while such a field is open.**

1. No invention. For a requirement with `judgment: true`, `resolveValue` returns a value only when the work context
   holds a usable one (the lookups it already does: the requirement id, the requirement's field hint, a context key
   that matches the field). None of the fallbacks applies: not the accepted values, not a named option, not the
   senior-title rule, not the first option, not "true", not a computed date, not "Confirmed". The one exception is a
   simulated person: runs with `actor: "synthetic"` play a person, including that person's judgment, and keep today's
   behaviour (they are reported apart from people's and agents' runs). Make the switch explicit in the function's
   signature and give it a safe default (no invention), so a new caller cannot get invention by accident. Delete the
   senior-title rule for every non-synthetic caller; it must not survive as a "hint" or a preselection anywhere.

2. Ask, or leave. In the runner, when an action is bound to a judgment requirement and there is no person-supplied
   value:
   - If the caller gave a new hook, `requestJudgment`, and the run is not routine-only, ask the person once per step
     for all open judgment fields of that step: the requirement's number and text, the field's name as the application
     shows it now, the options the live field offers (without its placeholder), and what the objective accepts or
     rejects. The person answers with a value per field or with "I will enter it myself". A value must be usable for
     the live field (one of its options, or non-empty text); it is entered as the person's instruction. The question
     never preselects, orders or recommends an answer.
   - Otherwise, or where the person chose to enter it themselves, leave the field exactly as it is (the existing
     `note { skippedJudgment }`), in every scope.
   - Never put the chosen value into an event (no typed text in telemetry). The ledger entry for that fill, which
     already holds before and after values for Undo, records that a person decided it.

3. No commit on its own with an open judgment field. A whole-workflow agent run (`actor: "agent"`, no
   `policy.steps`) that reaches the commit while a judgment field it left is still empty, or holds a value the
   requirement rejects, does not ask for approval and does not commit. It ends in front of the commit and names the
   fields ("Left for you: Decision-maker, Funding stage. Synforma does not choose these."). Use the existing
   `abandoned` outcome with its own reason, unless you find a better fit in the existing outcomes; do not add a new
   persisted outcome value. Read the live field to decide whether it is open: a person may have filled it in the
   application meanwhile.

4. Unchanged: Get It Done (routine scope) and its approval dialog that names the fields left for the person; the
   commit step after an approval the person gave a moment ago (it must not touch or clear what the person entered);
   simulated runs; the approval gate; everything about classes and evidence.

5. Mission Control: `use-act-run.ts` passes `requestJudgment`; a dialog like the approval dialog
   (`components/demo/approval-dialog.tsx`) asks "Your call", lists the fields with a radio group or a text box each, has
   no preselection, and offers "I will enter it myself". The approval dialog at the commit marks which values the
   person decided. The simple view's sentence about judgment fields stays and is now true. Test ids:
   `judgment-dialog`, `judgment-field` (with `data-requirement`), `judgment-option`, `judgment-submit`,
   `judgment-leave`. Usable at phone width; status in words.
   The employee guide gets no dialog in this change (its flows are being rebuilt separately): there, judgment fields
   are simply left for the person, which is what its screen already says.

6. `/dev/engine` `act()`: accepts an answer function or a map for judgment values, so that specs can play the person
   explicitly. Nothing in the product pre-fills a judgment value: not `targets.ts`, not `demo.ts`, not a default
   context.

## Tests
- `verify/judgment.spec.ts` (new; prints PASS/FAIL lines and ALL PASS): every fallback of `resolveValue` refused for a
  judgment requirement (accepted values, named option, senior title, first option, checkbox, each date rule, free
  text); a context value used; an unusable context value refused; the synthetic exception; and at runner level with a
  fake driver: the field left untouched without a hook, the question asked once per step with the live options and no
  preselection, the answer entered, an unusable answer refused, "enter it myself" leaving the field, no commit and no
  approval request while a judgment field is open, the commit reached after the person filled the field in the
  application, no value in any event, the ledger marking the person's decision, and a routine-only run unchanged.
- Browser specs that run the CRM to completion (`engine`, `targets`, `demo-simple`, `demo-advanced`, `demo-trust`,
  `demo-trust-extra`, `epics`, `decider-browser`, others you find) must now play the person: answer the dialog or pass
  the values. Change them deliberately and list each. Add checks that (a) with no answer no record is created and the
  run names the fields, on both interface versions, and (b) the dialog has no preselected option.
- `employee` and `employee-guide`: "Do this step for me" on the Qualification step now leaves the two judgment fields;
  adjust the expectations deliberately and list them.

## Documents
docs/ENGINE.md (the runner section and the Guide / Assist / Act table), docs/ARCHITECTURE.md and README where they
describe a run, the CRM demo script in `targets.ts` if its sentence needs to change. Say plainly what is still not
covered: a requirement the rules do not flag as judgment (for example "Competitors recorded, or None identified") is
still filled from the rules.
