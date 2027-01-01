# Stage 2: the fleet

Written on 1 January 2027. Follows `swarm.md` (the direction) and `swarm-runtime.core.md` (the runtime, built and
reviewed three times, on `claude/swarm-runtime` and merged into the integration line). Base: the integration line with
the judgment rule merged. (That means through section X of `review/z-judgment-repair.md`: on every form an agent
enters only what the plan binds, a default run has a person in it, and a box on the commit screen is ticked by the
person in the approval.)

## Goal

A person has several programs, each a plan for one application. Applications change under plans: a vendor renames a
button or moves a field to a tab. Today nothing says so until a run stumbles, and only one program can exist at a
time.

After this stage:

- there is a page with every program, and any of them opens in Mission Control;
- **Verify all** sends one agent per application to discover it again, at the same time, each in a frame of its own,
  and checks every plan against what was found: each planned control found as planned, found under another name,
  found on another screen of the form, or not found;
- what a check finds is evidence: a control that is not found stops autonomy for its step, in every kind of run, and
  the person is told why;
- **Set up applications** does discovery, planning and the first check for several applications at once;
- the person sees the agents while they work, what each spent and what was refused, and a comparison of two stored
  runs that states times and counts and nothing else.

Everything works with no model keys. No agent of a swarm submits anything.

## 1. A plan is checked against a fresh map, not performed

`lib/synforma/engine/plan-check.ts`, pure:

```ts
export type ControlStatus = "found" | "renamed" | "moved" | "missing" | "not_checked";

export interface ActionCheck {
  stepId: string;
  /** Index of the action in its step. */
  index: number;
  kind: ActionKind;
  /** What the plan expects: as planned. */
  planned: { name?: string; role?: string };
  status: ControlStatus;
  /** What was found, when something was. */
  live?: { name: string; role?: string; stateLabel: string; route: string };
  /** Why, in the words the grounding gives. */
  reasons: string[];
}

export interface PlanCheck {
  programId: string;
  workflowId: string;
  workflowVersion?: number;
  checkedAt: number;
  /** One text for the application as it was seen: the fresh states' fingerprints, in order, hashed. */
  seen: string;
  actions: ActionCheck[];
  /** The worst status of a step's actions, in the order found < renamed < moved < missing. */
  steps: { stepId: string; status: ControlStatus }[];
  counts: Record<ControlStatus, number>;
}

export function checkPlan(input: { programId: string; workflow: Workflow; states: DiscoveredState[]; checkedAt: number }): PlanCheck;
```

- Every action of the plan that has a control is checked: a fill, a choice, a tick, a click, an opening, and the
  commit control. A navigation is `found` when a fresh state has its route, else `missing`. A wait is `not_checked`.
- The states to look in are the fresh states with the step's route. A state's id changes when a control is renamed,
  so the step's own screen is found by its place in the form's chain of states, not by id.
- A control is looked for exactly as a run would look for it. Since the judgment rule's fourth round (its section
  V, point 2) a run finds the field for an entry in the runner (`findField` in `lib/synforma/engine/runner.ts`) and
  the driver enters only into that element; for a click the driver resolves the control (`IframeDriver.resolve`).
  The check says "found" exactly when a run would act on the control: build it on those two as they are, or take
  the order they share out into one pure function over a page model that the runner, the driver and the check all
  use, without changing what either finds (show it with the existing specs and a comparison over the recorded
  applications).
- `found`: by its key, on the step's own screen. `renamed`: on the step's own screen by evidence
  (`groundedByEvidence`), under another name. `moved`: found, by key or by evidence, on another state of the same
  route (behind a tab, on another step of the form). `missing`: anything else, a match by role alone included.
- The check never says more than the map can carry: when discovery stopped before it was exhausted, or the route
  was never reached, the actions there are `not_checked` with the reason, not `missing`.

## 2. Frames in the background

- `IframeDriver` gains `background?: boolean`. With it the driver takes no real focus and does not scroll: no
  `focus()`, `blur()` or `scrollIntoView()`; around typing it dispatches the focus events an application listens
  for. Without it nothing changes. `goto(url, { fresh: true })` loads again also when the frame already shows the
  address.
- `lib/synforma/interaction/frame-pool.ts`: a `FrameProvider` for the runtime. It appends same-origin iframes to a
  host element it is given, sized like the main target frame, laid out and out of the way (never `display: none`,
  never zero size: the snapshot counts only what has a box), with `aria-hidden`, `inert`, `tabindex="-1"` and a
  title. It gives each creation 15 seconds and fails it after that, never returns a frame twice, and removes a frame
  on `dispose`.
- While a swarm runs, focus that lands in a pool frame is put back where it was.
- A driver for an agent refuses, before the click, every control the snapshot marks as a commit, and every switch
  outside a form (it takes effect at once in every frame of that application). Discovery already leaves both alone;
  this is a second barrier for code that may come later.

## 3. The agents

`lib/synforma/swarm/fleet.ts`, on the runtime as it is:

- **The coordinator** (role `coordinator`) groups the programs by application and spawns one explorer for each, with a
  budget from `planHandoff`: the estimate for an application is the number of actions its last discovery performed,
  or 150. What cannot be given goes to the backlog and is done when an agent has ended. It joins in the order it
  spawned and puts the results together in the order of the programs.
- **An explorer** (role `explorer`) takes a frame, runs the existing `explore()` in it with a background driver, and
  charges one step for every action before it is performed: when `ctx.step` refuses, the action is not performed
  and discovery ends there as "budget". It passes its signal to `explore()`. Then, without a frame, it checks every
  program of its application with `checkPlan` and puts each action's status on the board:
  `observe("<programId>/<stepId>/<index>", "<status> <live name>")`.
- **Setting up** an application is the same agent with one more part between the two: it plans the application's
  default objective with the planner the settings name (the rules without a key), stores nothing itself, and returns
  the program for the caller to store.
- Depth stays at two in this stage. The runtime's deeper trees are for the stage that splits a large application.
- One agent at a time (`concurrency: 1`) gives the same checks, only later. That is the single path, and the
  comparison's other side.

## 4. What a check leaves behind

- **The store** keeps, per program, the last five checks (`verifications`), the last three swarm records, and the
  agents' events in batches (at most 2,000, written at most once a second; never through `addEvent`, which rewrites
  the whole store). All of it is in `empty`, `partialize`, `exportJSON`, import and `deleteProgram`, read through a
  schema when it comes from outside.
- **Claims** (`claimsFromProgram`), from the newest check of a program:
  - `renamed`: the claim a run makes when it meets a renamed control (`is_now_named`), with the check as its source;
  - `moved`: `is_now_on`, the state it was found on;
  - `missing`: subject `step:<id>`, predicate `control_missing`, status `contested`, naming the control and when it
    was looked for;
  - a conflict on the board (two agents saw different things about one control): `contested` too, with both.
- **Trust** (`stepTrust`) also reads claims whose subject is the step. A contested one stops the step, as a
  contested claim about a requirement does today, in Mission Control's run, a single step, Get It Done and the
  simulated users. The stop says what was not found and when, and offers to discover and plan again.
- (1 January, after the ensemble's wiring was reviewed.) A stop that a caller has to ask for is not a stop: the
  wiring's first review found the employee guide's two ways of running going past a contested step, because they
  ran without the trust policy. Its repair builds one function through which everything runs a program's workflow
  and which derives the stops from the program's claims. The fleet adds its claims to what that function reads and
  adds no stop of its own in any caller. Build on that function as the wiring left it; if this stage is started
  before it is merged, say so and stop.
- A check that finds everything retires the `control_missing` claims of an earlier one.
- A program's check is **out of date** when the plan changed after it or the application was discovered again; the
  page says so, and an out-of-date check stops nothing.

## 5. Any program opens in Mission Control

- The page sets the active program and Mission Control connects to that program's application, as it already does
  after a reload. Mission Control's target stays locked while its program exists; "Start over" removes the active
  program only, with its checks and records.
- A program is named by its application and its objective's title wherever programs are listed.

## 6. The page

`/programs`, in the product's navigation:

- **The list.** Per program: application, title, number of steps, the newest check in words ("Checked today 04:10:
  all 14 controls found", "2 renamed, 1 moved", "1 not found: step 3", "Not checked yet", "Out of date"), Open,
  Verify, Remove.
- **Verify all** and **Set up applications** (the practice applications that have no program yet, each with its
  default objective; the person chooses which).
- **The agents, while they work and afterwards:** a nested list, one entry per agent: what it is for, its
  application, its state in words (working, waiting for a frame, done, stopped and why), steps spent of its budget,
  the time it waited for a frame. Refusals with their reasons. Conflicts. A Stop for the whole run and for one agent.
- **A program's check:** a table of its steps and controls: as planned, as found, the status in words. What changed
  is listed first.
- **Two runs side by side:** the newest run with several agents and the newest with one, when both covered the same
  programs on the same interface versions, both ran to the end and the tab was visible throughout: time taken,
  actions performed, frames used, each with its date. Otherwise the reason they cannot be compared. "Measure one at
  a time" runs the other side. No percentage, no "faster", no claim beyond the two runs.
- The nested list is a real list, every state is in words as well as colour, every control works by keyboard and
  has a name, and what changes by itself is announced.

## Tests

Unit:

- `checkPlan` on recorded states of the five practice applications in both interface versions (record the second
  version as the first was recorded, `verify/fixtures/discovered/<target>.v2.json`): a plan made on the first
  version against the second gives exactly the renamed and moved controls that the applications' own label tables
  name, and nothing `missing`; against its own version everything is `found`. A plan with a control that exists
  nowhere gives `missing`. A route discovery did not reach gives `not_checked`.
- The shared resolving function against `IframeDriver.resolve` as it was, over every field and action of the
  recorded states: the same answers.
- The fleet on fake frames and a fake application: the same checks with one frame and with four, in 50 seeded
  orders; budgets, refusals, the backlog; a frame that cannot be made; an explorer that is stopped returns what it
  has; no action performed after `ctx.step` refused; the commit control and a switch outside a form never activated,
  also when the explorer is told to.
- Claims from a check, the retiring of old ones, an out-of-date check; `stepTrust` with a contested step claim in
  every caller.
- The store's new slices: the limits, export, import of a wrong shape, `deleteProgram`.

Browser:

- Set up the five practice applications at once; each program opens in Mission Control and its default run
  completes with a person playing their part.
- Verify all on the first interface version: everything found. Switch one application to the second version,
  verify: its renamed and moved controls are listed, the others are unchanged. A program whose plan names a control
  that is not there: its step is stopped in a whole-workflow run with the reason, and discovering and planning again
  clears it.
- Nothing was written to any application by a verify: each application's stored records and interface version are
  what they were.
- Focus stays in a text box of the page while the agents work. One frame is left when they have ended.
- One at a time, then several: both end, the comparison shows both with their dates. Print the times; never assert
  that one is smaller.
- Stop during a run: the agents end as stopped, the frames are gone, what was checked so far is kept and marked.

## Must not change

- `explore()` and a run's way of finding a control, for every existing caller.
- What a plan is, and what a run does, while no check has found anything missing.
- The runtime's rules (`swarm-runtime.core.md`).
- The engine stays free of the practice applications' names; the practice applications import nothing from it.

## Documents

docs/ENGINE.md (the plan check, the fleet, what a check leaves behind), docs/ARCHITECTURE.md (frames in the
background; the new page), docs/OPERATIONS.md (the specs; what a hidden tab does to timers and why a run in one is
marked as not comparable), README.
