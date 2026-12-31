# The employee guide as it is (model-mesh branch, 31 December)

A read-only map made by one agent before the adaptive guide was designed. Nothing was run: every statement is from
the source, and the faults at the end are paths that were read, not demonstrated. Prefixes: **E/** is
`components/employee/`, **G/** is `components/employee/guide/`, **L/** is `lib/synforma/`, **S/** is
`components/settings/`. The judgment rule is not on this branch.

## 1. Asking
- No free text: no text box and no question button.
- Two disclosures over content that already exists: "Why this?" (E/assistance-card.tsx:86-95) and "Why?"
  (E/quiet-line.tsx:33-42).
- What a person can press: start, start another, abandon; the preference (Just do it, Work with me, Teach me, Stay out
  of the way); on a card Got it and feedback (Helpful, Not helpful, Wrong moment, Wrong assumption, Too much help);
  Do it for me and Do this step for me (`assistStep`, G/use-assist.ts:49); I need this done now (`getItDoneNow`,
  G/use-get-it-done.ts:178); approve, deny, reopen approval; Show assistance anyway; pause and resume sensing; Teach
  me anyway and Keep handling this (`overrideProficiency`, G/use-proficiency.ts:27); the recap's Yes, show me and Keep
  handling it.
- The guide asks the person only: how it should help (intro), how a card was (feedback), learn this next time (recap).
- Typed text: no general guard on `RunEvent.data` (L/types.ts:456-464; `addEvent`, L/store/index.ts:130). Protection
  is at capture: keys become categories and sensitive fields only add to a count (L/interaction/telemetry.ts:210-257).
  Values Synforma types are stored in `action_executed` (L/engine/runner.ts:245) and in approval payloads.
  Application alert text is stored as it is (L/engine/observer.ts:369).

## 2. Taking over and giving back
- One step: `runWorkflow` with scope "all" and that step; commits ask, or run when approvals are off
  (G/use-assist.ts:62-78).
- Get It Done: from the current step on, scope "routine", commits ask (G/use-get-it-done.ts:208); a second run
  performs the commit after approval (:85-140).
- No stop control and no pause. `runWorkflow` accepts an `AbortSignal` (runner.ts:92, 221, 233); nothing under
  `components/employee` passes one.
- No Undo in the guide: it passes neither `ledger` nor `onLedger`, so no ledger entries exist (runner.ts:261).
- When the person types or clicks while Synforma acts: nothing notices. The overlay lets the pointer through
  (E/target-frame.tsx:97). Struggle signals are dropped while Synforma acts (G/use-interventions.ts:105).
- Judgment fields are skipped only in routine scope (runner.ts:474-480) and shown as "Left for you".
- At the commit the run stops before the control and opens an approval bound to the live control.

## 3. Timing
| Value | Where |
|---|---|
| Hesitation after 12 s idle (a setting), doubling after each firing on the step | L/types.ts:927; observer.ts:387-389 |
| Observer poll 500 ms; friction inference at most every 1.5 s | observer.ts:109, 248 |
| Friction signal at confidence 0.45; the same state on the same step again only when confidence rises by more than 0.1 | observer.ts:288-291 |
| Off the workflow for 8 s, then 60 s silence | observer.ts:331-335 |
| Within 20 s of a card: techniques minus 0.25, do nothing plus 0.25 | adoption.ts:172, 205 |
| Three cards a run, then do nothing plus 0.6 | proficiency.ts:107; adoption.ts:213-215 |
| Visual search over 6 s in a step; knowledge gap over 12 s with over 6 s idle; error recovery within 15 s | friction.ts:121, 173, 113 |

- The 20 seconds and the budget are score adjustments, not limits.
- "Wrong moment" writes an event and an audit entry, closes the card and resets the idle clock
  (G/use-interventions.ts:164-179). No code reads any feedback back into a decision.
- A dismissed card: its technique then carries minus 0.15 on that step, whatever the feedback (adoption.ts:172).
- A quiet decision is "do nothing" winning the score: base 0.3, plus 0.45 without a friction state, plus uncertainty,
  proficiency, and 0.3 for "stay out" (adoption.ts:185-219).
- No rule about typing, except that keys reset the idle time.

## 4. Levels
Three things with similar words:
- **Step mode** (guide, assist, act): set when planning, per step and not per person (L/planner/heuristic.ts:402).
  The reason is in `step.modeRationale`; it is shown only on judgment steps (E/step-card.tsx:105-109).
- **Assistance level** (do with me, guide, explain, observe): per program and step, starts at guide
  (proficiency.ts:15-22); shown under "Your independence" with counts.
- **Preference**: one setting for everything.

The level's only effect on a decision is a factor on interruption (proficiency.ts:130-134). A person can set only
"guide" or "do with me". The reason for the current level is not in the record. No policy cap: the guide passes no
`trust` to the runner, so a program's autonomy contract is never consulted there (L/engine/trust.ts:85-87).
Fading: at the end of a run, after an unassisted completion with three unassisted successes and few errors, one level
down (proficiency.ts:59-68).

## 5. Memory
Everything is in the browser's local storage under one key, per browser, with no person id and no expiry.
- `proficiency` per program and step: assisted runs, unassisted successes, recent errors, error history (five),
  level, exposures, times (types.ts:677-695).
- `settings`: preference, sensing, threshold.
- `runs`, `signals`, `hypotheses`, `interventions`, `approvals`: no cap. `events` 6,000, `audit` 2,000.
- A person can see the independence list, a data inspector with counts, and a JSON export. They can correct only the
  level. They can erase only by deleting the program or resetting everything.
- Beyond counts: friction states, and hypotheses in a barrier taxonomy that includes "motivation uncertainty" and
  "motivation value" (types.ts:503-509), keyed to program and step. No emotion, personality or trait field.
- Friction states are worded about the situation ("the relevant control has not been located"); the tooltip adds
  "Never an emotion or a trait".

## 6. Signals
Raised: hesitation, validation error, backtrack, wrong screen, visual search, decision uncertainty, error recovery.
Pointer and keyboard are kept as one-second aggregates only, with no coordinates and no keys. Paused or off stops both
aggregators; navigation, validation and timing continue.

## 7. Planner use
`diagnose` runs for every decided signal; `composeAssistance` only when a technique wins and no card for it exists on
the step (adoption.ts:283, 319). A person sees who composed a card; who diagnosed is not shown.

## 8. What the browser specs do not cover
A step actually fading, stopping in the middle of an action, input during an assist, any later effect of feedback,
the card budget running out, the control group, assist on a commit step.

## Faults read in the source (not demonstrated)
Safety:
1. Assist can fill judgment fields: two techniques offer it on judgment steps (heuristic.ts:589, 614), the step card
   shows the button (E/synforma-panel.tsx:66), and scope "all" does not skip judgment.
2. Validation repair ignores judgment and picks the first usable option of an invalid select (runner.ts:633-636).
3. A fill never checks what the person already entered (runner.ts:547-548).
4. "Abandon run" does not stop a workflow that is running (E/use-guide-run.ts:131-151).

Words that are not true:
5. "Everything stays in this browser and is never sent anywhere" (E/target-frame.tsx:65; S/data-section.tsx:207):
   with a model configured, signal details, alert text and page addresses go to the planner route.
6. The commit note says "Nothing is sent to the customer or outside the organization" from a fixed string
   (heuristic.ts:559).
7. "Keep handling this" changes scores only; nothing is then handled.

Logic:
8. Empty keyboard windows are never emitted (telemetry.ts:278), so typing once counts as recent until the step changes.
9. After a planner wait of up to two calls, a card is shown without checking that the person is still on that step
   (G/use-interventions.ts:130, 145).
10. The observer marks a state as signalled even when the guide dropped the signal (observer.ts:292).
11. Without a friction state, "do nothing" appears to beat every technique at the neutral prior.
12. Synforma's own clicks enter the person's pointer windows, and errors it causes enter the person's error history.
13. `deriveMode` has no caller; `assistRequests` is never written; `workflowVersion` is never passed
    (G/use-proficiency.ts:50).
14. A run the runner abandons (an approval denied) is recorded on the person's run and counts as their abandoning a
    step (G/use-assist.ts:73; L/engine/metrics.ts:65).
15. "Do this step for me" stays enabled during Get It Done and then does nothing (E/synforma-panel.tsx:181).
16. The recap says "You made N decisions" from skipped fields, whether or not the person filled them
    (proficiency.ts:122-125).
