# Stage 1: the two-way adaptive guide

Written again on 31 December (the first brief was lost with the machine), from a fresh map of the code:
`../notes/employee-guide-map.md`. Read that map first; this brief refers to its numbered faults.

Base: a branch that has the judgment rule (an agent never chooses a judgment value; one write guard on the live
field). This work adds to that guard and must not loosen it.

## Goal

In the employee workspace a person and Synforma work on the same form. Today the exchange runs one way: Synforma
watches, decides when to show a card, and acts when asked. The person can dismiss, pick a preference and press "do it
for me". Stage 1 makes it two-way and makes every adaptation visible:

1. **Ask.** The person can ask about the step in front of them and gets an answer with its source.
2. **Take over and give back.** Either side can take the next action. Synforma says what it will do before it acts,
   stops when told, yields when the person acts, and never writes over what the person entered.
3. **Timing.** What the person says about a card changes what happens next, and they are told how.
4. **Explained levels.** Every step says how much Synforma does there and why, and the person can change it within
   what policy allows.
5. **Visible memory.** Everything Synforma remembers about how this person works is in one place, in counts, and can
   be corrected or forgotten piece by piece.

Nothing here infers an emotion, a personality or a trait, and nothing persuades: every adaptation follows from
something the person did or said, and the person can see which.

## Part 0: make what exists true

These come first because the five features stand on them. Each gets a check that fails today.

- **0.1 Synforma's actions are not the person's** (faults 12 and 14). What the driver does is told apart from what the
  person does, at capture (`isTrusted`, or a mark the driver sets around its own actions). It stays out of the
  pointer and keyboard windows, out of the person's error history, and out of the count of steps a person abandoned.
- **0.2 Stop means stop** (fault 4). Every caller under `components/employee` passes an `AbortSignal` to
  `runWorkflow`. "Abandon run" aborts a workflow that is running.
- **0.3 Never write over the person** (fault 3). The guide knows which fields the person changed in this run (by
  field key, from trusted input events; never the values). The runner's write guard, the same one the judgment rule
  uses, leaves such a field alone and reports it as "kept what you entered". This holds for every scope and for
  validation repair.
- **0.4 True words** (faults 5, 6, 7 and 16).
  - Where data goes is said from the configuration, not from a fixed sentence: with no model configured, nothing
    leaves the browser; with one, say what is sent (step facts, requirement texts, signal kinds and sizes) and to
    which provider.
  - An application's alert text is not stored or sent as it is: it can repeat what a person typed. Keep its kind and
    the field it belongs to; drop the text, or remove from it every value currently in a field of the page.
  - The commit note makes no claim about what leaves the organization.
  - "Keep handling this" is renamed to what it does.
  - The recap counts the decisions the person made, not the fields Synforma skipped.
- **0.5 Logic** (faults 8, 9, 10, 13, 15). Typing evidence expires with time. A card composed after a wait is shown
  only if the person is still on that step. A signal the guide dropped is not marked as handled. "Do this step for
  me" is disabled while Get It Done runs. Code nobody calls is removed, or wired if the map shows it was meant to
  work (`workflowVersion`).
- **0.6** Fault 11 (a plain hesitation may never lead to a card) is checked by running, not changed by feel. If it is
  true, make it a stated rule ("time alone is not evidence; Synforma stays quiet") or fix the scores, and say which
  and why. No weight changes without a measurement.
- **0.7 The contract applies.** The guide passes the program's autonomy contract to the runner, as Mission Control
  does, so that "never" and "ask" hold in the employee workspace too.

- **0.8 The interface version is the application's own** (found in the source map of 1 January). The employee
  workspace and the simulated users read the stored interface version of the first practice application whatever
  application the program is for (`components/employee/use-guide-run.ts`, `components/demo/session/use-synthetic-runs.ts`),
  so a run's recorded version is wrong for the other four. Read it through the target's own key
  (`lib/synforma/targets.ts`), in one helper that both use, and show by a check that a run on each of the five
  applications records that application's version.
- **0.9 What a person's run finds is evidence too.** A control that was renamed and found again becomes a claim
  after an agent run in Mission Control (`claimsFromRegrounding`) and after nothing else. A guided run in the
  employee workspace that meets the same renamed control leaves no trace, so the next run asks again. Fold a guided
  run's re-groundings into the program's claims the same way, with the person's run as the source.
- **0.10 One source list, one place for what is kept (added 1 January, after source or ask was briefed).** This
  stage is built after source or ask (`source-or-ask.stage1.md`), which records for every value an agent enters
  where it comes from, and keeps the values a person said to use every time. Build on both, do not build beside
  them: "where the value comes from" in the hand-over preview and in "What goes here?" is that recorded source, in
  the approval's own words, and a field without one is said to be the person's, with the draft when there is one.
  The answer sources `work_context` and `your_record` are read from it. The panel of part 5 shows the work
  context as a section of its own: the entries the person wrote or kept (the standing values), and the examples
  Synforma seeded, marked as suggestions. That is the one place where a person finds what Synforma keeps for them.
  Since the amendment of 1 January to source or ask, the record gives suggestions only, and an entry a person
  wrote counts for a field of exactly its name.

Faults 1 and 2 belong to the judgment rule. Check them on the base: if either is still open, fix it in the write
guard and say so.

## Part 1: ask

A pure module `lib/synforma/engine/answers.ts`:

```ts
export type QuestionKind = "why_step" | "what_goes_here" | "what_does_this_do" | "what_will_you_do" | "why_this_level";

export interface AnswerSource {
  kind: "objective" | "requirement" | "policy" | "interface" | "rule" | "work_context" | "your_record";
  /** A requirement id, a claim id, a control's key, a rule's name. */
  ref: string;
  label: string;
}

export interface Answer {
  kind: QuestionKind;
  /** Plain sentences. Never a value a person typed in this run. */
  text: string;
  sources: AnswerSource[];
  /** True when Synforma holds nothing that answers the question. The text then says so. */
  unknown: boolean;
}
```

- **Why is this step needed?** The requirements the step fulfils, the objective's target behaviour, and constraints
  that name it. A step that fulfils no requirement says what it leads to.
- **What goes here?** For one field of the step: what the objective accepts or rejects, the form the field takes
  (date, number, the choices offered now), whether the work context holds a value for it, and, for a judgment field,
  that this is the person's call and Synforma does not choose it.
- **What does this do?** For the step's forward or commit control: the reader's verdict in words (its class and the
  reason) and what Synforma would do about it under the contract: perform it, ask first, or leave it to the person.
- **What will you do if I hand this over?** The preview: each action Synforma would perform for this step with the
  value and where the value comes from, what it would leave, and where it would stop.
- **Why this level?** See part 4.

Rules: answers are computed from the program, the workflow, the claims, the contract and the live page; no model in
this stage. "Synforma does not know" is an answer. Every sentence has a source. An answer never repeats a value the
person typed.

In the panel: an "Ask" row on the current step with the questions that apply to it. The answer opens in place, with
its sources as short labels. The event holds the kind and the step, nothing else.

Not in this stage: questions in the person's own words. They need a model, a new planner job and a rule for typed
text, and they come after the planning ensemble is wired in.

## Part 2: take over and give back

- **One line says who is acting**: "You are working" or "Synforma is working: <what it is doing>" with **Stop**.
- **Preview first.** "Do this step for me" shows the preview with "Go ahead" and "Not now". With the preference
  "Just do it" the preview is skipped, and the panel says so once.
- **Stop.** Stop aborts the run before its next action. The panel then says what was done and what was not ("Filled
  3 of 5 fields; stopped before Amount"). The guide passes a ledger to the runner, so that reversible fills can be
  undone with the existing rollback; "Undo what Synforma filled" is offered after a stop and after an assist.
- **Yield.** A trusted pointer press or key press inside the application while Synforma is acting stops it the same
  way, and the panel says "You took over" with "Let Synforma continue". Synforma's own events never count.
- **Give back.** At a judgment field Synforma leaves it, as now, and the field is shown and named. At the commit it
  asks, as now.

## Part 3: timing

- **Not while typing.** No card appears while the person has typed within the last two seconds. The decision waits
  for the pause; it is dropped if the step changed meanwhile.
- **Feedback is read back.** Each answer has one stated effect, and the panel says it when the person answers:

| The person says | Effect | Lasts |
|---|---|---|
| Wrong moment | Synforma waits twice as long before offering help on this step (at most four times as long) | across runs, until forgotten |
| Too much help | one level less help on this step | across runs, until changed |
| Wrong assumption | the barrier this card assumed is not assumed again on this step | this run |
| Not helpful | this kind of card is not offered again on this step | this run |
| Helpful | nothing changes; it is counted | |

- **Quiet for this run.** One control: no cards until the run ends. Signals are still counted.
- The numbers that exist stay as they are (see the map, section 3). This stage adds rules; it tunes nothing.

## Part 4: explained levels

A pure function gives the level of a step for this person with its reasons:

```ts
export interface LevelReason {
  kind: "judgment" | "commit" | "contract" | "plan" | "your_choice" | "your_record" | "your_feedback" | "contested";
  text: string;
  ref?: string;
}
export function explainLevel(input: { step; record; preference; contract; claims }): {
  mode: "guide" | "assist" | "act";
  level: AssistanceLevel;
  /** The most Synforma may do on this step, whatever the person chooses. */
  ceiling: "guide" | "assist" | "act";
  reasons: LevelReason[];
};
```

- The step card shows, for every step, what Synforma does there in words, with "Why?" opening the reasons. Today the
  reason is shown on judgment steps only.
- The person can choose any level from "observe" to "do with me" for a step, and can always choose less. More is
  capped by the ceiling: a judgment step, a contested claim and the contract decide it, and the control that would go
  past it is absent, with the reason in its place.
- One short text explains the three words that exist (a step's mode, the person's level on it, the general
  preference), once, where the levels are shown.
- A level that changed says why it changed: faded after three runs without help, set by you, lowered because you said
  "too much help".

## Part 5: visible memory

One panel, "What Synforma remembers about how you work here", in the workspace and in Settings:

- per step: runs with help and without, errors in the last five runs, the level and why, how long Synforma waits and
  why, the feedback given by kind, what Synforma assumed about the step and how often, the last time;
- the general preference and the sensing setting;
- that all of it is kept in this browser, for this browser, with no account.

The person can: forget one step; forget everything about how they work in a program (levels, counts, timing,
assumptions, signals, cards) while keeping the program; mark an assumption as wrong, which retires it; export exactly
what the panel shows.

Assumptions (the stored hypotheses) are worded about the step and the interface, never about the person: "the next
step was not evident", not a statement about motivation. Go through every text a person can see about a barrier, a
friction state or a level and correct each that speaks about the person.

## Tests

Unit specs, pure: every question kind on the recorded practice applications; `explainLevel` for every reason and the
ceiling; each timing rule with an injected clock; each feedback effect; what the memory panel shows from a stored
state, and what is left after each kind of forgetting; the capture filter for Synforma's own events.

Browser specs, in the employee workspace on the CRM practice application unless said otherwise:

- each question answered, with a source, and "does not know" where nothing is held;
- preview, Go ahead, Stop in the middle, what the panel says, Undo;
- typing into a field while Synforma is acting: Synforma stops, and the person's text is what the field holds;
- a field the person filled before an assist is left alone and reported;
- "Wrong moment" twice, then the next card on that step comes later (move the clock in the page);
- "Too much help", then the level shown and its reason;
- no card while typing;
- the memory panel's counts after two runs; forget one step; forget the program's memory; the stored state after each;
- "Abandon run" during Get It Done stops it;
- a marker string typed into a field appears in no stored event, signal, card, answer or request to the planner
  route (catch the route with a mock);
- with the contract set to "never" for commits, no path in the workspace performs one;
- the new controls by keyboard alone, each with an accessible name.

## Must not change

- The judgment rule and its write guard, except to add part 0.3 to it.
- Approvals, the reader of control names, the planner route.
- The numbers of the observer and the adoption engine.

## Documents

docs/ENGINE.md (the guide: asking, handing over, timing rules, levels, memory; what is and is not stored), the
privacy text in Settings, README where it describes the employee view.
