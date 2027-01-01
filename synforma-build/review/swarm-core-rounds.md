# Swarm runtime core: the competition and its two review rounds

Workflow `wf-swarm-core.js`, run `wf_599e0681-860`, 1 January. The complete result of every agent is in
`swarm-core-result.json`. Branch `claude/swarm-runtime`; the candidates are on `-a`, `-b`, `-c` and the examination on
`-exam`. The run was cut once by the usage limit (during the judge) and stopped once on purpose (after the first
attack, so that the brief could be amended before the repair).

## The competition

- Candidate A: 171 checks of its own. Each life (an agent, one use of a frame or lane, a place for a frame, a lane) is a table from state and happening to the next state or null. What an agent may do in each phase is a table, and the spawn refusals are an ordered list. The class looks its answers up there. What an agent has left is neve
- Candidate B: 172 checks of its own. Every happening is one typed fact in one ordered log, and a single function, apply, folds it into the state. What is left of a budget, the frame queue and lanes, the board, final statuses, the events (apply returns them) and the record are all read from that state. The state is folded as facts are a
- Candidate C: 140 checks of its own. Every agent is an AgentScope that owns its children, its holds (a frame or lane it waits for or has), its timers and its share of each budget. There are three paths, one method each. cancel goes down the tree: it marks the whole subtree, ends the waits, starts the grace timers, then aborts the signa
- The examination: 274 cases, written from the brief alone. A private trial implementation under /tmp/swarm-exam-trial, written from the brief alone, passes 274 of 274 cases in about 3 seconds. Six runs at once through a copy of the unit runner all passed, at about 20 seconds each.  Deliberate faults: 106 of 107 caught, each put in alone. The one not caught 

Candidate A won. It is merged into claude/swarm-runtime with six grafts, and the corrected examination now runs with the unit specs. The last commit, 1713e92, is pushed. Typecheck, lint, all 13 unit specs and npm run build pass on it.

The original 274 cases separated nobody: each candidate passed 273 and failed the same one, which was a fault in the examination. I corrected that case and added 17 cases for points where the candidates behaved differently. On the resulting 291, A passes 286, B 287, C 284, and the merged code 291.

One intermediate pushed commit, a41f830, has a failing check in verify/swarm.spec.ts. I pushed it without waiting for the result. The fault was in the new check, not in the runtime, and 1713e92 repairs it.

Why candidate A: The raw counts do not decide it: B passes one case more than A. What the failures are does.  - A's five failures need a value that throws or cancels when it is read, a clock with fractions, or a point where the brief is silent (a cancel before run). All were small repairs at the edges. - Two of B's four are wrong service of frames with ordinary tasks, against the create-rejecting rule and 'No standing still'. - Three of C's seven are one gap: late timers, which are ordinary in a browser page in the background. They break the bound on when run resolves.  I first leaned towards C for its size and merged it locally. I undid that merge before pushing, once the comparison cases showed the gap. On checkability, A's tables for phases, refusals and frame places can be read beside the brief, and its budgets cannot drift because nothing that is left is stored. A is larger than C by about 200 lines

All four agents reported the same contradictions in the brief (what "spent" counts, waiting for a child while
wanting a frame, a frame and a lane taken in opposite orders, the grace period when a timer is late, lanes without
events). The brief was amended from their reports before the first attack, and again after it.

## Review round 1

29 findings: 1 critical, 15 major, 13 minor.

| Id | Severity | What |
|---|---|---|
| accounting-1 | major | A task that settles after its grace period, before the late timer fires, is not abandoned: its late result is accepted |
| accounting-2 | major | An agent whose deadline passed while its last child was ending is 'done' when the timer is late |
| accounting-3 | major | withFrame inside a lane and a second lane inside a lane are allowed, so two agents wait for each other until the deadline |
| accounting-4 | major | An agent can be inside a lane while it still waits for a frame it asked for first, which deadlocks the same way |
| accounting-5 | major | Waits for and uses of lanes leave no event |
| accounting-6 | major | Refusals, conflicts and observation keys grow without limit, and the record has no counters for what is not listed |
| accounting-7 | minor | A cancel that comes after an unnoticed deadline replaces the deadline as the cause |
| accounting-8 | minor | planHandoff still has a branch for 'agent limit' as the reason nothing was given, which the amended rule 5 removes |
| accounting-9 | minor | planHandoff checks estimates but not the other numbers: some throw an accidental BigInt error, others pass silently |
| liveness-1 | critical | run does not resolve while a task loops over already-resolved promises, although the task calls its context all the time |
| liveness-2 | major | Two agents that take two lanes, or a lane and a frame, in opposite order stand still until the deadline |
| liveness-3 | major | Lane waits and uses leave no event |
| liveness-4 | major | A task can make the record and the board grow without a limit |
| liveness-5 | major | A task that settles after its grace period has passed on the clock, before the late timer fires, is not abandoned and its result is kept |
| liveness-6 | major | A provider that returns the same frame object twice puts two agents in one frame |
| liveness-7 | major | A task that overwrites dispatchEvent on its signal makes swarm.cancel throw and keeps its siblings' signals from being aborted |
| liveness-8 | minor | Very deep trees overflow the stack: cancel throws and run never resolves |
| liveness-9 | minor | A parent can be abandoned for its children's sake when timers fire without a microtask between them, or when equal timers fire in another order |
| liveness-10 | minor | A listener on ctx.signal that throws reaches the process as an uncaught exception |
| liveness-11 | minor | More frames are made than there are agents asking |
| liveness-12 | minor | An agent that waits for a frame whose creation hangs shows no event |
| liveness-13 | minor | A root spec whose task cannot be read rejects run and leaves a running agent and its timer behind |
| truth-1-lane-events-missing | major | Waiting for, entering and leaving a lane leaves no event at all |
| truth-2-record-unbounded | major | Refusals, conflicts and board keys grow without limit, and the two counters do not exist |
| truth-3-late-grace-timer | major | A task that settles long after its grace period is recorded as ended in time when the timer is late |
| truth-4-cancel-after-unnoticed-deadline | minor | A cancel, or a parent's end, that comes after an unnoticed deadline replaces the real cause |
| truth-5-message-getter-overwrites-cause | minor | Reading a thrown value's message can cancel the agent, and the cause is then overwritten |
| truth-6-outcome-result-shared | minor | Changing an outcome's result changes what the next join returns |
| truth-7-frame-for-overdue-agent | minor | With a late timer, an agent past its deadline is still reported as getting a frame |

Repair (`53979f2`): 27 fixed, 2 not a fault.

All 29 round 1 findings are settled against the amended brief: 27 are fixed, and 2 are not faults because the amendment decides them (truth-6, liveness-10). They come down to eight causes, each fixed once. The new checks for each cause fail on the reviewed code; the two handoff findings (accounting-8, 9) and the unreadable-root finding (liveness-13) were not shown failing by assertion there, because the spec stopped earlier on the old code.

Typecheck, lint, all 13 unit specs and the build pass. The findings, causes and changed examination cases are in /home/user/synforma-wt/swarm/docs/review/swarm-core-round-1.md, which was pushed before any code change. Everything is pushed on claude/swarm-runtime.

I changed six examination cases because the amendment changed the correct answer:
- record-run: the record has two new counters.
- budget-charge-coordinator: a charge of nothing succeeds.
- frames-events: a wait is also reported while a frame is being made.
- hostile-spawn-flood: 200 refusals are listed and 98 counted.
- swarms-apart: it took a frame inside a lane, which is now misuse.
- differ-join-of-nobody: it asked for a lane while waiting for a frame, which is now misuse.

I also changed four checks in verify/swarm.spec.ts:
- One agent asking twice for a lane is now checked as misuse.
- A charge of nothing by a role without models now succeeds.
- frame_wait is now expected for the first askers too.
- The ticking-clock check expected 8 timers and none of 0 ms. It now expects 15: the grace timer has two equal parts, and up to three 0 ms turns for parents follow.

Sentences of the brief the repair had to read one way or the other:
- 'canSpawn answers the same question without recording anything or changing anything' against 'Every context call looks at the clock … a call made when its grace period has passed abandons it at once'. Built: canSpawn and remaining change nothing after an unnoticed deadline (canSpawn says 'cancelled'), and abandon the agent only once its grace period is over.
- 'judged against the injected clock …, whatever timer did or did not fire' against 'run resolves no later than the root's deadline plus graceMs, measured on the injected clock and timers'. Built: the clock can only make the moment come earlier. A timer that fires counts as its moment even when the clock lags or was set back, or a stuck clock would hold the run.
- 'settling exactly at it is in time' does not say how the swarm knows by timers that nothing else settles at that moment. Built: the grace timer runs in two halves, so a timer the task sets for the full grace period when it is told fires first. A timer set for that same moment in the second half can still lose.
- 'one more turn of the timers (a timer of 0 ms)' has no end for a parent that then loops without letting a timer run. Built: by the clock the turn lasts at most another graceMs. In that one case run can resolve up to graceMs later for each level of parents.
- The same sentence does not say what counts when the parent's own grace timer is still to come at that moment. Built: that timer is the turn. The turn is also given when the join is answered at the end of the parent's grace period by a child that was not itself abandoned, such as one in the middle of a chain.
- 'a call made when its grace period has passed abandons it at once and is refused' for join. Built: join by an agent that has ended or was abandoned rejects with SwarmCancelled; before, it was always answered.
- frame_failed has 'data: cancelled or not made' without a name for the value. Built: data { reason }. lane_failed has only its label, since the brief names no data for it.
- 'refused every charge of more than nothing, with the same one event for each dimension it named': a zero named beside a real amount. Built: it was named, so it has its event too.
- 'create rejecting: the agent it was started for gets that error' for a creation that has passed to another agent. Built: the other agent is not told, and another frame is made for it.
- The brief does not say whether record() looks at the clock. Built: it only reads, so after a clock jump it can still show an agent as running that the next call or timer will end.

## Review round 2

18 findings: 3 critical, 6 major, 9 minor.

| Id | Severity | What |
|---|---|---|
| accounting-10 | critical | run can resolve several grace periods late: each joining parent in a chain gets another graceMs when its task loops over context calls in its last turn |
| accounting-11 | major | A parent that got a child's 'no end in time' answer before its own grace period ended can settle long after that period and keep its result |
| accounting-12 | major | The first half of the grace timer does not look at the clock, so lateness is added to the grace period |
| accounting-13 | minor | canSpawn(budget) and remaining() can deny budget that spawn, called in the same moment, grants |
| accounting-14 | minor | planHandoff rounds the 1.5 down for some very large estimates |
| liveness-r2-1 | critical | The extra turn of a parent lasts a whole further grace period by the clock, and adds up per level of the tree: run resolves far later than deadline plus grace |
| liveness-r2-2 | major | The first half of a split timer wakes the swarm without looking at the clock: after a jump, run stands still for up to another half grace period |
| liveness-r2-3 | major | withFrame and exclusive check permission in one change and queue in a second: an agent stopped or ended in between is still queued, waits after its cancel, and can get a frame after the run has ended that is never disposed of |
| liveness-r2-4 | major | After a cancel of the whole run, an already abandoned child that loops over ctx.remaining() or canSpawn() holds run until the deadline |
| liveness-r2-5 | minor | remaining() and canSpawn() do not abort the signal when the deadline has passed, so a task that waits for its signal in such a loop is abandoned and loses its result |
| liveness-r2-6 | minor | The function in a lane or frame starts for an agent that was cancelled inside the very check that is meant to prevent it |
| liveness-r2-7 | minor | A handle whose id is a getter gets round the rule that an agent does not join while it holds or waits for a lane or a frame |
| truth-r2-1-turn-outlives-grace | critical | A parent whose join was answered well before its own grace end gets up to a whole extra grace period: a result that settles too late is accepted, and the run ends after deadline plus graceMs |
| truth-r2-2-two-clock-reads-in-withFrame | major | withFrame and exclusive check permission in one change and ask in a second: an agent stopped in between gets a wait that is never rejected, its cause is replaced, and its events can come after its end |
| truth-r2-3-task-started-after-its-agent-ended | minor | The task of an agent that was already abandoned is still started |
| truth-r2-4-join-handles-read-after-check | minor | Reading a handle's id in join can take a frame after join's own check, so a parent waits for a child while holding the frame the child needs |
| truth-r2-5-join-sparse-and-foreign-handles | minor | join leaves a hole for a missing array entry and accepts any object with a child's id |
| truth-r2-6-charge-of-unknown-names | minor | charge answers true for an amount it does not know and did not charge |

Repair (`f32b22b`): 18 fixed.

All 18 findings of round 2 were reproduced on commit 53979f2 and are fixed, grouped into five causes. The findings went into docs/review/swarm-core-round-2.md and were pushed before any code changed. Typecheck, lint, all 13 unit specs and the build pass. The examination file is unchanged and passes 291 of 291 cases.

The brief had no amendment for this round when I finished, so several readings are mine and are listed under brief_changes_needed. The one to decide first is that run can still end slightly after the root's deadline plus graceMs: each level of parents waiting in a join gets one short turn. Sixteen levels that all loop over their context ended 32 ms late on a clock that moves 1 ms per call; before the fix it was 1,616 ms.

Sentences of the brief the repair had to read one way or the other:
- 'No task ... keeps run from resolving later than the root's deadline plus graceMs' cannot hold strictly together with 'a parent that was waiting in a join for children that had to be abandoned gets the join's answer and one more turn of the timers (a timer of 0 ms) to settle'. Implemented: a turn ends at the 0 ms timer, or at the first look more than 1 ms after it began. Each level of waiting parents therefore adds one short turn; if the 0 ms timer itself is late and no task calls, that lateness adds too.
- The same exception does not say whether it covers a parent with grace time of its own left. Implemented: it gains nothing, its own grace period decides.
- 'ctx.canSpawn answers the same question without recording anything or changing anything' against 'Every context call looks at the clock' and 'answers exactly as spawn would'. Implemented: the question leaves no trace of its own, but what had fallen due happens first, including aborting the asking agent's signal. The same goes for remaining.
- 'A call made when its grace period has passed abandons it at once': implemented as whatever in the swarm is due, whoever calls.
- 'judged ... at the moment it is looked at': not said whether swarm.record() is such a look. Left as it was: only timers, calls of tasks and cancel are, so record() can show an overdue agent as running until something acts.
- 'A spawned agent's task starts at once, in a later microtask' does not say what happens when the agent is cancelled first. Implemented: a cancelled agent's task is still called and finds its signal aborted; one whose agent is already over is not called.
- charge: nothing is said about other names in a cost. Implemented: refused whole, returns false, no event, because an event would have to carry a text the task gave.
- join 'with a handle that is not one of its own children': implemented by identity, so an object made by hand with a child's id is misuse. A caller cannot rebuild a handle from an id.
- The spawn refusal 'ended (this agent has ended)': an agent whose task has returned while a child is still ending is also refused with 'ended'. Left as it was.
- 'failed (the task threw, and the agent was never cancelled)': an agent that threw and is stopped while its last child is ending is 'stopped' with the later cause, and the error's message is in no record. Left as it was.

## After the second round

- All three critical findings of the second round had one cause, a sentence of the coordinator's own amendment: a
  parent whose children had to be abandoned was given "one more turn", and that turn broke the promise that a run
  ends by its deadline plus the grace period. The repair bounded the turn; the brief now replaces it (a deeper agent's
  grace period is shorter than its parent's, so a parent has time to settle and the bound is strict).
- **The second repair was not attacked**, and the brief changed again after it. One more round follows
  (`workflows/wf-core-round.js`).
- The coordinator's own check of `f32b22b`: typecheck, lint and all unit specs pass (swarm.spec 308 checks,
  swarm-exam.spec 291 cases). Merged into `claude/enhanced`.

## Review round 3 (`wf-core-round.js`, run `wf_ce9a710d-8c6`)

The brief's third amendment was built first (`a00361c`): a deeper agent has less grace than its parent and nobody
gets an extra turn; every call looks at the clock, the swarm's own `record`, `observations` and `cancel` included; a
failure that came first stays a failure.

Three reviewers then checked 31 repairs of the second round and attacked the amendment. One small earlier repair did
not hold (a charge that names something unknown still answered true in one form). They found 11 new things, **all
minor**: timers that fire a little early, a task that settles exactly at the end of a 1 ms grace period, a thrown
array stored as a reason, half a character left by a cut, a creation that hangs while another place is free.

Repair (`e4fc376`): 9 fixed, 3 are what the brief asks for. 394 checks and 291 examination cases; the reviewers'
own models and fuzzers, run again by the repair, show no difference. The coordinator's own typecheck and unit run on
`e4fc376` pass. Merged into `claude/enhanced`.

Findings per round: 29 (1 critical), 18 (3 critical), 11 (none above minor). The full reports are in
`core-round-3-partial.json` until the ensemble's part of that run has ended.
