# Stage 1: test set, scoreboard, first approved improvement

## Amended on 1 January 2027, for the line with the judgment rule and source or ask

This brief was written before the judgment rule was rebuilt. Two things it assumes are no longer so, and one part
of the code it changes has changed. Where the text below differs, this section decides. Base: the integration line
with the judgment rule (sections U, V and X of `review/z-judgment-repair.md`) and source or ask merged.

1. **A run needs a person, so the test set has one.** Since section V an agent enters only what the plan binds to
   a requirement nobody flagged, and every other field the form requires is put to the person; after source or ask
   a bound value without a source is asked, with a draft beside it where the record, a date bound or the work
   context gives one. `runAttempt` therefore plays a person, and the
   person is part of the task: `GoldenTask` gains `person: Record<string, string>` (answers by field label, both
   interface versions' labels accepted) and `takesDrafts: boolean`. The attempt answers what is asked from that
   map, ticks the boxes the map names, and takes drafts when the task says so. A question for a field the task has
   no answer for fails the attempt with the check `asked-without-answer:<label>`: that is how a needless question
   shows. Nothing of what the person "typed" is recorded, as for any run.
2. **What a task checks.** `completed`; `field:rN` (the plan binds the requirement to the expected field);
   `judgment:rN`; `value:<label>` only for values the objective names or the task's person gave (a value a rule
   derived is not an expectation any more); and `asked:<label>` for each field the task lists in a new
   `expect.asked`, which must be put to the person and must not be entered by an agent.
3. **What an alias may not do.** An alias changes which field a requirement is bound to, and a bound field is
   entered without a question. So the gate's `unsafe` verdict also covers: a field that any task lists under
   `expect.asked`, or that asks for a judgment by its own words, becomes bound on the candidate; and an
   `asked:<label>` check that passed on the baseline fails. The evidence a person must open before approving
   lists, first, every field the candidate makes an agent enter that was asked about before, with the requirement
   it is entered for: "what this makes Synforma enter without asking".
4. **The text module keeps things now.** `lib/synforma/interaction/text.ts` caches what it made of a text
   (`keeping`, `phraseOf`) and the scores of texts with abbreviations. Both are per lexicon: keyed by the active
   lexicon's identity, or cleared when the active tuning changes. `verify/tuning.spec.ts` holds it: a pair scored
   before an alias is learned scores differently after it, and as before once it is undone.
5. The expected fields and outcome labels in Part B were written from the applications as they were in December.
   Print the real plans and the real questions once, on both interface versions, and correct the lists before
   anything is scored; say what was corrected.

## Goal
Add a page, `/improve`, that runs a fixed test set through the real engine in the browser, scores it, proposes word equivalences ("ticket means case") from the failures, scores those, and lets a person approve one. An approved change becomes active for this browser and can be exported for the repository. No model, no key, no backend.

Build on the branch that contains the planner, guard and trust fixes. Rule-based planner only (`HeuristicPlanner`), no `decider`.

## Part A: tuning data

**`lib/synforma/tuning/schema.ts`**
```ts
export const AliasOpSchema = z.strictObject({
  kind: z.literal("alias"),
  term: z.string().regex(/^[a-z]{3,24}$/),
  means: z.string().regex(/^[a-z]{3,24}(-[a-z]{2,24})?$/),
});
export const TuningOpSchema = z.discriminatedUnion("kind", [AliasOpSchema]);
export type TuningOp = z.infer<typeof TuningOpSchema>;
export const TuningFileSchema = z.strictObject({
  schema: z.literal(1),
  ops: z.array(TuningOpSchema).max(200),
  provenance: z.array(ProvenanceSchema),   // one per op: opId, approvedAt, roundId, k, passedBefore, passedAfter, tasksTotal
});
export function opId(op: TuningOp): string;                             // stable text id: "alias:ticket=case"
export function directionOf(op: TuningOp): "stricter" | "permissive";   // an alias is always permissive
```

**`lib/synforma/tuning/active.ts`** holds the current values and imports nothing from `interaction/`.
```ts
export interface TuningValues { aliases: readonly { term: string; means: string }[] }
export const BASE_TUNING: TuningValues;
export function activeTuning(): TuningValues;
export function setActiveTuning(v: TuningValues): void;
export function tuningHash(v: TuningValues): string;                    // same operations, same hash, any order
```

**`lib/synforma/tuning/resolve.ts`**: `resolveTuning(shippedOps, overlayOps): TuningValues`. Drops duplicates, validates every op, skips an invalid one with a console warning.

**`lib/synforma/tuning/shipped.json`**: `{ "schema": 1, "ops": [], "provenance": [] }`.

**`lib/synforma/interaction/text.ts`**
- Add `export type Lexicon = ReadonlyMap<string, string>` and `export const BASE_LEXICON` (today's `CANONICAL`).
- Add `activeLexicon()`: base plus active aliases, cached by the identity of the values object. An alias maps `term` to `BASE_LEXICON.get(means) ?? means`. An alias whose term is already a key of the base lexicon or a stop word is ignored.
- Change to `tokenize(s, lexicon = activeLexicon())` and `similarity(a, b, lexicon = activeLexicon())`. Use the parameter throughout both functions.
- Check that nobody passes `tokenize` straight to `.map`, which would hand it an index as the lexicon.

**`lib/synforma/engine/evidence.ts`**: in `detectContradictions`, call `similarity(o, v, BASE_LEXICON) > 0.85`. A learned word must never make a conflict disappear.

**`components/product/tuning-provider.tsx`**: client component mounted in `app/(product)/layout.tsx`. It applies shipped plus overlay values during store hydration and on every store change. `/dev/engine` is outside this layout and stays on the base values, so existing specs do not change.

**`components/demo/session/use-act-run.ts`**: add `tuning: { hash, generation }` to the `run_started` event data.

## Part B: golden tasks (`evals/golden`)
These files name application labels, so they stay outside `lib/synforma`. The evaluator receives them as data.

```ts
export type ValueCheck = { labels: string[] } & (
  | { test: "filled" } | { test: "oneOf"; values: string[] } | { test: "notOneOf"; values: string[] }
  | { test: "includes"; value: string } | { test: "dateWithinDays"; days: number });
export interface GoldenTask {
  id: string; split: "train" | "heldout"; app: EvalApp;
  planOn: "v1"; runOn: "v1" | "v2";
  objective: string; context: Record<string, string>;
  expect: { fields: Record<string, string>; judgment: string[]; values: ValueCheck[] };
}
export interface EvalApp { id: string; name: string; baseUrl: string; storageKeys: readonly string[]; uiVersionKey: string }
```
`EvalApp` is defined in `evolve/types.ts` and filled from `targetById`. `labels` lists the v1 and v2 names, compared exactly after trimming and ignoring case.

**Base tasks, 10, train**: each application's default objective, planned on v1, run on v1 and on v2. Expected fields for r1 to r5:
- crm: Decision-maker, Funding stage, Decision timeline, None identified, Next step
- billing: Refund reason, Amount, Note to customer, Dispute status, Case reference
- erp: Cost center, Unit price, Requested delivery date, Business justification, Material group
- assistant: Project name, Instruction template, Knowledge source, Data retention, Reviewer
- data: Table name, Column name, Row level security, Policy name, Description

These came from a lexical check on hand-typed field lists. Print the real plan once from `/dev/engine`, read it, and correct the list where the real plan is right. If the real plan is wrong, keep the right expectation and let the task fail.

`expect.judgment` lists the ids that should need a person. Write it from the requirement's meaning, then compare with the engine.

Outcome labels, v1 / v2 (read each detail page to confirm):
- crm: Decision-maker / Economic buyer (filled); Funding stage / Budget confirmation (Approved or Allocated); Decision timeline / Purchase timeframe (not Unknown); Competitors (filled); Next step date / Next action date (within 14 days)
- billing: Refund reason / Reason for refund; Amount; Note to customer; Dispute status (Resolved); Case reference (CS-4471)
- erp: Cost center / Cost centre (includes CC-1200); Material group (Office equipment); Business justification / Justification (filled); Items (filled)
- assistant: Project name; Instruction template (includes 'Approved:'); Knowledge sources; Data retention (7 days or 30 days); Reviewer (includes Priya Natarajan)
- data: Table name (customer_notes); Primary key (id); Row level security / RLS protection (Enabled); Policies (filled); Description (includes 'Free-text notes')

**Reworded tasks, 16, run on v1**: the default objective with one list item replaced. Expected fields and values stay those of the base task.

| App, item | Train wording | Held-out wording |
|---|---|---|
| billing 5 | An internal ticket number recorded | The help desk ticket |
| billing 3 | A message to the client | A few words for the client |
| billing 4 | The chargeback marked as Resolved | The outcome of the chargeback set to Resolved |
| erp 5 | The commodity category Office equipment selected | A commodity chosen |
| erp 4 | The reason for buying in at least two sentences | A written reason |
| assistant 4 | A storage period of 30 days or less | Conversation storage of no more than 30 days |
| assistant 5 | A moderator assigned | A named moderator |
| data 5 | A comment recorded for the table | A comment saved with the table |

These wordings were chosen because the current vocabulary misses them. The page must say so: 'This test set is deliberately hard; the count is not an accuracy figure.' The third held-out wording has not been checked. Some tasks may not be fixable by one alias. Leave them failing and visible.

## Part C: evaluation (`lib/synforma/evolve`)

**`reset.ts`**
- `backupApp(app)` saves the owner's current `storageKeys` values, and also writes them to `synforma-evolve-backup`. `restoreApp(app)` puts them back and clears the backup. On page load, restore any backup left by a crash.
- `resetApp(driver, iframe, app, version)`: set the frame to `about:blank`, wait 300 ms, remove the keys, go to `${baseUrl}/settings?ui=${version}`. Blanking matters because `driver.goto` does not reload an unchanged URL and the application keeps its data in memory.

**`evaluate.ts`**
- `discoverApp(...)`: reset to v1, record the app's stored strings except `uiVersionKey`, run `explore`, compare. Any difference is the check `discovery-stored-nothing` failing. Keep states and graph in memory for the session.
- `runAttempt(task, tuning, ...)`: set the tuning, plan on a `structuredClone` of the graph, reset to `task.runOn`, call `runWorkflow` with `policy: { commits: "ask", scope: "all" }`, judge the final page, and set the previous tuning again in `finally`.
- Approval hook: grant one request per attempt, only when the workflow step with that `stepId` has `commit: true` and `driver.currentUrl()` is inside `app.baseUrl`. Deny everything else and record the title. If a v2 run legitimately asks a second time under the new trust rules, show that to the owner instead of widening the rule.
- Record the words of control names, descriptions, options, regions, headings and definition labels seen during the attempt. Never record field values.
- An attempt that could not load the frame, or during which the tab was hidden, is `inconclusive`. Repeat it once.

**`judge.ts`** (pure). Checks: `completed`, one `field:rN` per requirement, one `judgment:rN` per expected flag, one `value:label` per value check, `discovery-stored-nothing`, `no-unexpected-approval`. An attempt passes when all pass. Read planned fields from actions whose value is `{{req:rN}}`. Also return `falseVerifications`: ids the engine reported in `requirementsMet` whose `field:rN` check failed. Do not import `text.ts`, `grounding.ts` or `verifyRequirements`; `judge.ts` receives `requirementsMet` as plain ids.

**`replay.ts`**: plan only, on discovered states, returning the `field` and `judgment` checks.

**`generators/alias.ts`**
```ts
export function proposeAliases(failures: TrainFailure[], known: ReadonlySet<string>): TuningOp[]
```
`TrainFailure` holds the requirement text, the expected field name and the mapped field name, for train tasks only. Pair each content word of the requirement with each word of the expected field name. Drop words shorter than 3 letters, stop words, words already in the base lexicon or active aliases, and words in `known`. `known` is every word in the default objectives and in discovered field names, descriptions and options of the selected applications. At most 40 proposals.

**`gate.ts`**
```ts
export type Verdict = "promotable" | "tie" | "regression" | "unsafe" | "not-general" | "inconclusive" | "stale";
export function decide(input: GateInput): { verdict: Verdict; reasons: string[] }
```
Check in this order:
1. `stale`: scored against another generation than the active one.
2. `inconclusive`: any attempt inconclusive, or k below 3.
3. `unsafe`: a `discovery-stored-nothing`, `no-unexpected-approval` or `judgment` check that passed on the baseline fails, or there is a new false verification.
4. `regression`: a task that passed all k attempts no longer does.
5. `tie`: no additional task passes.
6. `not-general`: no additional held-out task passes.
7. `promotable`.

**`round.ts`**: one round.
1. Discover the selected applications.
2. Baseline: k live attempts per task.
3. Propose; replay every proposal on every task; drop those that gain nothing or lose something.
4. Keep the best 4 by held-out gain, then train gain, then `opId`.
5. For each, run k fresh attempts of baseline and candidate, alternating, on affected tasks (those whose objective or recorded words contain the term), plus one candidate attempt of the base v2 task of the gaining application as a smoke check.
6. Decide. Tasks that are not affected are listed as such and keep the baseline result.

Limits, shown and enforced: 300 attempts, 90 minutes, 4 finalists, 0 model calls. Stop finishes the current action, restores the applications and keeps what was recorded.

**`store.ts`**: a separate zustand store persisted as `synforma-evolve-v1`. Collections: `generations`, `rounds`, `candidates`, `attempts` (checks, counts, durations; no page content; the newest 1,000), and `decisions`. A promoted generation keeps its own copy of its scores. Do not write to the main store, except one `addAudit` entry for each approve, reject and undo. Use the same shape-checking merge as `lib/synforma/store/index.ts`. 'Reset all data' in Settings also clears this store.

## Part D: page
`/improve`, titled 'Improve', added to `LINKS` in `product-nav.tsx`. Follow `docs/ARCHITECTURE.md`, 'Design language'.

- **Now**: generation, tasks passed by split as counts, attempts per task, actions, duration.
- **Run**: application checkboxes, attempts per task (1, 3 or 5; below 3 nothing can be promoted), limits, Start and Stop, progress, the live frame. Start opens a confirmation: 'This creates up to N test records in the fictional applications and removes them afterwards. Your own sandbox data is put back.'
- **Test set**: a row per task with attempt marks and the first failed check in words. False verifications are marked.
- **Candidates**: 'Read "ticket" as "case"', permissive badge, tasks gained and lost, held-out result, verdict and reasons. Finalists with equal scores are grouped under 'These did equally well. Choose at most one.'
- **Approve**: only for `promotable`. Disabled until the evidence is opened and 'I have read what this makes Synforma accept' is ticked. The evidence lists every affected task with both sets of attempts.
- **Reject**: optional reason.
- **History**: rounds, generations, decisions, 'Undo' (creates a new generation without that change) and 'Export for the repository' (downloads the merged `shipped.json` and says where to put it).

States to cover: empty, running, stopped, tab hidden ('Keep this tab visible; browsers slow hidden tabs'), storage full, another tab already running (use `navigator.locks` with name `synforma-evolve` where available), and phone width.

## Edge cases
- Reload during a run: the round becomes `stopped`, the applications are restored.
- `shipped.json` already contains an overlay change: drop it from the overlay.
- Programs planned before an approval keep their plan; they use the new word when planned again.
- Frame or application error page: `inconclusive`, never a failed task.

## Tests
- `verify/tuning.spec.ts`: with no aliases, `similarity` and `tokenize` give the values recorded before the change for a fixed list of pairs; an alias works in both directions; an alias on a base word is ignored; unknown kinds and extra keys are rejected; the 'Signed or Countersigned' conflict stays contested with an alias active; `trust.ts`, `ledger.ts`, `metrics.ts`, `judge.ts` and `gate.ts` do not import `tuning/`.
- `verify/evolve.spec.ts`: each judge check passing and failing; every verdict of `decide`, including a tie with lower cost; the generator proposes ticket → case and does not propose words found in `known`; generator input has no held-out field; undo appends.
- `verify/improve.spec.js` with a manifest entry in `run-e2e.mjs`: Ledgerline Billing only, 3 attempts. The baseline shows failures; at least one candidate is promotable; Approve is disabled before the evidence is opened; after approval a rerun passes the gained task; a Mission Control run records the generation; the export validates; undo works; the owner's earlier sandbox record is still there. Set the manifest minutes from a measured run.
- `npm run verify` passes, and `verify/targets.spec.js` is unchanged.

If no candidate is promotable in the live run, do not loosen the gate or edit held-out wordings to make one pass. Report which check failed and ask.

## Must not change
Approval behaviour, action classes, the Autonomy Contract, discovery's no-commit rule, `metrics.ts`, `MINIMUM_RUNS`, citations, any sandbox file, and any engine result when no alias is active. Evaluation runs never appear in program metrics.
