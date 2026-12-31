# Stage 1: the planning ensemble, core

Written again on 31 December after the first core and its brief were lost with the machine. Base: branch
`claude/model-mesh` (a model per planner job, named open-model endpoints).

## Goal

Today one reader plans: the rules, or the rules with one model's answer laid over them. The ensemble puts several
readers side by side for the two jobs that decide what a run does: reading the objective, and mapping requirements to
fields. Each reader answers alone. One table holds what each said about each item. Where they agree, the answer is
used. Where they disagree, nothing is chosen for the person: the disagreement is reported so that a person can rule,
and the rules' own plan stands until then.

This stage builds the core as a pure module, `lib/synforma/ensemble/`. Nothing in the application imports it yet. A
later stage wires it to the server route, turns disputes into contested claims and adds the panel in Mission Control.

## What it is not

- **No vote.** Two readers against one is a dispute, not a decision. A majority of at most five readers proves nothing.
- **No debate.** One round: no reader sees another's answer, and no reader is asked twice about the same job.
- **No more automation.** Nothing a reader says can raise a step's mode above what the rules give, move a judgment
  requirement without a person, or touch the commit step.
- **Not a network client.** The core never fetches. It is handed one function that asks one member one job.

## Members

In this order:

| Id | What it is | Speaks about |
|---|---|---|
| `rules` | `HeuristicPlanner` as it is | everything |
| `rules:names` | the rules reading field names only | mappings |
| `rules:options` | the rules reading offered options only | mappings |
| `model:<provider>/<model>` | one configured model, asked through the injected call. `model:<provider>` when the status names no model | everything |
| `decision` | the decision model, when a `Decider` is given | mappings and judgment, in the mapping job |

- Models come from `options.models` (`ModelStatus[]`) in the order given. An entry with `configured: false`, or whose
  provider stands for the rules (`plannerKindOf(provider) === "heuristic"`), is not a member. A second entry with the
  same id is ignored.
- `maxMembers` counts models only. Models beyond it are members that are never asked (`dropped`, `"budget: members"`).

## Positions

A member names a field; the table compares positions. `positionOf(state, field)` is `<state.route>::<key>`.

- Two states with the same route show the same form: the same key on both is one position.
- Rows of one field are one position: on one route, fields whose names are equal after a trailing row marker is
  removed (`(line 2)`, `(row 3)`, `(item 4)`, any case, any number) share the position of the field without a marker,
  or of the lowest number when none is without. "Quantity" and "Quantity (line 2)" are one position.
- `positionLabel(position, states)` gives the words for a person: the field's name without marker, then " on ", then
  the state's label.

## The injected call

```ts
export type MemberReply =
  | { ok: true; result: unknown; meta?: unknown }
  | { ok: false; error: string; meta?: unknown };

export type MemberCall = (
  member: { id: string; provider: string; model?: string },
  request: PlannerRequest,
  signal: AbortSignal,
) => Promise<MemberReply>;
```

- `request` is the protocol's own request for the job. For `mapFields` it is built exactly as `RemotePlanner` builds
  it (states that have fields; the same projection of a field). Every model gets the same request: no member's answer
  is in another member's request.
- `result` is validated by the core against the protocol schema of the job (`ParsedObjectiveSchema`,
  `FieldMappingSchema`). The core trusts nothing else about a reply: it may be any value, may throw, may never settle.
- `meta` is read with `PlannerCallMetaSchema` (lenient), for the call record and the token count.
- `error` is copied into a record only when it is one of the route's own error texts (`ROUTE_ERRORS` in
  `planner/remote.ts`; export that list from there, changing nothing else in the file).

## Budget

```ts
export interface EnsembleBudget {
  maxMembers: number; maxRounds: number; maxDepth: number;
  maxCalls: number; maxTokens: number; maxWallClockMs: number;
}
export const DEFAULT_ENSEMBLE_BUDGET: EnsembleBudget = {
  maxMembers: 5, maxRounds: 1, maxDepth: 1, maxCalls: 10, maxTokens: 60_000,
  maxWallClockMs: 2 * REMOTE_DEADLINE_MS + 4_000,
};
```

- `options.budget` overrides single values. `maxRounds` and `maxDepth` other than 1, a value that is not a whole
  number, and a negative value throw a `RangeError` in the constructor. They exist so that the page can show them and
  a later stage can raise them.
- **Calls.** Who is asked is decided before a job's calls go out, in member order. A call beyond `maxCalls` (counted
  over both jobs) is not made: `dropped`, `"budget: calls"`.
- **Tokens.** A call's tokens are `inputTokens + outputTokens` from its meta when both are reported, else
  `ceil(chars(JSON.stringify(request)) / 4) + ceil(chars(JSON.stringify(result ?? "")) / 4)`. A job starts no model
  call when the tokens used so far are at or above `maxTokens`: `dropped`, `"budget: tokens"`.
- **Time.** The time counted is the time spent waiting for members, added over both jobs (discovery lies between the
  jobs and does not count). A job's deadline is the smaller of `options.callDeadlineMs` (default `REMOTE_DEADLINE_MS`)
  and what is left of `maxWallClockMs`. With nothing left, no model is asked: `dropped`, `"budget: time"`.
- **A call that has not settled at the job's deadline is abandoned**: its signal is aborted, the member is `failed`
  with `"no answer in time"`, and the job goes on with the members that answered. A reply that arrives later changes
  nothing and is recorded nowhere. No call, however it behaves, may keep a job from returning.
- The models of one job are asked at the same time.
- A failure in one job says nothing about the next: each job asks every member the budget allows. A member that
  answered the first job keeps those answers in the table whatever happens to it later.
- `options.now` (default `Date.now`) is the only clock. No randomness.

A job that `options.jobs` gives to the rules (`jobs[task].configured === false`) is asked of no model: `not_asked`,
`"job left to the rules"`. The rule readers still answer.

## The objective job

`parseObjective(input)`. Base: the rules' own parse. Each model's validated answer is laid over it as follows.

1. **The requirement list.**
   - The rules found requirements: the list is theirs, with ids, wording and expectations unchanged. A model's list is
     aligned to it: by position when it has the same length; otherwise by text, one to one, best pair first, a pair
     needing `similarity(a.text, b.text) >= 0.6` (`interaction/text.ts`). Only aligned requirements count.
   - The rules found none: the list is the first answering model's, then each requirement of a later model that
     aligns with none already in the list (same 0.6). Ids are renumbered `r1…` in list order, keywords are computed
     again with `keywordsOf`, wording and expectation are the first member's that has the requirement.
2. **Judgment**, one item `judgment:<id>` per requirement. A member answers only by flagging: `rules` when the rules
   flag it (their own flag, or `needsJudgment` over the text and the field hint), a model when its aligned
   requirement says so. Nobody answers "no". The requirement is a judgment requirement when at least one member flags
   it. Outcome `agreed` (two or more), `single` (one) or `silent` (none); never `disputed`.
3. **Constraints**, one item `constraint:<n>` per distinct constraint, numbered from 1 in order of first appearance:
   the rules' first, then each model's in member order. Two constraints are the same when their similarity is at
   least 0.6. A constraint is *stated* when the rules listed it, or at least 60% of its keywords (`keywordsOf`) are
   among the keywords of the objective text. A stated constraint is in the result (the rules' wording when they have
   it, else the first member's), outcome `agreed` or `single`. One that is not stated is left out, outcome `rejected`,
   note `"not stated in the objective"`, and stays in the table with who proposed it.
4. **Wording.** Title, population, target behaviour and success definition: the first answering model's value that is
   not empty, else the rules'. Object hints and entry hints: the rules' when they have any, else the first answering
   model's. Confidence: the largest.
5. With no answering model the result is the rules' own parse, value for value.

## The mapping job

`inferWorkflow(input)`. The parsed objective in the request is the one the objective job returned.

**What each member says about requirement `r`** (field requirements only). An answer is *counted* when its member is
confident; one that is not counted is listed in the table and decides nothing.

| Member | Answer | Counted when |
|---|---|---|
| `rules` | the position of the field that the rules' own plan fills for `r` (their plan from the input as it is, on a graph of its own) | `requirementFieldScore(r, field) >= 0.5`. For a judgment requirement: always |
| `rules:names` | the position of the field whose name is most similar to the hint (`r.expectation?.fieldHint ?? r.text`), by `similarity(hint, field.name)` alone | the best is at least 0.6 and no other position comes within 0.1 of it |
| `rules:options` | the position with a field that offers one of `r`'s accepted values (same text, any case) | `r` has accepted values and exactly one position offers one |
| `model:…` | the first mapping it gives for `r` that names a state and a field that exist | its confidence is at least 0.5 |
| `decision` | the field the decision model chose (`decidePlan` on a copy of the input, which asks only where the rules are weak) | the choice was accepted (`ACCEPT_PROBABILITY`) |

`decision` also flags judgment (`JUDGMENT_PROBABILITY`); its flags join the `judgment:<id>` items and are only ever
added.

**Outcome of `mapping:<id>`**, from the counted answers:

- none: `silent`. The rules' plan stands as it is.
- all name one position: `agreed` (two or more members) or `single` (one).
- otherwise: `disputed`.

**What is in force.**

- `agreed` or `single` at the position where the rules' plan already has it: nothing changes.
- `agreed` or `single` somewhere else: the position is applied as a field hint, the way `applyMappings` does it, and
  the rules plan again. If that plan does not put `r` at the position, the hint is dropped, note
  `"the plan could not place it there"`.
- `disputed`: nothing is applied. The dispute is reported (below), and the rules' plan stands for `r`.
- If the hints together make another form win, so that a judgment requirement leaves the screen the rules' plan had
  it on, every hint is given up (the guard `RemotePlanner` has today), each such item with note
  `"given up: it would move a judgment requirement"`.
- A judgment requirement never moves without a ruling: because the rules' answer always counts for it, any other
  counted position makes a dispute.

**Rulings.** `options.rulings` holds what a person decided earlier:

```ts
export interface Ruling {
  itemId: string;
  /** The position chosen, or null: none of these, I do this myself. */
  answer: string | null;
  /** Every position that was on offer when the person ruled. */
  among: string[];
  by: string;
  at: number;
}
```

A ruling fits a disputed item when the ids are equal and `among` holds exactly the positions now on offer (any
order). A ruling that fits settles the item: outcome `ruled`, the chosen position applied like an agreed one, also for
a judgment requirement. With `answer: null` nothing is applied and the requirement becomes a judgment requirement.
A ruling that does not fit is not applied and is listed in `rulingsIgnored`. The newest fitting ruling for an item
counts.

**Step modes**, after the final plan is built by the rules:

1. The ceiling, as today: a step that is not the commit step never automates more than the rules' own plan gives the
   step with the same screen and index, and keeps that step's judgment flag.
2. A model's `stepModes` entry for a state applies to the first step on that state's screen that is not a commit
   step, as today. One item `mode:<step id>` per step that received at least one proposal. The answers are the
   ceiling (member `rules`) and each proposal. The mode with the least automation is in force: outcome `agreed` when
   all are equal, else `cautious`. The rationale of a lowered step is the first proposing member's, followed by
   `" (language model)"`.
3. The commit step is never changed and has no item.
4. The step nodes of `input.graph` show the modes and judgment flags that hold in the end (`annotateNode`), as
   `RemotePlanner` does.

## What the planner reports

```ts
export type EnsembleJob = "parseObjective" | "mapFields";
export type MemberStatus = "answered" | "failed" | "dropped" | "not_asked";
export type MemberReason =
  | "no answer in time" | "call failed" | "answer did not match the schema"
  | "budget: members" | "budget: calls" | "budget: tokens" | "budget: time"
  | "job left to the rules"
  | string; // one of the route's own error texts

export interface MemberReport {
  id: string;
  kind: "rules" | "model" | "decision";
  provider?: string;
  model?: string;
  jobs: Partial<Record<EnsembleJob, { status: MemberStatus; reason?: MemberReason; latencyMs?: number; tokens?: number }>>;
}

export type ItemOutcome = "agreed" | "single" | "disputed" | "ruled" | "silent" | "rejected" | "cautious";

export interface ItemAnswer { member: string; answer: string; confidence?: number; counted: boolean }

export interface EnsembleItem {
  id: string;
  kind: "judgment" | "constraint" | "mapping" | "mode";
  job: EnsembleJob;
  /** The requirement id, the step id, or the constraint's text. */
  subject: string;
  answers: ItemAnswer[];
  outcome: ItemOutcome;
  /** The answer in force, when one is. */
  applied?: string;
  note?: string;
}

export interface Dispute {
  itemId: string;
  requirementId: string;
  /** Every counted position, with words for a person and the members behind it. */
  options: { answer: string; label: string; members: string[] }[];
  /** Where the rules' plan has the requirement now, if anywhere. */
  inForce?: string;
}

export interface EnsembleReport {
  members: MemberReport[];
  items: EnsembleItem[];
  disputes: Dispute[];
  rulingsApplied: string[];
  rulingsIgnored: string[];
  budget: { limit: EnsembleBudget; calls: number; tokens: number; waitedMs: number };
}

export interface EnsembleOptions {
  models: ModelStatus[];
  call: MemberCall;
  jobs?: PlannerJobs;
  decider?: Decider | null;
  rulings?: Ruling[];
  budget?: Partial<EnsembleBudget>;
  callDeadlineMs?: number;
  now?: () => number;
}

export class EnsemblePlanner implements Planner {
  readonly kind: "ensemble";
  constructor(options: EnsembleOptions);
  // parseObjective, inferWorkflow, diagnose, composeAssistance, takeCalls, kindFor, onWait
  /** The report of the jobs done so far, as a copy. */
  takeEnsemble(): EnsembleReport;
}
```

- Everything above is exported from `lib/synforma/ensemble/index.ts`, with `positionOf` and `positionLabel`.
- Answers of a `judgment` item are `"judgment"`; of a `mapping` item, positions; of a `mode` item, `"guide"`,
  `"assist"` or `"act"`; of a `constraint` item, the member's own wording.
- `takeCalls()` gives one `PlannerCallRecord` per model call that was made, as `RemotePlanner` does, with
  `fallbackReason` set to the member's reason when its answer could not be used. Nothing is recorded for the rule
  readers or the decision model.
- `onWait` is called with `{ kind: "ensemble", task, since, deadlineMs }` when a job's model calls go out, and with
  null when the job has them back or gives up on them. It is not called for a job that asks no model.
- `kindFor(task)`: `"ensemble"` for the objective job when the result differs from the rules' own parse; for the
  mapping job when the steps differ from the rules' own plan, or an item of that job is `disputed` or `ruled`;
  otherwise `"heuristic"`. Before a job has run: `"ensemble"` when at least one model would be asked for it. The
  other two jobs are the rules' in this stage, and `kindFor` says so.
- `"ensemble"` joins `PlannerKind` in `lib/synforma/types.ts`. Make the smallest change elsewhere that this type
  needs to compile (a label where every kind has one). `createPlanner` does not build an ensemble yet.
- The report is the program's own data, like the parsed objective. It holds model and provider names as the status
  gives them and nothing else about a model: no key, no address. It never holds a request or a reply.

## Properties that must hold

1. **Nothing rises.** For every input and every reply: no step automates more than in the rules' own plan; the
   commit step is the rules'; a judgment flag the rules set is still set.
2. **Nothing is chosen in a dispute.** A requirement whose item is `disputed` is where the rules' plan has it.
3. **Every difference has an item.** Wherever the ensemble's plan or parse differs from the rules' own, an item says
   what is in force and who said it. Without models, decider and rulings, the parse is the rules' own, and the plan
   differs only where a rule reader's `single` or `agreed` answer was applied.
4. **A member is a guest.** A reply of any shape, size or timing, a throw, or a call that never settles ends as that
   member's failure and nothing else. The budget is never exceeded.
5. **Independence and order.** The same input and the same replies give the same report and the same plan, whatever
   order the replies arrive in.
6. **Copies.** What `takeEnsemble` and `takeCalls` return can be changed by the caller without changing the planner.

## Tests

`verify/ensemble.spec.ts`, in the style of `verify/remote-planner.spec.ts` (plain functions, a `check` counter, the
closing line the unit runner looks for). A case for every rule above and every property, with:

- members that agree, disagree, stay silent, answer weakly, name a field that does not exist, name the same form
  through another state, and name another row of the same field;
- replies that throw, never settle, arrive after the deadline, do not match the schema, carry a huge text, carry
  `__proto__`, and report no tokens;
- each budget limit reached exactly and exceeded by one;
- rulings that fit, that no longer fit, with `answer: null`, two for one item, and one for a judgment requirement;
- the five practice applications as discovery recorded them, under `verify/fixtures/discovered/<target id>.json`
  (written by the agent before you; `verify/fixtures/discovered.ts` loads them): for each default objective, the plan
  without models, the disputes the three rule readers have among themselves, and every difference to the rules' own
  plan. These are measurements; report the numbers.

## Must not change

- `HeuristicPlanner`, `RemotePlanner` and the route behave as before. `remote.ts` gains exports only.
- No file under `app/`, `components/` or `lib/synforma/store/` changes, except for a label that the new kind needs to
  compile.
- No new dependency.

## For the stage after this one

Decided already, so that the core does not paint over them: the server names the participating models in
`PLANNER_ENSEMBLE` (a list, or off, which is the default); the route accepts a `member` only for those; a vendor's
rate limit concerns one member, the route's own limits concern all; disputes become contested claims and a contested
claim stops autonomy for that step; a ruling is stored with the program and passed back in `options.rulings`; the
waiting line in Mission Control is fed by `onWait`; the activity table counts one mapping call per model.
