# Stage 1: the swarm runtime, core

Written on 1 January 2027. The direction is in `swarm.md`; read it first. Base: branch `claude/model-mesh`.

## Amended on 1 January at 03:45 UTC, from what the three builders and the examiner reported

All four named the same places where this text did not hold together. Each is decided below, mostly the way the
builders built it; where an implementation or a test follows the earlier text, this one decides.

1. **Spent is an agent's own spending.** The accounting sentence counts what ended children used (Budgets).
2. **No waiting for a child while holding or wanting a frame or a lane**, in either order (Frames, misuse).
3. **One order for what agents hold: a frame, then one lane.** Asking for a frame inside a lane, or for a lane
   inside a lane, is misuse, so two agents cannot wait for each other (Lanes).
4. **The grace period counts from the moment an agent was cancelled or its deadline passed**, not from when a late
   timer noticed; and children are abandoned before their parents (Cancelling).
5. **Lanes have events**, so that a person can see who waits for one.
6. **A task that returns something that is not a promise is `done`** with that value.
7. **Frames go to whoever asked first; a frame that cannot be made rejects the agent it was being made for**, if it
   still waits.
8. **What a task can make grow is bounded**: refusals and conflicts listed, observation keys.
9. Smaller points: the reason `"agent limit"` leaves handoff rule 5; the 200 characters of a failure's reason include
   `"failed: "`; a task's context carries the frame's type; a task that never gives up the thread is outside what
   anything here can stop, and the text says so.

## Amended again on 1 January at 04:00 UTC, from the first review round

The reviewers tested the merged winner against the text above. Most of what they found is the earlier amendment not
yet built (lane events, the limits on what is listed, the order of frame and lane, the grace period on the clock).
They also showed where that amendment was still open. Decided here, and written into the sections below:

10. **The clock decides, not the timers.** Whether an agent is in time, abandoned, done or stopped is judged against
    the injected clock at the moment it is looked at, whatever timer did or did not fire. A context call is such a
    moment: a task that keeps calling its context is held to its deadline and its grace period by those calls,
    also when it never lets a timer run (Cancelling).
11. **An agent waits for one thing at a time.** A lane may be asked for only by an agent that holds its frame
    already or has asked for none, and only one lane; a second request for a lane by an agent that holds or waits
    for one is misuse (Lanes).
12. **A wait is an event when it begins, and has an event when it ends without what was waited for** (Frames, Lanes).
13. **A frame is the pool's only once.** A provider that returns a frame the pool already has, or one it disposed
    of, has failed to make one (Frames).
14. **One signal that misbehaves does not stop the others from being told** (Cancelling).
15. Smaller points: `record.cancelled`; a task's result is the task's own and is not copied; limits on depth and
    number of agents; other values remembered per observation key; what `canSpawn` and a charge of nothing answer;
    the handoff's groups are judged one by one and its backlog has no budget set aside.

## Amended a third time on 1 January at 04:45 UTC, from the second review round

All three critical findings of the second round had one cause, a sentence of the amendment above: a parent whose
children had to be abandoned got "one more turn", and that turn broke the promise that a run ends by its deadline
plus the grace period. The repair bounded the turn. This amendment takes it away:

16. **A deeper agent's grace period is shorter than its parent's.** So when a task that will not end is abandoned,
    its parent still has time of its own to take the answer and settle, and so has every agent above it. There is
    no extra turn, and the bound on `run` is strict (Cancelling).
17. **Every call looks at the clock and lets what is due happen first, for every agent**: the questions
    (`remaining`, `canSpawn`) and the swarm's own `record`, `observations` and `cancel` too. A record never shows
    an agent running that the clock has ended.
18. **A failure that came first stays a failure.** An agent whose task threw is `failed` with its message, also when
    its deadline passes while its children are still ending.
19. Readings of the second repair that stand: the task of an agent that was cancelled before it started is still
    called, with its signal aborted, and one whose agent is already over is not; a charge that names something the
    swarm does not know is refused whole, without an event; `join` knows its handles by identity; an agent whose
    task has returned while a child is still ending is refused with `"ended"`.

## After the third review round, 1 January 05:30 UTC: what was settled

The third round found eleven things, none of them more than minor, and every earlier repair but one small one held.
The repair had to read a few sentences one way or the other. These readings are the text now; nothing in the code
changes with this note.

- **The share of the grace period** is what every sentence about "the grace period" of an agent means; only the root
  has all of `graceMs`. With `graceMs` 0 every share is 0, so the bound stays strict. A parent keeps time of its own
  above a task that hangs only when `graceMs` is at least `maxDepth + 1` and timers are no coarser than one share;
  in a hidden browser tab, where timers fire once a second, that needs a grace period of `maxDepth + 1` seconds.
- **A timer that fires early** waits for the clock, for up to 50 ms in all; when the clock lags further, the timer
  decides, or a clock that stands still would hold a run for ever.
- **Settling exactly at the end** is in time wherever a timer of 0 ms comes at once; where a host delays short
  timers, the strict bound wins. A task that lets no timer run ends at the first look after the end.
- **Order of causes.** In one late look the deadlines are noticed first, then what has to be abandoned. A failure
  stands unless the agent was cancelled before its task threw, and `"no end in time"` replaces whatever cancelled
  the agent.
- **A record** never shows an agent running that the clock has ended at the last look before the answer, the
  callbacks of that look included.
- **A cost is a plain object.** Anything else, and a cost that names something the swarm does not know, is refused
  whole, without an event. Of a thrown value that has no text message only a fixed text is kept. Cuts count code
  units and never leave half a character.
- **`run` with a `wallClockMs` of 0** is a lowered budget, not a bad one: the task starts with its signal aborted
  and the root ends `stopped` with `"budget: time"`.
- **A creation that hangs** holds the agent it was started for, and an agent whose own frame went to the one before
  it counts on what is left in flight. What ends such a wait is the provider's own time limit, which the stage
  after this one gives it.

## Goal

Several agents work at the same time, each on a narrow job, each with a budget that came out of its parent's, and a
person can see at any moment who is doing what, what was refused and why, and stop any of it. This stage builds that
as a pure module, `lib/synforma/swarm/`. Nothing in the application imports it yet, and it knows nothing of pages,
drivers, the store or React. A later stage gives it frames and work.

## What it is not

- **Not a scheduler of work it understands.** The core runs functions. What an agent does in its frame is the
  caller's.
- **Not unbounded.** Every limit is a number given at the start: how many agents, how deep, how many frames, how
  much of each budget. Nothing grows them later.
- **Not a place where results are merged by arrival.** What a parent gets from its children comes in the order it
  spawned them, whatever order they ended in.
- **Not forgiving of loss.** A request to spawn ends as an agent or as a recorded refusal with its reason. An agent
  ends in exactly one final status. Nothing is dropped without a trace.

## Vocabulary

```ts
export type AgentRole = "coordinator" | "explorer" | "verifier" | "planner" | "reader";

/** What a role may do. Fixed: a page can show it, and no task can widen it. */
export const ROLE_PROFILES: Record<AgentRole, { frame: boolean; models: boolean; spawn: boolean }> = {
  coordinator: { frame: false, models: false, spawn: true },
  explorer:    { frame: true,  models: true,  spawn: true },
  verifier:    { frame: true,  models: true,  spawn: false },
  planner:     { frame: false, models: true,  spawn: true },
  reader:      { frame: false, models: true,  spawn: false },
};

export interface AgentBudget { steps: number; modelCalls: number; tokens: number; wallClockMs: number }

export interface SwarmLimits {
  /** Frames in use at once. */
  concurrency: number;
  /** Agents in the whole run, the root included. */
  maxAgents: number;
  /** The largest depth an agent may have. The root has depth 0. */
  maxDepth: number;
  /** The root's budget. */
  budget: AgentBudget;
  /** How long an agent has to end after its signal was aborted, before it is abandoned. */
  graceMs: number;
}
export const DEFAULT_SWARM_LIMITS: SwarmLimits = {
  concurrency: 4, maxAgents: 12, maxDepth: 3,
  budget: { steps: 800, modelCalls: 24, tokens: 60_000, wallClockMs: 120_000 },
  graceMs: 2_000,
};
```

- `options.limits` overrides single values, `budget` value by value. A value that is not a whole number (a safe
  integer), a negative value, a `concurrency`, `maxAgents` or `wallClockMs` below 1, a `maxDepth` above 16, a
  `maxAgents` above 256 and a `concurrency` above 64 throw a `RangeError` in the constructor. A root specification
  that cannot be read rejects `run` before anything is started, and leaves nothing behind.

## Budgets

Three dimensions are **carved**: `steps`, `modelCalls`, `tokens`. One is a **deadline**: `wallClockMs`.

- A child's carved budget is taken out of what its parent has left at the moment of the spawn. When the child has
  ended and all its own children have ended, what it did not spend goes back to the parent.
- A child's deadline is its own `wallClockMs` from its start, and never later than its parent's deadline. Time is
  not taken out of the parent's: parent and child run at the same time.
- `spec.budget` names what the child gets. `steps` must be given. A carved dimension that is not given is the
  parent's remaining amount times `steps / (the parent's remaining steps)`, rounded down (0 when the parent has no
  steps left). `wallClockMs` not given is what is left until the parent's deadline.
- A spawn that asks for more than the parent has left in a carved dimension, or for a value that is not a whole
  number or is negative, is refused with `"budget"`. Nothing throws.
- **Charging.** `ctx.step(label)` charges one step. `ctx.charge({ modelCalls, tokens })` charges those. Each returns
  `false`, charges nothing and records one `budget` event for that agent and dimension (the first time only) when
  what is left does not cover it; an amount that is not a whole number or is negative is refused the same way. A role
  without `models` is refused every `charge` of more than nothing, with the same one event for each dimension it
  named. A charge of nothing (`{}` or zeros) succeeds and records nothing. When `step` returns false the action must
  not be performed.
- When an agent's deadline passes, its signal is aborted with the reason `"budget: time"`, and it is treated as
  cancelled from then on (below).
- `spent` is what an agent charged itself, never what its children did. For every carved dimension and at every
  moment: what an agent has spent itself, plus what its living children hold, plus what its ended children did not
  bring back, plus what it has left, equals its budget. Over the whole run the sum of what all agents spent
  themselves never exceeds the root's budget.

## Spawning

```ts
export interface AgentSpec<R = unknown, F = unknown> {
  role: AgentRole;
  /** What the agent is for, in a few words for a person. Cut to 200 characters. */
  goal: string;
  /** The part of the work it owns, for a person: a route, an application. Cut to 200 characters. */
  area?: string;
  budget: Partial<AgentBudget> & { steps: number };
  task: (ctx: AgentContext<F>) => Promise<R>;
}
export type RefusalReason = "role" | "depth" | "agents" | "budget" | "cancelled" | "ended";
export interface AgentHandle<R> { readonly id: string; readonly __result?: R }
```

- Ids: the root is `a0`. A parent's children are `<parent id>.1`, `.2`, … in the order of its spawn calls that were
  not refused. Ids never depend on when anything ended.
- `ctx.spawn(spec)` returns a handle, or `null` after recording one `refused` event with the reason. The reasons, in
  the order they are checked: `"ended"` (this agent has ended), `"cancelled"` (its signal is aborted), `"role"` (its
  role may not spawn), `"depth"` (the child would be deeper than `maxDepth`), `"agents"` (the run already has
  `maxAgents`), `"budget"`.
- `ctx.canSpawn(budget?)` answers the same question without recording anything or changing anything:
  `{ ok: true } | { ok: false; reason: RefusalReason }`. Without an argument it leaves the budget out of the
  question; with one it answers exactly as `spawn` would, so `{}` is refused with `"budget"`.
- A spawn call through a context that is used after the run has ended is a refusal (`"ended"`) in `record()` and an
  event. It cannot be in the record that `run` has already returned.
- A spawned agent's task starts at once, in a later microtask. Being allowed to exist is not the same as having a
  frame: frames are the only thing agents queue for. The task of an agent that was cancelled before it started is
  still called, and finds its signal aborted; the task of an agent that is already over is not called.
- `ctx.join(handles)` resolves with one outcome per handle, in the order given, when all of them have ended. It never
  rejects because a child failed.

```ts
export type AgentOutcome<R> =
  | { id: string; status: "done"; result: R }
  | { id: string; status: "failed"; reason: string }
  | { id: string; status: "stopped"; reason: string; result?: R };
```

- **An agent ends** when its task has settled and all its children have ended. Children that were not joined when
  the task settles are cancelled with the reason `"parent ended"`: nobody would read what they return. Every
  descendant of a cancelled agent has that agent's reason.
- **The clock decides.** An agent whose deadline has passed on the clock when it ends is `stopped` with
  `"budget: time"`, also when no timer had fired and also when its own task had returned and only its last child
  was late (it keeps its result). Of two causes the one that came first on the clock is the reason: a cancel after a
  deadline that nobody had noticed yet does not replace it, and an agent whose task threw is `failed` with its
  message whatever passes while its children end.
- A task's result is the task's own value. The swarm hands it on as it is and does not copy it; what the swarm makes
  itself (records, events, observations, the outcome object around a result) is given out as copies.
- Its final status is `done` (the task returned, a value that is not a promise included, and the agent was never
  cancelled), `failed` (the task threw, and the agent was never cancelled; the reason is `"failed: "` and the
  error's message, the whole cut to 200 characters), or
  `stopped` (it was cancelled, by whatever cause; the reason is that cause). A stopped agent whose task still
  returned a value within the grace period has that value as `result`: a partial result is a result.

## Cancelling, and tasks that do not end

- `swarm.cancel(reason, agentId?)` cancels that agent and all its descendants, or everything. The reason is a text
  for a person, cut to 200 characters. Cancelling an agent that has ended, or an id that does not exist, does nothing.
- A cancelled agent: its signal is aborted with the reason; its wait for a frame or a lane is rejected with a
  `SwarmCancelled` error; `step`, `charge` and `observe` return their refusal; `spawn` is refused with
  `"cancelled"`. Its task is expected to return or throw soon.
- **A task is a guest.** A task that has not settled `graceMs` after its agent was cancelled is abandoned: the agent
  ends `stopped` with the reason `"no end in time"` (this reason replaces the cause), a frame it holds is revoked
  (disposed of, never handed to another agent), its lane is released, and whatever it returns or throws later is
  ignored and recorded nowhere. The grace period counts from the moment of the cancel or of the deadline on the
  injected clock, also when a timer fires late: a task that settles after that moment plus `graceMs` (settling
  exactly at it is in time) is abandoned all the same, with `"no end in time"` and without its result, whenever the
  swarm next looks.
- **A deeper agent has less grace.** An agent at depth `d` has
  `max(1, floor(graceMs × (maxDepth − d + 1) / (maxDepth + 1)))` milliseconds: the root has all of `graceMs`, and
  each level below it has one share less. When a whole subtree is cancelled at one moment, a task that will not end
  is abandoned while its parent still has a share of its own left to take the join's answer and settle, and so on
  up to the root. Nobody gets an extra turn, and nothing above a task that hangs is lost for its sake.
- **Every call looks at the clock.** Every context call, a question (`remaining`, `canSpawn`) included, and the
  swarm's own `record`, `observations` and `cancel` first let happen whatever is due on the clock, for every agent:
  an agent past its deadline is treated as cancelled (its signal is aborted), an agent past its grace period is
  abandoned and a call of its own is refused. After that a question changes nothing and records nothing. So a task
  that keeps calling its context cannot hold `run`, even when it only awaits promises that are already settled and
  never lets a timer run, and a record never shows an agent running that the clock has ended.
- When the clock moves and neither a timer fires nor a task acts, nothing can wake the swarm; it acts at the next
  timer or the next call.
- `record.cancelled` is set by a `cancel` of the whole run or of the root while the root has not ended, also during
  its grace period, and by nothing else: a deadline is in the root's own reason.
- Aborting one agent's signal never keeps another's from being aborted: a signal whose abort throws is passed over.
  A listener that a task puts on its signal must not throw; in some hosts that error reaches the process, and the
  swarm cannot catch it.
- `run` resolves when the root has ended. No task that lets timers run or calls its context, whatever else it
  does, keeps `run` from resolving later than the root's deadline plus `graceMs`, measured on the injected clock and
  timers. This bound is strict: nothing in this text adds to it. A task that does neither (a loop that never awaits, or one that awaits only settled promises and never
  calls its context) cannot be stopped by anything in the language; that is outside this promise, and the stage
  after this one gives such work to nothing but code of its own.
- Abandoning ends an agent, not its code. Code of an abandoned task may still run for a while; what it can still
  reach is a frame that has been disposed of.

## Frames

```ts
export interface FrameProvider<F> {
  /** Makes one frame. May reject. */
  create(index: number): Promise<F> | F;
  /** Takes one away for good. */
  dispose(frame: F): Promise<void> | void;
}
```

- `ctx.withFrame(fn)` runs `fn` with a frame and gives the frame back when `fn` settles. At most `concurrency`
  frames are in use at once. Agents get frames in the order they asked.
- Frames are made when first needed and reused. `create` is called with 0, 1, … and never more than `concurrency`
  times for frames that are alive at once. A frame that was revoked is disposed of and a new one is made when needed.
  When the root has ended, every frame is disposed of.
- A creation is started for the agent at the head of the queue. A frame that becomes ready goes to whoever is at
  the head of the queue then. `create` rejecting: the agent it was started for gets that error from `withFrame` if
  it is still waiting, the slot is free again, and the next agent in the queue is tried.
- Misuse throws a `SwarmMisuse` error inside the task (or rejects the call), which then fails or handles it:
  `withFrame` by a role without `frame`; `withFrame` with no provider; `withFrame` while this agent already holds or
  waits for a frame; `join` while it holds or waits for a frame or a lane, and `withFrame` or `exclusive` while a
  `join` of its own is pending (a parent that waits for a child while holding what the child needs would never
  end); `join` with a handle that is not one of its own children; and the two under Lanes.
- Each wait and each use is an event: `frame_wait` when an agent does not get a frame at once (also while one is
  being made for it), `frame` when it gets one (with the time it waited), `frame_released`, and `frame_failed` when
  the wait ends without a frame (data: `cancelled` or `not made`).
- A frame is the pool's only once: a creation that returns a frame the pool already has, or one it has disposed of,
  counts as failed (`"the same frame twice"`), and that frame is not handed to anybody.
- A frame is gone when `dispose` was called for it. The swarm does not wait for what `dispose` returns, so a
  `dispose` that never settles holds nothing. The core waits for a creation as long as the agent it was started for
  waits; when that agent leaves, the place stays taken until the creation settles, and the frame then goes to the
  next in the queue or is disposed of. A provider limits its own time.
- When a task settles while a function it left running still has its frame or its lane, both are taken back at
  once: the frame is disposed of and the lane is free.

## Lanes

`ctx.exclusive(lane, fn)`: at most one agent is inside a lane of a given name at a time, in the order they asked.
For the few things that must not happen twice at once, such as a control that changes what every frame of an
application sees. A lane is released when `fn` settles, and when its agent is abandoned.

- **One order, one wait.** An agent takes a frame first and a lane inside it, and one lane at a time. Misuse:
  `withFrame` while it holds or waits for a lane; `exclusive` while it waits for a frame; `exclusive` while it holds
  or waits for a lane. So an agent waits for one thing at a time, an agent inside a lane waits for nothing, and two
  agents cannot wait for each other.
- Each wait and each use is an event: `lane_wait` when an agent has to queue, `lane` when it is inside (with the time
  it waited), `lane_released`, and `lane_failed` when the wait ends without the lane. The label is the lane's name.

## Observations

What agents found goes on one board, so that a disagreement is kept and not overwritten.

```ts
ctx.observe(key: string, value: string): "first" | "same" | "conflict" | "refused";
swarm.observations(): { key: string; value: string; agents: string[] }[];   // in the order keys first appeared

export interface SwarmConflict {
  key: string;
  first: { agentId: string; value: string };
  second: { agentId: string; value: string };
  at: number;
}
```

- The first value for a key stays, with the agent that gave it. The same value again adds the agent to `agents`
  (once). A different value is a conflict: recorded once for each (key, other value), with both sources, and a
  `conflict` event. The first value is never replaced.
- A key over 200 characters, a value over 2,000, and anything that is not a string are `"refused"` and recorded
  nowhere. So is an observation by an agent that was cancelled or has ended, and a new key once the board holds
  2,000.
- The record lists the first 200 conflicts and the first 200 refusals; what comes after is counted
  (`conflictsNotListed`, `refusalsNotListed`) and still has its event. For one key the board remembers up to 20
  other values; a further different value for that key is a conflict that is counted and not listed. A task that
  asks in a loop cannot make the record or the board grow without end.

## The handoff rule

When should an agent split its work? Spawning costs an agent slot and budget, and an agent without a frame only
waits. The rule is a pure function, so that it can be read, tested and shown.

```ts
export interface WorkItem { key: string; estimateSteps: number }
export interface HandoffInput {
  /** In the order they are to be done. */
  items: WorkItem[];
  remaining: AgentBudget;
  depth: number;
  role: AgentRole;
  limits: SwarmLimits;
  /** Agents in the run so far, the root included. */
  agents: number;
  /** The smallest estimate worth an agent of its own. Default 20. */
  minStepsPerAgent?: number;
}
export interface HandoffPlan {
  keep: WorkItem[];
  give: { items: WorkItem[]; budget: AgentBudget }[];
  /** Work that could not be handed out now. The agent does it itself later, or asks again. */
  backlog: WorkItem[];
  /** One of the fixed sentences below. */
  why: string;
}
export function planHandoff(input: HandoffInput): HandoffPlan;
```

1. Everything is kept, with nothing given and no backlog, when: there are fewer than two items
   (`"nothing to split"`); the role may not spawn (`"this role does not spawn"`); a child would be deeper than
   `maxDepth` (`"depth limit"`); the run has `maxAgents` already (`"agent limit"`).
2. Otherwise the agent keeps the first item. The others are grouped in order: a group is closed as soon as its
   estimates add up to at least `minStepsPerAgent`; a last group that stays below it joins the group before it, or,
   when there is none, is kept by the agent.
3. A group is given when there is still an agent slot (`maxAgents - agents`, counting the groups given so far), when
   fewer than `concurrency` groups were given so far, and when its budget fits: its `steps` are its estimates times
   1.5, rounded up; what is left for the agent after all gifts so far must still cover its own kept estimates times
   1.5, rounded up. `modelCalls` and `tokens` are the agent's remaining amounts times the group's share of the
   agent's remaining steps, rounded down. `wallClockMs` is the agent's remaining time.
4. A group that is not given goes to the backlog, with its items in order. Each group is judged by itself, in
   order: a later group may be given after an earlier one went to the backlog. Nothing is set aside for the backlog;
   the agent does it with what it has left, or plans again. A group's share, for `modelCalls` and `tokens`, is its
   `steps` over the agent's remaining steps.
5. `why` is `"split"` when something was given, else the first reason nothing was: `"no budget for a split"` or
   `"nothing worth an agent of its own"`. (`"agent limit"` is rule 1's; it cannot be the reason here.)
6. The same input gives the same plan. An estimate, a remaining amount, a depth, a count of agents or a
   `minStepsPerAgent` that is not a whole number of at least 0 throws a `RangeError`.

## What the swarm reports

```ts
export type AgentStatus = "running" | "done" | "failed" | "stopped";

export interface AgentRecord {
  id: string; swarmId: string; parentId: string | null;
  role: AgentRole; goal: string; area?: string; depth: number;
  status: AgentStatus;
  /** Why it stopped or failed. */
  reason?: string;
  budget: AgentBudget;
  spent: { steps: number; modelCalls: number; tokens: number };
  /** What went back to the parent when it ended. */
  returned?: { steps: number; modelCalls: number; tokens: number };
  startedAt: number; endedAt?: number; deadlineAt: number;
  /** The label of its last step, while it runs. */
  current?: string;
  /** Milliseconds it waited for frames, and held them. */
  frameWaitMs: number; frameHeldMs: number;
  children: string[];
}

export type AgentEventKind =
  | "spawned" | "refused" | "step" | "budget" | "frame_wait" | "frame" | "frame_released" | "frame_failed"
  | "lane_wait" | "lane" | "lane_released" | "lane_failed" | "conflict" | "ended";

export interface AgentEvent {
  /** 1, 2, 3, … over the whole run. */
  seq: number; swarmId: string; agentId: string; parentId: string | null; t: number;
  kind: AgentEventKind;
  /** A step's label, a goal, a lane or an observation key. Cut to 120 characters. */
  label?: string;
  ok?: boolean; durationMs?: number;
  data?: Record<string, string | number | boolean>;
}

export interface SwarmRecord {
  id: string; limits: SwarmLimits; startedAt: number; endedAt?: number;
  agents: AgentRecord[];            // in id order: a0, a0.1, a0.1.1, a0.2, …
  conflicts: SwarmConflict[];       // the first 200
  conflictsNotListed: number;
  refusals: { agentId: string; reason: RefusalReason; goal: string; at: number }[];   // the first 200
  refusalsNotListed: number;
  cancelled?: string;               // the reason, when the whole run or the root was cancelled
}

export interface Timers { set(fn: () => void, ms: number): unknown; clear(handle: unknown): void }

export class Swarm<F = unknown> {
  constructor(options: {
    id: string;
    limits?: Partial<Omit<SwarmLimits, "budget">> & { budget?: Partial<AgentBudget> };
    frames?: FrameProvider<F>;
    now?: () => number;             // default Date.now
    timers?: Timers;                // default setTimeout and clearTimeout
    onEvent?: (e: AgentEvent) => void;
    onRecord?: (r: SwarmRecord) => void;
  });
  /** Once. A second call rejects with a RangeError. */
  run<R>(root: Omit<AgentSpec<R>, "budget"> & { budget?: Partial<AgentBudget> }): Promise<{ outcome: AgentOutcome<R>; record: SwarmRecord }>;
  cancel(reason: string, agentId?: string): void;
  record(): SwarmRecord;
  observations(): { key: string; value: string; agents: string[] }[];
}

export interface AgentContext<F = unknown> {
  readonly id: string; readonly role: AgentRole; readonly depth: number; readonly signal: AbortSignal;
  remaining(): AgentBudget;         // wallClockMs: what is left until the deadline, never below 0
  step(label: string, detail?: { ok?: boolean; durationMs?: number }): boolean;
  charge(cost: { modelCalls?: number; tokens?: number }): boolean;
  canSpawn(budget?: Partial<AgentBudget>): { ok: true } | { ok: false; reason: RefusalReason };
  spawn<R>(spec: AgentSpec<R>): AgentHandle<R> | null;
  join<R>(handles: AgentHandle<R>[]): Promise<AgentOutcome<R>[]>;
  withFrame<T>(fn: (frame: F) => Promise<T>): Promise<T>;
  exclusive<T>(lane: string, fn: () => Promise<T>): Promise<T>;
  observe(key: string, value: string): "first" | "same" | "conflict" | "refused";
}
```

- Everything above, with `SwarmMisuse`, `SwarmCancelled` and `planHandoff`, is exported from
  `lib/synforma/swarm/index.ts`.
- The root's budget is the limits' budget, lowered by what `run` is given. The root may have any role.
- Events: `spawned` (the child's id; label its goal; data its role, depth and steps), `refused` (the asking agent;
  label the goal; data the reason), `step` (label, ok, durationMs), `budget` (data the dimension), the three frame
  events, `conflict` (label the key), `ended` (data the status and the reason). `seq` rises by one with every event;
  `t` is `now()`.
- `onRecord` is called with a copy after every spawn and every end. `onEvent` and `onRecord` may throw: it is
  swallowed. They may call `cancel`.
- Labels are control names and short words of the caller. The core cuts them and stores them; it never stores
  anything else a task gave it except observation keys and values. What a person typed never belongs in a label,
  and the caller keeps it out.
- `"swarm_worker"` already exists as an actor kind in `lib/synforma/types.ts`. This stage changes no file outside
  `lib/synforma/swarm/` and `verify/`.

## Properties that must hold

1. **Budgets hold.** The accounting sentence under Budgets is true after every operation, for every interleaving. No
   charge succeeds beyond a budget. What was not spent goes back.
2. **Limits hold.** Never more agents than `maxAgents`, never an agent deeper than `maxDepth`, never more frames in
   use than `concurrency`, never a frame with two agents, never a lane with two.
3. **Nothing is lost.** Every spawn call ends as an agent in the record or as a refusal in it. Every agent ends in
   exactly one final status, once. `run` resolves after every agent has ended, and the record it returns has no
   agent that is `running`.
4. **No standing still.** A parent cannot wait for a child while holding or wanting a frame or a lane. An agent
   inside a lane waits for nothing. Queues are served in order. Cancelling empties them. Every frame is disposed of
   at the end.
5. **A task is a guest.** A task that throws at once or later, returns something that is not a promise, never
   settles, ignores its signal, spawns in a loop, calls its context after it has ended, or passes numbers and texts
   of any kind, ends as that one agent's own end (done, failed or stopped) with its calls refused where they must
   be, and as nothing else. `run` still resolves in time.
6. **Order and ids.** Ids depend on the order of spawn calls alone. `join` answers in the order it was asked. The
   same tasks under the same timing give the same record and the same events.
7. **Observations are kept.** A first value is never replaced. A different one is a conflict with both sources.
8. **Copies.** What `record`, `observations`, `onRecord` and an outcome give can be changed by the caller without
   changing the swarm.

## Tests

`verify/swarm.spec.ts`, in the style of `verify/remote-planner.spec.ts` (plain functions, a `check` counter, the
closing line the unit runner looks for). Everything runs on an injected clock and injected timers: no test waits in
real time, and none depends on the machine's speed. A case for every rule above and every property, with:

- tasks that return, throw, never settle, ignore their signal, and return after they were cancelled;
- trees of depth 0 to 3, a spawn one deeper than allowed, one agent more than allowed, a role that may not spawn;
- each carved budget reached exactly and exceeded by one, unused budget going back up two levels, a child that
  fails with budget left;
- a deadline reached by the root, by a child before its parent, and a child's deadline cut to its parent's;
- more agents wanting frames than there are, in a known order; a frame that cannot be made; a frame revoked from an
  abandoned task and never handed on; every frame disposed of at the end;
- every kind of misuse listed under Frames and Lanes;
- a lane with three waiters, one of them cancelled while waiting;
- observations: first, same, conflict, a second conflict on one key, every kind of refusal;
- cancelling one subtree while its sibling goes on; cancelling everything; cancelling from inside `onEvent`;
- `planHandoff`: every sentence of `why`, the grouping, the budget arithmetic at its boundaries, the backlog;
- seeded schedules: at least 200 generated trees of tasks that step, charge, spawn, wait for frames and end in a
  random order driven by the injected timers, with the eight properties checked after each run.

## Must not change

- No file outside `lib/synforma/swarm/` and `verify/`, except the one line that adds the new spec to the unit
  runner if it needs one.
- No new dependency.

## For the stage after this one

Decided already, so that the core does not paint over them: frames are same-origin iframes kept laid out and out of
the way, driven without taking focus; an explorer agent runs the existing `explore()` in its frame and charges a
step for every action it performs; no agent of a swarm ever submits anything; a verifier's findings become
observations with keys such as `<program id>/<step id>/<action index>`, and a conflict on such a key becomes a
contested claim; the store keeps the last few records of a program and batches events.
