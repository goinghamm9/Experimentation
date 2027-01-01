# Stage 1: swarm runtime and recursive exploration swarm

> Superseded on 1 January 2027 by `swarm.md` (the direction) and `swarm-runtime.core.md` (the runtime). Kept as the
> record of the first design. Its steps 3 and 7 (the driver in the background, the frame pool) are still what the
> fleet stage needs.

## Goal
Discovery in Mission Control runs with several read-only explorers at once, each in its own same-origin iframe. The result is identical to today's single explorer: same states, same order, same paths, same graph ids. The person sees the agents working and, afterwards, a comparison built only from stored runs. The single explorer stays available. Everything works with no model keys.

Build on main after the planner, route-guard and trust fixes are merged. The trust fix edits explorer.ts, so keep your changes to that file small.

## How it works
Do not let explorers write the final Work Graph. Explorers record what the application does in a transition table. The coordinator runs the existing `explore()` against a replay driver that reads the table. Where the table has no answer, the coordinator waits for the agent working there or performs the action itself in the main frame. With no workers this is exactly the single explorer.

## Step 1: fix immediate switches first
`explore()` turns unchecked switches on and off. A switch outside a form saves at once: on every sandbox settings page it flips the application to UI v2, in all open frames.
- types.ts: add `inForm?: boolean` to `SemanticElement`. In snapshot.ts `buildModel`, set it when `el.closest("form,[role='form']")` matches.
- explorer.ts toggle loop: skip a field with `role === "switch" && !inForm`. Add to its existing field node `notTried: "a switch outside a form takes effect at once"` and log it once.
- Checkboxes and switches inside forms behave as before.

## Step 2: explorer.ts, additive only
- `export type ExplorerDriver = Pick<IframeDriver, "goto" | "perform" | "snapshot">`; use it for `ExploreOptions.driver`.
- Add `scope?: { appUrl: string; urls: string[]; claimMenu: (signature: string) => boolean }`. When set:
  - `basePath` comes from `scope.appUrl`.
  - The queue starts with `scope.urls` in order, at depth 0.
  - Links are never queued.
  - A menu is skipped when `seenMenus` has it or `claimMenu` returns false.
- Export `linkGroups(page, appUrl): { route: string; urls: string[] }[]`, using the same in-app and commit rules, in page order.
- `DiscoveredState` gains `foundBy?: string`.
- Without `scope`, behaviour is unchanged apart from step 1.

## Step 3: driver.ts
- `goto(url, opts?: { fresh?: boolean })`. `fresh` skips the early return for an identical URL and reloads.
- `DriverOptions.background?: boolean`. When true, `click` and `type` do not call `focus()`/`blur()`, and `perform` does not call `scrollIntoView`. Dispatch bubbling `focusin`/`focusout` events around typing instead.

## Step 4: lib/synforma/swarm/types.ts and runtime.ts
Types: `AgentRole`, `AgentBudget { steps, tokens, modelCalls, wallClockMs }`, `SwarmLimits { concurrency, maxAgents, maxDepth, budget }`, `AgentRecord` (id, swarmId, parentId, role, goal, area, depth, status, budget, spent, startedAt, endedAt, stopReason, current, statesFound, statesFirst), `AgentEvent` (seq, swarmId, agentId, parentId, t, kind, label, ok, durationMs, data), `SwarmConflict`, `FrameProvider`, `FrameLease`.

`class Swarm` with `run(root)`, `cancel(reason, agentId?)`, `exclusive(lane, agentId, fn)`. `AgentContext` with `step`, `charge`, `canSpawn`, `spawn`, `withFrame`, `signal`.
- Ids are `a0`, `a0.1`, `a0.1.1` in spawn order.
- `spawn` returns null and records a `refused` event with the reason: depth, agent cap, budget, or cancelled.
- A child's budget is subtracted from the parent's remaining budget; unused budget returns when the child ends.
- `run` resolves after every descendant has ended.
- `withFrame` queues first in, first out. Never hold a frame while awaiting a child.
- An agent that throws is marked `failed`; the swarm continues.
- No imports from React, the store or lib/synforma/targets.ts. The clock is injected.

Default limits: concurrency `clamp(navigator.hardwareConcurrency - 1, 1, 4)`, and at most 2 below a 1024 px window; maxAgents 12 including the coordinator; maxDepth 3; steps 800; modelCalls 24; tokens 0; wallClockMs 120000.

## Step 5: transition table and drivers
`stateKey(page)`: the URL, each element's key, value, checked, expanded, disabled, invalid, then alerts, dialogs, headings, joined as one string. Do not hash it.
`actionKey(action)`: kind, target, targetName, value, url.

`TransitionTable`:
- `load` entries keyed by requested URL, for fresh loads
- `edge` entries keyed by (state key, action key) holding the ActionResult, next key, agentId, callId
- `settle` entries for a page that changed between two calls
- `waitFor(key, stillPossible)`, resolved when the entry arrives or no unfinished explore call can still produce it
- a second, different result for an existing edge is stored as a conflict; the first is never overwritten
- entries are returned as `structuredClone`, because `explore()` mutates menu items

`RecordingDriver` wraps an IframeDriver and implements `ExplorerDriver`:
- Before a click, call `locate(action)`. If the located control has `commit`, refuse with `ok: false`. This is a second barrier behind the explorer's own rule.
- After a click that leaves the state key unchanged: wait 400 ms, settle, snapshot again, keep the later page.
- After a click that changes the URL: `waitForStableContent()`, then snapshot.
- Charge one step and record one agent event per physical action. Event labels carry control names, never typed values.

`ReplayDriver` wraps the table and the coordinator's own RecordingDriver. It keeps the current key, page, logical URL and the operations since the last fresh load.
- `goto(url)` to a different URL is a fresh load: look it up, wait while an agent has that URL claimed, else load it live with `fresh: true`.
- `goto` to the current URL is an ordinary edge from the current state.
- `perform`: look it up; wait while an unfinished call has contributed to the current state; else go live: load the last fresh URL, repeat the operations since, then perform. Stay live until the next fresh load.
- `wait` returns the current page unless live. `snapshot()` follows a `settle` entry if there is one.
- Expose `lastSource`, the agent id behind the last answer.

`MemoDecider` wraps a `Decider`. Identical `assessCommits` questions share one promise. When `modelCalls` is spent, workers get every unsure control back as commit probability 1, so it is not tried. That answer is not stored for the coordinator.

## Step 6: explore-swarm.ts
```ts
export async function exploreSwarm(opts: ExploreOptions & {
  frames: FrameProvider; swarm: { id: string; limits?: Partial<SwarmLimits> };
  onSwarm?: (r: SwarmRecord) => void; onAgentEvent?: (e: AgentEvent) => void;
}): Promise<{ states: DiscoveredState[]; stats: ExploreStats; swarm: SwarmRecord }>
```
1. `a0` runs `explore()` with the ReplayDriver and the caller's graph, limits, signal and onEvent.
2. On each of its `state` events, take `linkGroups`, drop claimed routes, spawn explorers for the rest. At most two groups per explorer.
3. An explorer runs `explore()` with `scope`, a private throwaway graph and a RecordingDriver. On its own `state` events it finds new groups. With two or more, it keeps the first and spawns children for the others. With one, it adds it to its own list. Areas that could not be spawned go to a backlog, and an explorer takes from it before ending.
4. A route pattern has one owner. All instances of a pattern go to that owner, limited to `maxInstancesPerRoute`.
5. `claimMenu` returns false only if an ancestor claimed the signature.
6. Set `state.foundBy = replay.lastSource`. After the run, set `observedBy?: string[]` (new optional field on `GraphNode`) on each screen and its fields and actions.
7. When `a0` finishes or is aborted, cancel the rest, wait for them to end, dispose of the frames.

Put the splitting rule in handoff.ts as a pure function `planHandoff`.

Conflicts: pause the workers and let the coordinator perform the action live. If the result matches one recording, mark the conflict `settled`. If it matches neither, mark it `contested` and set `data.contested` on the screen node. In evidence.ts, `claimsFromProgram` turns that into a contested claim whose subject is the screen node id. In trust.ts, `stepTrust` also treats a contested claim with `subject === step.screenId` as conflicting.

## Step 7: frames
`IframePool implements FrameProvider` in lib/synforma/swarm/iframe-pool.ts: constructor `(host: HTMLElement, size: { width: number; height: number }, count: number)`. It appends iframes with `tabindex="-1"`, `aria-hidden="true"` and a title, sized to the main frame's clientWidth and clientHeight, and scaled by a CSS transform. Never use `display: none` or zero size. Use drivers with `paceMs: 0, background: true`. `dispose()` removes them.

The host is an empty div overlaid at the bottom of TargetFrame, after the main iframe in the DOM, with `overflow: clip` and no pointer events. It must not change the main frame's height. React must not render children into it.

Focus guard: while a swarm runs, if focus moves to a worker iframe, return it to the element that had it.

## Step 8: store
- `swarms: Record<string, SwarmRecord>`: keep the last 3 per program.
- `agentEvents: AgentEvent[]`: capped at 2000, written with `addAgentEvents(batch)` at most once per second. Do not write swarm actions through `addEvent`; every call re-serialises the whole store.
- `explorations: ExplorationRecord[]`: capped at 40. Fields: id, programId, mode `single | swarm`, baseUrl, appVersion, uiVariant, startedAt, wallClockMs, states, actions, actionsUsed, agents, concurrency, paceMs, viewport, decider on or off, stoppedBy, hiddenMs.
- `settings.discoveryMode: "swarm" | "single"`, default "swarm".
- Add the new slices to `empty`, `partialize`, `exportJSON` and `deleteProgram`.

## Step 9: comparison
comparison.ts: `compareExplorations(current, all)`. The baseline is the latest single run with the same baseUrl, appVersion, uiVariant, paceMs, viewport width and decider setting. Both must have `stoppedBy: "exhausted"` and `hiddenMs` 0. Otherwise return the reason it is not comparable.

Show wall-clock time, states discovered and actions performed side by side, each with its run date. Actions are physical actions of all agents, with the number used in brackets. Show it even if the swarm was slower. No percentages and no claim beyond the two runs. With no baseline: "No single-explorer run of this version is stored yet" and a button "Measure the single explorer". The button runs plain `explore()` in the main frame at pace 0, stores the record, and leaves the program and graph alone.

## Step 10: UI
- `useDiscovery` calls `exploreSwarm` or `explore` by setting, and exposes `swarm`, `comparison`, `measureBaseline`. Planning stays unchanged. If the frame pool cannot start, use `explore()` and say so in the log.
- Simple view: `SwarmTree` compact under `ProgressLine`, then the comparison card. Keep the existing progress text and test ids.
- Advanced Discover panel: full tree with time lanes, per-agent trail, conflicts, refusals, budget used and left. Replace the fixed "state limit 40 · time budget 2m" text with the real limits.
- Test ids: `swarm-tree`, `swarm-agent` (data-agent, data-parent, data-status), `swarm-strip`, `swarm-comparison` (data-comparable), `discovery-mode`, `measure-single`.
- The tree is a list with real nesting; status is given in words as well as colour.
- /dev/engine: add `discoverSwarm(limits?, extra?)` returning what `discover()` returns plus the swarm record. Leave `discover()` alone.

## Edge cases
- Stop during a run: partial map as today, frames removed, agents marked stopped.
- Changing view during a run: the strip lives in the shared shell, so frames survive.
- Browser tab hidden: timers slow down; record `hiddenMs` and mark the run not comparable.
- State limit reached: the coordinator applies it in canonical order, so the kept states equal the single explorer's.
- An explorer's page fails to load: its call ends and the coordinator visits the URL itself.

## Tests
**verify/swarm.spec.ts** (Node, prints ALL PASS), with a fake application in verify/fixtures/fake-app.ts: nested areas, record routes, a menu shared across screens, a wizard, a dialog, a commit button, a switch outside a form.
- Swarm equals single for ids, order, paths and graph under 50 seeded random delays.
- With 0 workers, 1 agent, or a step budget of 5, the result still equals single.
- Depth, agent cap, budget and cancellation hold; at least one run reaches depth 2.
- An injected disagreement is listed, settled or contested, and a contested screen stops `stepTrust`.
- The commit button is never activated, even if an explorer is told to.
- `compareExplorations` refuses each kind of mismatch.

**verify/swarm-parity.spec.js** (all five sandboxes): fresh storage, single run, fresh storage, swarm run. Compare state ids in order, routes, path labels, node ids and edge ids. The records value and UI version after discovery equal those after the first page load. One iframe remains. Print both timings; never assert that the swarm is faster.

**verify/demo-swarm.spec.js**: as in step 10, plus focus staying in a text box while a swarm runs, and plan and run completing 5/5 after swarm discovery.

Add both browser specs to `MANIFEST` in scripts/ci/run-e2e.mjs. Run `npm run verify`.

## Must not change
`explore()` results without `scope`, apart from immediate switches; the planner; the runner; the approval gate; existing test ids and specs. The engine stays free of sandbox names. The sandbox needs no edits in this stage.
