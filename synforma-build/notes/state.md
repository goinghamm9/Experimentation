# State of the Synforma enhancement work

First written 31 December 2026, about 20:30 UTC, after the machine was replaced. Brought up to date on 1 January at
03:40 UTC.

## What exists (pushed to goinghamm9/synforma)

| Branch | Head | What it holds | Checks |
|---|---|---|---|
| `main` | `5e4cd01` | the published prototype | |
| `claude/planner-routes-trust-fixes` (draft pull request 29) | `d06e8a8` | planner fixes, guarded model routes, trust vocabulary, runner fixes (approval bound to the live control, a check right before the click, evidence with its route, a truthful ledger and Undo), the planner time limit | CI green; 946 unit checks, 19 browser spec files |
| `claude/model-mesh` (draft pull request 30, based on 29) | `6d1ce90` | a model per planner job, named open-model endpoints, the model matrix in Settings, model activity | CI green; model-mesh.spec has 230 checks |
| `claude/judgment-fix` (based on 29) | moving | the judgment rule in its second-pass form; three builders in turn, then three reviewers | workflow `wf-judgment-rule.js`, run `wf_002ccbf7-097`. At 00:45 the engine and Mission Control builders had finished (full browser run 20 of 20 files, 670 checks, on `d85c928`) and the records builder was working |
| `claude/planner-model-reading` (based on 29) | `b15e4b3` | the single-model planner: what the rules plan with stays the rules' own, and a mapping moves its own requirement and nothing else (`review/z-model-reading.md`) | typecheck, lint and all unit specs pass; 67 checks in the planner spec; reviewed by one independent agent, whose six findings are fixed; its generator (36,000 cases) shows only the decided exemption. The full browser run has not been run on it |
| `claude/enhanced` (the integration line) | `b81dfca` | the model mesh, the planner fix (complete guard), agent connections, the ensemble core and the swarm core merged; a timing check of the MCP spec that failed under load now measures growth | **full check passed at `c7a52b2` on 1 January 07:17**: typecheck, lint, all unit specs (18 files), build, and the full browser run, 21 of 21 spec files, 683 checks, 22 minutes (with two other agents on the machine). The swarm core's third round and the planner's flag alignment are in it. Since 10:20 it also holds the ensemble core's third round, **the judgment rule as of its third repair**, and the ensemble core's repair for the merged line (`d1ba39a`): typecheck, lint and all 23 unit spec files pass there, and the merge passed the full browser run at `f8eed50` (23 of 23 spec files, 840 checks); what came after touches only the ensemble core and its specs. Still to merge: the judgment rule's fourth repair (section V) when it ends |
| `claude/swarm-runtime` and `-a`, `-b`, `-c`, `-exam` (based on 30) | `f32b22b`, moving | the swarm runtime core: candidate A of three won (transitions as data) with six grafts; two review rounds found 29 and 18 problems, all dealt with; 308 checks and 291 examination cases; merged into `claude/enhanced`. See `review/swarm-core-rounds.md`. The second repair was not attacked, and the brief changed after it | workflow `wf-swarm-core.js`, run `wf_599e0681-860`, launched 01:55 with `stopAfterAttack` (the arguments are in `workflows/launch-args.md`) |
| `claude/agent-connections` (based on 29) | `f91b525` | the action gate, an MCP endpoint with three rule-based tools behind a token, the Settings section | two review rounds, 51 demonstrated problems repaired (two partly); the second repair not attacked; see `review/agent-connections-rounds.md` |
| `claude/planning-ensemble` and `-a`, `-b`, `-c`, `-exam` (based on 30) | moving | the ensemble core: candidate B won a three-way competition (all three passed all 255 hidden cases; the judge wrote 21 more where they differed and grafted 13 changes) | workflow `wf-ensemble-core.js`, run `wf_634ab693-700`. Review round 1 found 29 problems, 4 critical, most of them contradictions in the brief. The brief was amended at 00:20 and the fixer restarted on it at 00:25 (the run was stopped and resumed; finished agents came from the cache). The repair (`105475b`) fixed all of them at their cause: 258 checks and 281 examination cases, 54 of the new checks fail on the reviewed code. It showed that on a form of one page no reader's placement could ever be used; the brief was amended again at 01:00 (such a placement becomes a question for a person) for the second round. Round 2 found 23 more (4 critical: a companion date written into another requirement's field, flags landing on the wrong requirement of a reordered list, two inputs that made a job compute for minutes); the second repair (`e226459`) dealt with all of them: 316 checks and 281 examination cases. **The second repair was not attacked.** The workflow ended at 01:52; see `review/ensemble-core-rounds.md` |
| `claude/snapshots/<working copy>` | moving | safety copies of uncommitted work, pushed every ten minutes; never merged, deleted when the work has landed | |

## Open findings and decisions

- **The engine's name reader sets parts of a name aside unread** (`review/z-vocabulary.md`). Found by the attack on
  the agent gate, confirmed by a probe of the engine itself. Not repaired in the engine. To be built after the
  judgment rule lands, on the same line, then the gate is simplified onto the shared reader and attacked again.
- **One model's reading of the objective could change where a plan ends** (`review/z-model-reading.md`). Found by
  the ensemble's reviewers, confirmed on the open pull request's code and on `main`. Repaired for the single-model
  planner on `claude/planner-model-reading`; the ensemble's brief was amended so that no model's hints or wording of
  the target behaviour enter the parse at all. To merge into the pull request line when the judgment rule lands; one
  paragraph of `docs/ENGINE.md` (the one that describes `mergeParsed`) is to be brought in line then, because the
  judgment branch edits next to it.
- **The rules' own commit step fills judgment requirements.** On a form of one screen the rule planner puts every
  fill of the last screen into the commit step, which is `act` with no judgment flag, also for a judgment
  requirement. The engine's write guard (the judgment rule) is what keeps an agent from entering such a value. The
  plan view should say it; to be checked when the judgment rule has landed.
- **Agent connections has no pull request.** None was asked for. The branch is complete as stage 1.
- **The queue behind the judgment rule**, to launch on `claude/enhanced`, two at a time, in pairs chosen so that
  the two touch different code: (1) the vocabulary pass (`wf-name-reader.js`) with the ensemble's wiring
  (`wf-ensemble-wiring.js`); (2) the fleet (`wf-swarm-fleet.js`) with source or ask (`wf-source-or-ask.js`, briefed
  in `designs/source-or-ask.stage1.md`); (3) the two-way guide (`wf-adaptive-guide.js`) with self-improvement
  (`wf-self-improvement.js`). Source or ask comes before the guide because the guide shares its question and its
  list of what a person keeps. Self-improvement comes after source or ask as well: its test set plays a person, and
  its brief was amended on 1 January for the judgment rule (a person in every task, what an alias may not do, the
  text module's caches).
- **Every queued script can stop after its first attack** (`stopAfterAttack: true` in the arguments, in no prompt):
  the coordinator reads the findings and the sentences the reviewers found unclear, amends the brief, and resumes
  without the flag. Launch every stage that way. On the night of 1 January the two running repairs had to be stopped
  mid-work for this; `tools/dry-stop.mjs` and `tools/dry-replay.mjs` check a script before a launch and a resume.
- **The swarm was reworked** (`designs/swarm.md`): it verifies stored plans against the applications as they are,
  by discovering again and grounding every planned action. The runner cannot rehearse a plan without effect, and
  with the judgment rule an agent cannot pass a required judgment field, so a plan is not verified by performing it.
- **The "simulated users" submit for real** in the practice application (`commits: "auto"`, no trust gate), and
  count towards the rate shown as simulation. Known from the source map of 1 January; to be looked at with the
  adaptive guide and the fleet.
- **`needsJudgment` does not flag "Approved by" or "A named approver".** For the vocabulary pass and the review of
  the judgment rule.
- **The judgment rule's second review** (29 findings, 2 critical) showed that recognising a judgment field by words
  keeps missing fields ("Signatory", "Approved by", a percentage with an approval in it). For the third round the
  rule's document gained cause S: a field is a judgment field by its own words too; the flag does not depend on the
  requirement's kind; while a flagged requirement is open, no invented value goes into a choice field or an unbound
  field of that form. The rule under it, **source or ask** (`designs/source-or-ask.md`), becomes a stage of its own:
  every value an agent enters has a source a person can see, or the person is asked.
- A snapshot loop cannot run without end: the platform stops a background command after two hours and asks that an
  endless one is not restarted. A run of eleven rounds ends by itself and is started again at each check-in.

## What was lost on 31 December (never pushed)

1. **Judgment rule.** The first implementation (one commit) and the second pass in progress. The rule and the review
   survive: `review/z-judgment.md`, `review/z-judgment-repair.md`, `review/z-judgment-round1.summary.txt`.
   `notes/judgment-runner-excerpts.txt` holds about 500 lines of the lost `runner.ts` as it was read, for reference.
2. **Planning ensemble core.** The winner of a three-way competition with grafts from the other two, a hidden test set
   of 118 cases, and the fit onto the model mesh. Its brief is lost too. What is known is below.
3. **Swarm runtime core.** Agents with budgets, the transition table, recording and replay drivers, the handoff rule,
   and the fit onto the runner fixes (326 checks; the full browser run passed 19 of 19 files on that base). Its brief
   survives: `designs/swarm-runtime.stage1.md`. The fit report survives: `notes/swarm-fit-report.txt`.
4. **Briefs** for ensembles, the adaptive guide and the model mesh, and the six documents on where each area goes
   later. The model mesh is built, so its brief is not needed again.
5. The reviewers' attack scripts, screenshots, and the stored answers of the live planner measurement.

## What was learned and is written nowhere else

### Planner against a live model (pull request 29 preview, 40 requests: 8 objectives, 5 runs each)
- 37 passed on the first attempt. No garbled or rejected answer, no retry. The 3 failures were timeouts at the
  route's old 8-second limit, all on the ERP objective. The limit is now derived from the host's real 30-second cut.
- Median latency per objective between 3.4 and 5.2 seconds.
- A model flags more requirements as judgment than the rules do (on the CRM all five), and its flags differ between
  runs. Anything that asks a person about judgment fields must work for any number of fields.
- Not yet repeated after the time-limit change: the host was paused.

### Host
- The host cuts a request at 30 seconds (measured: 28 s answered, 35 s and more cut at 30.2 to 30.4 s with a 502).
- The project was paused for exceeded usage on 31 December. No request has been sent to it since, by agreement.

### Judgment rule
- The first implementation attached "judgment" to the plan's action. Reviewers got around it 26 ways. The second-pass
  document replaces five causes: one write guard on the live field; a commit gate that reads no values; recorded
  provenance of context values; one closed door for a person's values; endings read from what happened.
- Product decisions taken in the second pass: "I will enter it myself" also means the person submits; the approval
  dialog shows the source of every value.
- Four of the five sandbox applications have a first-person confirmation box on the commit screen. They are ticked
  by the rules today. The second pass marks them at approval as a statement the person makes by approving.

### Planning ensemble
- Contract of the lost core: an `EnsemblePlanner` with an injected `call` (one member, one job), `takeCalls()` and
  `takeEnsemble()`. Member ids `rules`, `rules:names`, `rules:options`, `model:<provider>`, `decision`. Item ids such
  as `mapping:r3`. Position ids `<route>::<fieldKey>`. Files were `lib/synforma/ensemble/` `table.ts`, `budget.ts`,
  `members.ts`, `positions.ts`, `align.ts`, `readers.ts`, `objective.ts`, `mapping.ts`, `planner.ts`.
- Budget: at most 5 members, 1 round, depth 1, 10 calls, 60,000 tokens; wall clock to be derived from the planner's
  deadlines.
- The competition: three builders (the winner wrote the rules as tables), each 116 or 117 of 118 on a hidden test set
  written by a fourth agent, each with a fault another had handled: one hung on a call that never returned; one
  reported a false dispute on "(line 2)" fields; one applied step modes to the wrong steps, the commit step included.
- Decisions taken for the wiring: members come from the status route's list of models; a job routed to the rules is
  not asked of models; `PLANNER_ENSEMBLE` is a list or off; a `member` parameter only for participating members; a
  vendor's rate limit stops only that member; a constraint nobody stated is rejected and stays visible; silence is
  abstention; a judgment placement is never applied without a person's ruling; the commit step's mode is left to the
  rules; the member limit counts models only; a dropped member keeps its first answers; a ruling stores enough to be
  applied again; the waiting line is supported.
- Disputes become contested claims that a person rules on; a contested claim stops autonomy for that step.
- The rebuilt core (1 January): all three candidates passed the hidden examination, so the judge separated them with
  21 further cases. The reviewers then found what no candidate and no examiner had: the brief itself let one model
  change the form a plan ends on. Decisions in the amended brief: what the rules plan with is the rules' own; every
  difference has an item (kinds `requirement`, `wording`, `reading`); members' hints never touch the commit step;
  rulings are applied first and one at a time, then hints; a ruling the plan cannot follow leaves the dispute open
  (`rulingsUnmet`); `report.judgment` hands the flags to the caller; an option on another form is marked.
- Where a plan ends becomes a question for a person in the wiring stage: a model's reading that leads to another
  form is a dispute of its own.

### Exploration swarm
- Design: explorers never write the final graph. They record transitions; the coordinator runs the ordinary
  `explore()` over the recordings, so its result is the single explorer's by construction.
- The honest result so far: the coordinator still performed 99 of 106 actions itself on the in-memory application
  (7 only when handed complete recordings). Causes, largest first: a worker tries the items of a shared menu that the
  coordinator only opens and closes, and never records the closing (65% of live actions); once live, the coordinator
  stays live until its next fresh load (60% of live actions happen only because of that); areas no worker opened;
  second visits to a page keyed by how the first visit ended.
- Three review rounds on the lost core found 39 problems, 4 critical. Rules that came out of them: a state stands for
  a page plus the pages it was reached through since the load; a recording driver has its own commit barrier and must
  also refuse a switch outside a form; a click the caller declines is not recorded; entries are returned as copies.
- Same-origin iframes share one thread. A swarm can only gain where the single explorer is waiting, not computing.
- If the best coordinator saves little, the single explorer stays the default and the page says so.

### Working method
- A competition (three builders with different strategies, an examiner who writes hidden tests without seeing them, a
  judge who runs everything and grafts) found faults in every candidate that another had handled.
- A panel of three reviewers with different lenses, after one agent builds once for all three, finds more than one
  reviewer with a long list. Reviewers must not rebuild; each gets its own port.
- Reviewers who break one rule at a time in a private copy show which rules no test holds in place.
- A single builder with a long rule produced 26 holes. A rule has to be turned into a few structural causes first.
- A fix is attacked by an agent that is given the claim and not the reasoning. The reviewer of the planner merge
  found that the claim, as worded, was false for the half of the planner the fix had not touched.
- A workflow that may need the coordinator's decision in the middle takes a flag that is in no prompt
  (`stopAfterAttack`), ends early, and is resumed without it: every finished agent comes from the cache.
- A hidden examination written from the brief cannot find a fault of the brief. Reviewers who compare the result
  end to end with the rules alone can. When they report that the brief contradicts itself, the brief is amended
  before the repair starts: a workflow's agents take no messages, so the run is stopped and resumed with
  `resumeFromRunId` and the same arguments, and only the agent that had not finished runs again.

## Check-ins
The session wakes itself at 04:10, 06:20 and 08:05 UTC on 1 January. **The usage window resets at 03:00, 08:00,
13:00 UTC and so on.** The window that ended at 03:00 was spent at about 02:25: both workflows were cut (the judge of
the swarm competition, and the judgment rule's second repair with the whole third round after it) and were resumed
at 03:36 with `resumeFromRunId`. A check-in belongs right after each reset. Each
check-in looks at the machine, resumes a workflow the usage limit cut, starts a bounded snapshot run, and goes on
with the queue above. At 03:40 the judgment rule's second repair was running again (task `w4rp2g37r`; the cut one had pushed its work up
to `3c54ee7`), and the swarm competition's judge was running again (task `w8i9ovrv0`; candidates A, B and C with
171, 172 and 140 checks, an examination of 274 cases; the cut judge had begun to merge candidate A). The swarm brief
was amended at 03:45 from what all four agents reported about it. At 03:52 the swarm run stopped after its first
attack, as asked: candidate A (transitions as data) won with six grafts, the examination has 291 cases, and the three
reviewers found 29 problems (1 critical), most of them the 03:45 amendment not yet built. The brief was amended
again at 04:00 (the clock decides and every context call looks at it; an agent waits for one thing at a time; a
wait is an event; a frame is the pool's only once) and the run resumed for its repair and second round (task
`wnesjnyc8`), which ended at 04:36. At 04:42 one more round was launched for both cores, the swarm's first and then
the ensemble's (`wf-core-round.js`, run `wf_ce9a710d-8c6`, task `w1fbopzht`): each builds the amendment made after
its second repair, is attacked by three reviewers, and is repaired. The swarm's part ended at 05:15: its third round
found 11 things, none above minor, and every earlier repair but one small one held (`e4fc376`, 394 checks and 291
examination cases, merged into `claude/enhanced` at `84efe65`). The ensemble's part was running at 05:25. The
judgment rule's second repair had built cause S by 03:45 and was on its fourth full browser run at 05:20.

**06:20 to 06:40, both repairs stopped and redirected.** The third rounds of the judgment rule (38 findings, 4
critical) and of the ensemble core (19 findings, 3 distinct critical, 9 earlier repairs that did not hold for a
neighbouring case) showed the same thing for the third time in each: a rule written as a list of known harms, and
repairs that answered a miss with more of the same.

- Judgment rule: section S said a requirement is answered "when a field that clearly answers it holds a person's
  value". The second and third repairs built a second word machine from "clearly" (`clearParts`, person words,
  neutral words), and the reviewers went around it: once one field was clear, the rules filled the field that was
  meant. Section U (06:32) takes the test out: on a form that needs a judgment an agent enters only what the plan
  binds to a requirement nobody flagged; every other field is the person's. Cost, stated: the CRM's default run asks
  for three more fields (Opportunity name, Amount, Expected close date). `review/probes/default-plans-and-sources.ts`
  prints, per default objective, what the rules enter and where each value comes from.
- Ensemble core: rules 4 and 7 listed what a hint must not do. The brief now lists what following a ruling or a
  hint may change and refuses everything else (one list of everything a plan does; the field itself, not the
  position; a switch turned on is an entry), reads a model's list by text alone (ids and positions say nothing: the
  model numbers its own list), keeps a hint off a field that asks for a judgment (rule 8), and lets rulings free
  each other in closed groups.
- Both were stopped with TaskStop about twenty minutes into their repairs, their prompts for that one call changed,
  and resumed with the same arguments: judgment task `wnootfn06`, core round task `w8mwzz6yq`. The agents' commits
  and uncommitted changes stayed in the working copies.
- The single-model planner (`lib/synforma/planner/remote.ts`, the coordinator's own code) had the first weakness
  and half of the second, and is repaired (`claude/planner-model-reading` at `072f969`, merged into
  `claude/enhanced`): a model's judgment flags were read by id, then by position, and all of them were dropped when
  its list had a line more or less than the rules'. They are now read by text alone, and a flag on a line that
  matches none flags every requirement the model's list matched no line to. The guard already refused a switch
  turned on (it compares every value); it now compares every other action too, so a mapping cannot press a button
  to reach a field. 11 new checks, 5 of which fail on the code before; the generator shows only the decided
  exemption. To carry into the ensemble with its wiring (brief, point 0.6): a flag is never lost while it could
  belong to a requirement.

**07:45 to 07:55, the merge of the judgment rule prepared.** A trial merge of the judgment branch (its work in
progress at `f68dac4`) into `claude/enhanced` conflicts in two documents only and typechecks, but five unit checks
of the two lines fail for each other: one of the agent-connections spec (a sentence that the repaired word list
now flags) and four of the ensemble's (the judgment rule's planner lets a flagged requirement hold several fields
and no longer enters an option named in a flagged requirement's text; the core assumed one entry a requirement).
So the merge is done on a staging branch, `claude/enhanced-judgment`, in the working copy `staging` (dependencies
installed), and `claude/enhanced` stays green until the staging branch is. The ensemble brief has the amendment for
the merged line (points 29 to 34), and `workflows/wf-merge-fix.js` repairs a module on a merged line and has the
repair checked by an independent agent. Order once the judgment repair has ended: merge into staging, fix the one
agent-connections check by hand, launch the merge fix for the ensemble core on staging together with the
vocabulary pass (told which ensemble checks fail there and are not its own); then the full check on staging,
fast-forward `claude/enhanced`, and the wiring.

**08:50 to 09:00, the judgment rule's third repair landed and was merged on the staging branch.**

- The third repair (`55a191c` on `claude/judgment-fix`) built section U. 37 of 38 findings fixed, one partly (a
  later field with the same name, section and key but another value still ends the run, which is the safe side).
  Its last full browser run passed 21 of 21 spec files (754 checks). Fields asked in the default runs, first and
  second interface version: CRM 5 and 5 (before: 2 and 2), assistant 3 and 3 (before: 0 and 0, now that the word
  list matches "approved" and "reviewer"), billing, data and ERP 0. Two readings it took, both accepted for now: a
  field a person left still stops an agent run (point G), and a field the application filled that no requirement
  covers is asked about with one click to keep it (source or ask will keep it without asking).
- Not done there, by its own report: the 80 flagged runs over the five applications were not repeated after the
  last fixes; `docs/review/judgment-round-2.md` and `-3.md` must be removed before a pull request into main; a link
  named like an accepted value is clicked as navigation (for the vocabulary pass).
- **Fourth attack round**: the script was extended and resumed with `stopAfterAttack` (task `wv276wbzv`, run
  `wf_002ccbf7-097`). Three reviewers attack section U and its repair; the run stops before any repair.
- **Staging**: `claude/enhanced-judgment` at `f8eed50` is `claude/enhanced` plus the judgment branch. The two
  document conflicts keep both sides; one agent-endpoint check changed its example; `docs/ENGINE.md` says how a
  model's flags and mappings are read now. Typecheck and lint pass; every unit spec passes except four checks of the
  ensemble's two specs. The merge fix for those runs on that branch (task `waoz85kyb`, run `wf_5f8a93a2-e91`,
  working copy `staging`). The coordinator's full check of the merge runs in a second working copy, `stagecheck`
  (port 3112).
- Then: fast-forward `claude/enhanced` to the staging branch when the ensemble fix is in and the browser run has
  passed; launch the vocabulary pass and the wiring from there.

**09:18 to 09:25, the judgment rule's fourth attack read and its repair started.** 41 findings (1 critical, 23
major, 17 minor); counts per round are 26, 29, 38, 41, so the number is not falling, but the kind changed: for the
first time no reviewer got a rule to choose a value on the earlier rounds' forms, and the renamed-field variants
hold. The findings are the other places where something is recognised before a value goes in (whether a form needs
a judgment, whether an entry is bound, whether a box is a statement, whether a heading counts), plus the critical
one: an intermediate "Save and continue" ended the record and the person's answers with it, and the final
submission went out with another value. Section V of `review/z-judgment-repair.md` (09:22) removes those places:
the rule of U2 holds on every form, with no form-level test; bound is said of one action and the field the runner
found for it now; no box is ticked for its words; answers stand until the run's last commit. This brings forward
the part of source or ask that was "the guard holds for every form"; the source-or-ask brief and script are to be
brought in line when the repair reports. Repair: task `w1b0eurwn`, same run. Stages that must wait for it because
they touch the same code: the vocabulary pass (reading of groups and words), the fleet (the one resolving function
of runner and driver), source or ask. The ensemble's wiring does not and can start when the merge fix is in.

**09:34, the staging merge passed in the browser.** `claude/enhanced-judgment` at `f8eed50` (the integration line
plus the judgment rule as of its third repair): typecheck, lint and build pass, and the full browser run passed 23
of 23 spec files, 840 checks, in 32 minutes, in a working copy of its own (`stagecheck`). The unit step fails only
on the four known ensemble checks, which the merge fix is repairing. When that fix is in and touches nothing the
application imports, `claude/enhanced` is fast-forwarded to the staging branch.

**10:20 to 10:25, the integration line has the judgment rule, and the ensemble's wiring started.** The merge
fix (three agents: repair, independent check, second repair) ended at `d1ba39a`; the independent check found a
loosened examination check, a case of point 31 that was not built and a flag of the decision model that reached
the commit step, and the second repair fixed all three. `claude/enhanced` was moved forward to `d1ba39a` (all 23
unit spec files pass; the browser run of the merge stands). The staging branch has done its work and the working
copy `stagecheck` is removed. Running now, two workflows:

- the judgment rule's fourth repair (section V), task `w1b0eurwn`, run `wf_002ccbf7-097`, working copy `judgment`;
- the ensemble's wiring, with `stopAfterAttack`, task `ww7j9gtl8`, run `wf_5b319e47-6c8`, working copy `wiring`,
  branch `claude/ensemble-wiring`, port 3107. Four builders, then three reviewers; it stops after the first
  attack for the briefs to be amended.

After the judgment repair: merge it into `claude/enhanced` (through the staging branch again, with a full check),
bring the source-or-ask brief and script in line with what section V already built, then launch the vocabulary
pass and the fleet.

**11:55 to 12:00, the judgment rule's fourth repair landed; two points decided and being built.** The repair
(`2c89d2e` on `claude/judgment-fix`) built section V: all 41 findings fixed, a new spec
`verify/judgment-anyform.spec.ts`, 1,887 unit checks in 16 spec files, the full browser run passing with one retry
of the employee spec (a panel that did not open once). Fields asked in the default runs, first | second interface
version, after it: CRM 4|4 and no box; billing 0|1 and one box; data 1|4 and one box; ERP 3|4 and one box;
assistant 4|5 and one box. That is more than the coordinator estimated, for two reasons it named: section V read a
wizard step called "Review" as a group, and the ERP form does not mark two fields as required. It asked two
questions, answered in section X (11:57):

- an answer to a judgment field that cannot be read back before the commit stops an agent run again (section V's
  wording had dropped that stop, which let the fourth round's critical case through with a note);
- a heading every field of the screen stands under is the screen's own and no group; a legend or a labelled group
  always is one.

`workflows/wf-point-fix.js` (build, independent check, repair) builds section X on the judgment branch: task
`wend0gmg7`, run `wf_8f543871-92d`. The source-or-ask brief and script now start from what sections V and X
already built. Then: merge the judgment branch into `claude/enhanced` through the staging branch with a full
check, and launch the vocabulary pass and the fleet.

**14:45 to 14:55, the wiring's first attack read, the briefs amended.** The four builders finished (`bd67c77`):
the server names participants (`PLANNER_ENSEMBLE`), the browser asks each, disputes are contested claims, a
person rules in Mission Control, Settings offers "Several readers"; the core's nine additions are in, and the
single-model planner uses the shared guard (`lib/synforma/planner/plan-guard.ts`). Full browser run by the fourth
builder: 25 of 25 spec files, 910 checks. The attack (stopped after it, as asked): 31 findings, five rated critical
which are three: a question about a requirement the plan places nowhere stopped no run; the employee guide's two
ways of running went past a disputed step (the builders had said so: that folder was closed to them); a ruling was
silently given up at a later plan. 18 sentences of the briefs could be read two ways. The amendment (stage 2,
points 1 to 19) decides them: a program has open questions or none, and while it has one no agent commits; one
door for every run; what a person decided stands until the person changes it; Synforma does not choose between
readers in what a requirement accepts either; the page says what happened.

In parallel the judgment rule's point fix (section X) was built; its independent check found a critical regression
in the second point (a section that holds only a choice built from toggle buttons or a menu lost its heading, so
the choice was no longer a judgment field and the application's value went out unasked), and the repair for that
is in its browser run. Measured by both agents after section X, fields asked first | second interface version:
CRM 4|4, billing 0|0, data 1|1, ERP 3|3, assistant 3|3, and one box in the approval for each application that
has one.

Order from here: when the point fix ends, merge the judgment branch into a staging line of `claude/enhanced`,
check it in full, move `claude/enhanced` forward; merge that into `claude/ensemble-wiring` and repair what the
two break for each other (one type error is known: the shared guard calls `asksForJudgment` with the heading the
point fix removed); then resume the wiring without `stopAfterAttack`. The vocabulary pass and the fleet start
from `claude/enhanced` as soon as it has the judgment rule's final state.

**15:15 to 15:30, the judgment rule's final state merged twice, and the wiring's repair started.**

- The point fix ended at `3aa185a` on `claude/judgment-fix`: section X built, the critical regression its
  independent check found repaired, 21 of 21 browser spec files (821 checks). Two things it left and the coordinator
  accepts for now, both for the vocabulary pass (they are about how the snapshot names things): a choice made of
  toggle buttons that stands with a real field under one heading over the whole screen has no name of its own, so a
  flagged requirement it answers is reported as having no field and the application's state goes along (the
  approval says so); and toggle buttons inside a fieldset or a labelled group do not get the group's name. The
  rule that a heading of the same rank inside a step ends the step's heading stays as built.
- Staging: `claude/enhanced-judgment` at `b81dfca` is `claude/enhanced` plus that state. One document conflict; two
  ensemble checks changed what they expect (the rules' planner now sets a switch that a requirement holds with that
  requirement's own value, so a hint for the field behind it adds nothing to the switch and is followed).
  Typecheck, lint and all 25 unit spec files pass. The full browser run is running in the `staging` working copy
  (task `brkys2a1y`, port 3112); when it passes, `claude/enhanced` moves forward and the vocabulary pass starts.
- Wiring: the staging line was merged into `claude/ensemble-wiring` (`5fd98c4`). Two conflicts kept on both sides,
  one call of the shared guard changed, five checks of `ensemble.spec.ts` failing and listed in
  `docs/review/ensemble-wiring-merge.md` there. The wiring workflow was resumed without `stopAfterAttack` (task
  `wayp5e847`, run `wf_5b319e47-6c8`): the repair of round 1 runs, on the amended brief (points 1 to 20), then a
  second attack and repair.

**15:57, the integration line has the judgment rule's final state; the vocabulary pass started.** The staging
merge `b81dfca` passed the full check (typecheck, lint, 25 unit spec files, build, 23 of 23 browser spec files with
907 checks in 33 minutes), and `claude/enhanced` was moved forward to it. On it: the model mesh, the planner
fixes, agent connections, the ensemble and swarm cores, and the judgment rule through section X. Running now, two
workflows:

- the wiring's repair of round 1, then its second attack and repair: task `wayp5e847`, run `wf_5b319e47-6c8`,
  working copy `wiring`;
- the vocabulary pass with `stopAfterAttack`: task `w8150kpsn`, run `wf_40a38e9b-94b`, working copy `names`, branch
  `claude/name-reader`, port 3110. Three builders (the reader of control names; the agent gate on it; the judgment
  words, where much is already done), then three reviewers; it stops after the first attack.

Waiting for a slot: see "The order from here" under 17:06 below.

**17:06 to 17:25, the next two stages' briefs read once more before they are built, and one thing found.**
While both workflows ran, the coordinator read the briefs of the fleet and of source or ask against the lesson of
the judgment rule's four rounds (a rule that lets something happen because a name was recognised is gone around;
say what may happen and refuse the rest), and against the code as it is now.

- **Source or ask** (`designs/source-or-ask.stage1.md`, rewritten; its last section lists the five changes). A
  requirement names a value only when every one of its words is accounted for; the record and the examples
  Synforma seeds in the work context give suggestions and are no source; a standing value is an entry of the
  work context a person wrote, entered only under the field's exact name (today `contextKeyFor` matches by a
  share of like words, 0.6: a score that lets a value in); drafts come from three places and no model or rule
  composes one; the write function takes the source. By the coordinator's reading two values in all five default
  objectives are then entered by an agent alone on a first run ("The material group Office equipment selected",
  "Row level security enabled"); the rest is asked, with a draft where there is one.
- **The fleet** (`designs/swarm-fleet.stage2.md`): an agent's driver says what it may click; a set-up plans one
  application at a time; a stored check holds no value; a missing control is told apart from a dispute.
- **Found: "discovery never commits" rests on a list of known harms.** The vocabulary pass's first builder
  (`e15ddad`, report in `review/name-reader-builder-1.json`) measured what discovery tries. A menu item is tried
  unless its name holds a known word for a commit or something destructive: "Rotate key", "Mark as nurturing",
  "Duplicate project" are tried, and only the way the practice applications are built keeps that harmless.
  Decided: discovery goes behind a shield under which an application can write nothing that outlives the
  exploration (`designs/discovery-shield.md`): storage kept in the page, requests that are not reads refused, the
  stored state compared before and after, and what a control did recorded, where it adds care to a run. It is the
  first of four builders of the fleet stage now.
- **Four decisions for the vocabulary pass's repair** (`review/z-vocabulary.md`, "Decided on 1 January at
  17:22"): agreement in a dialog asks whatever the title says; a number with a sign is not a plain number; a form
  that a dialog covers is still read before a consequential click; discovery's care with menu items is stated as
  a limit until the shield exists.

**18:05 to 18:15, the wiring's second attack read, its repair stopped and redirected.** Check-in at 18:05: the
same machine, both workflows alive. The wiring's first repair had ended at `e182d34` (30 of 31 fixed, one partly;
25 of 25 browser spec files, 977 checks; report in `review/ensemble-wiring-fix-1.json`), and the second attack was
in: 29 findings, five rated critical, fifteen unclear sentences of the briefs (`review/ensemble-wiring-attack-2.json`).
They come down to three things the briefs had left open: a list of requirements that models wrote was in force
like the objective's own (where the objective has no list, one model's list chose the form, up to a plan that
ends on "Close account" with no question; and a model that words the list differently at the next plan made a
person's "I do this myself" and a reader's flag fall away); what a person ruled on was found by its words in one
place and by its number in another (a line added above lost or overwrote rulings); and a model's reading of what
a requirement accepts was merged into the rules' reading ("not Prospecting" supported accepting Prospecting).
The second repair had run for twenty minutes and was closing these by recognising more cases (a question only
where an end "destroys or sends"), so it was stopped (TaskStop) and the briefs were amended: stage 2 now begins
with points 21 to 38 (a list no person wrote is a proposed reading that a person accepts before anything is
planned from it, for one model as for several; the list of an unchanged objective is kept; one key for what a
person decided, the requirement's exact words; a model's reading of what a requirement accepts is compared as a
whole and merged into nothing; a model's name reaches a browser only when it has the form of a name and is part
of no other variable of the server; one source for every sentence on the page). Stage 1 has "Changed by the
wiring's second review". The repair's prompt for round 2 gained one paragraph; a journal replay shows every
earlier prompt unchanged. Resumed with the same arguments.

**20:00 to 20:10, the vocabulary pass's first attack read, twelve decisions, its repair started.** The three
builders ended at `76d5cbf` on `claude/name-reader` (reports in `review/name-reader-builders.json`): the reader of
control names accounts for every part of a name; the agent gate reads only through the engine's readers and keeps
nine rules of its own; the list of judgment words gained the acts it lacked. 24 of 24 browser spec files, 933
checks; discovery and the default runs on the five applications unchanged except that the CRM's "I understand" is
put to the person. The first attack: 29 findings, five rated critical, nineteen unclear sentences
(`review/name-reader-attack-1.json`). Most are the reader letting a click through because it recognised something,
in a form of words its lists lack: "Cancel" is a way out in "Terminate membership?"; "Archive report" is tried as
a menu item because "report" makes "archive" a noun; "I understand" is clicked on a page that marks no dialog; and
two are about acting: discovery read one control and clicked another that the driver found in its place, and a
run flipped a switch outside a form without asking. Decided (`review/z-vocabulary.md`, "Decided on 1 January at
20:04 UTC"): in a dialog nothing is safe by its name and discovery leaves one by Escape or by loading the page
again; a word that agrees is unknown wherever it stands, and is never clicked for a person whatever the setting for
commits; a listed word counts wherever it stands in a name; an entry is a draft only inside a form; the verdict
belongs to the control that is clicked; one reader for a step of the form; nothing of a dialog's words is stored;
the gate answers as Synforma would act; a step that holds a judgment field is guided, the commit step included.
What it costs is to be measured, and the repair stops if a form that a default objective needs is no longer
found.

**21:25 to 21:40, the wiring's second repair landed; one change by hand; a third review started.** The repair
ended at `bfbd712` on `claude/ensemble-wiring`: all 29 findings fixed by cause along points 21 to 38
(`review/ensemble-wiring-fix-2.json`); typecheck, lint, 28 unit spec files, build and the full browser run (27 of
27 spec files, 1,039 checks). An objective without a list now gives no plan until a person accepts a reader's
list ("Is this what you mean?", with where the rules' plan from it ends), also with one model; the list of an
unchanged objective is kept; rulings, take-ons and flags go by a requirement's exact words; a reader's view of
what a requirement accepts only ever asks for a person; who is asked and what is open each come from one
function. Confirmed as the repair read them: a model variable that plainly holds a key or token is left out and
not called (its name would carry the secret to a vendor); a name shorter than eight characters is not looked for
inside other settings; a program stored before this change whose list only a model wrote is shown as not
accepted. Changed by the coordinator by hand (`67d42ad`): the form of a name refused every at-sign, which
withheld names such as `@cf/meta/llama-3.1-8b-instruct` and `name@20240620` and made two such models one
participant; an at-sign now passes in front of a name, or once before a version that begins with a digit or a
digest. All unit specs pass on it. Because the second repair built a new step and no review was scripted after
it, a third round of review was started on the same run, ending after its attack (`rounds: 3`,
`stopAfterAttackRound: 3`).

**22:00 to 22:10, the wiring's third attack read, and its third repair started.** 24 findings, three rated
critical, which are one: after a person accepts a list, a single model's placements, or the decision model's,
decide on which form the plan ends, with no question (`review/ensemble-wiring-attack-3.json`). The page had shown
another end, or had promised to ask; only the ensemble had the destination question, and the coordinator's own
exception for the single-model planner ("where the rules have no plan at all, a model's mappings still make one")
was the way through. Decided (stage 2, points 39 to 52): a plan is in force only when it ends where the rules
alone end it from the person's list, for every planner and every objective, and any other plan is an option in
the destination question; an end is plain only when the reader classes the name of its commit control as a
commit, not because the control submits its form; what a person has is not given up when no reader answers; a
flag of an accepted reading is a flag like any other; one source for who is asked, now also for the buttons of
the Discover phase and for the decision model's part in discovery; a model's words are shown as a model's on
every page; and a model's name reaches a browser only when the code ships that id or when an endpoint answered a
request for it, with participants addressed by their place in the list (a form cannot tell a key from a name).
The run was resumed with `rounds: 4` and `stopAfterAttackRound: 4`: the third repair, then a fourth review.

**The order from here.** Running: the wiring's third repair (started 22:05, the same run `wf_5b319e47-6c8`), and
the vocabulary pass's first repair (resumed 20:05, the same run `wf_40a38e9b-94b`). Next check-in: 23:05 UTC
(`trig_01LVfQqiUmU5N4kB6HPTkGaA`). When both have
landed on `claude/enhanced` (each through the staging branch with a full check), the fleet and source or ask
start as the second pair, each with `stopAfterAttack`; both briefs name that base and tell their first agent to
stop if a part is missing. Section Y of the judgment rule (a choice of buttons has a name) is built after the
vocabulary pass, as a point fix, when a slot is free. Then the two-way guide and self-improvement.

## Ports and places
Builders use one port per working copy (3100 upward); a reviewer panel uses `3200 + (port - 3100) * 10 + 1..3`.
Unit specs: `node scripts/ci/run-unit-specs.mjs [filter]`. Browser specs:
`CHROMIUM_PATH=/opt/pw-browsers/chromium PORT=<port> node scripts/ci/run-e2e.mjs [--only a,b]`.
