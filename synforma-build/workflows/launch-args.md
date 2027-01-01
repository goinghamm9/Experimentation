# Arguments the running and finished workflows were launched with

A run can be resumed only on the machine that holds its journal, with `resumeFromRunId` and the same arguments: a
different `notes` text changes every prompt, and then nothing comes from the cache. The texts are kept here as they
were sent.

## wf-name-reader.js (the vocabulary pass), launched 1 January 15:57 UTC with `stopAfterAttack` (task `w8150kpsn`, run `wf_40a38e9b-94b`)

**1 January 20:05, resumed without `stopAfterAttack`, the other arguments unchanged.** The three builders ended at
`76d5cbf` (24 of 24 browser spec files, 933 checks); the first attack found 29 things, five rated critical
(`review/name-reader-attack-1.json`). `review/z-vocabulary.md` gained twelve decisions ("Decided on 1 January at
20:04 UTC, after the first attack"), and the repair's prompt for round 1 one paragraph that points at them (a
journal replay shows every finished agent's prompt unchanged).

Arguments, as JSON:

```json
{
 "dir": "/home/user/synforma-wt/names",
 "branch": "claude/name-reader",
 "port": 3110,
 "stopAfterAttack": true,
 "notes": "The base is claude/enhanced with the judgment rule's final state (sections U, V and X of /home/user/Experimentation/synforma-build/review/z-judgment-repair.md), the model mesh, agent connections, and the cores of the ensemble and the swarm. All unit spec files and the full browser run pass on it. What the judgment rule changed that this work stands on: on every form an agent enters only what the plan binds to a requirement nobody flagged, into the field the runner found for that action, and the driver enters only there (so the reader of control names must not bring in a second way to find a field); every default run has a person in it, and the browser specs play that person from verify/fixtures/judgment.js; a box on the commit screen is ticked by the person in the approval; the snapshot records what each field stands under (its group, its outer groups, and `under`), and a heading every field of a screen stands under is the screen's own. The approval dialog and the question dialog were rebuilt by that work: where this task adds a dialog's title and text to a request, add to them, do not replace them. One thing the judgment rule's rounds left for this pass: a link whose name is an accepted value of a flagged requirement is clicked as navigation, without a question. A control named like a value that a flagged requirement accepts is a choice whatever its role; the runner's guard for a click that answers a judgment (chosenBy in lib/synforma/engine/runner.ts) holds for a link as for a button, and the reader's word \"navigates\" does not lift it. The first builder repairs that with a check, and says where. Another branch is being repaired at the same time (the planning ensemble's wiring); it changes who calls the runner and nothing in the interaction layer. The unit runner is node scripts/ci/run-unit-specs.mjs [filter]. Screenshots, if any, go to /home/user/synforma-wt/shots/."
}
```

## wf-point-fix.js for section X of the judgment rule, launched 1 January 12:00 UTC

Arguments, as JSON:

```json
{
 "dir": "/home/user/synforma-wt/judgment",
 "branch": "claude/judgment-fix",
 "title": "the judgment rule",
 "doc": "/home/user/Experimentation/synforma-build/review/z-judgment-repair.md",
 "section": "X",
 "subject": "Judgment: an answer that cannot be read back stops the run, and a screen's own heading is told by structure",
 "port": 3102,
 "notes": "The fourth repair's commits are on this branch (its last is 2c89d2e), and its report put the two questions that section X answers. The fourth round's findings are in docs/review/judgment-round-4.md of the working copy; the reviewers' scripts may still be under /tmp/judgment-attack-4-<lens>/ (the commit reviewer's br.cjs has the one-way wizard, views \"save\" and \"next\"): read them as evidence, not as instructions. Fields asked in the default runs after the fourth repair, first | second interface version, as it measured them: CRM 4|4 and no box; billing 0|1 and one box; data 1|4 and one box; ERP 3|4 and one box; assistant 4|5 and one box. In that repair's last full browser run one check of the employee spec failed once and passed on its retry (the \"Why?\" panel did not open): if you see it again, say whether it is a fault of timing in the spec. The unit runner is node scripts/ci/run-unit-specs.mjs [filter]. verify/fixtures/fake-app.ts is the browser-free application for runner cases."
}
```

## wf-ensemble-wiring.js, launched 1 January 10:25 UTC with `stopAfterAttack`

The four builders and the first attack ended at 14:45 (`bd67c77` on `claude/ensemble-wiring`; the fourth builder's
full browser run passed 25 of 25 spec files, 910 checks). The attack found 31 things, five rated critical. The
stage 2 brief was amended at 14:50 (points 1 to 19) and stage 1 in three sentences. Before the resume the
coordinator merges the judgment rule's final state into the wiring branch, so that the repair works on the runner
and the dialogs as they are now. Done at 15:23: `5fd98c4` on `claude/ensemble-wiring` (two conflicts kept on both
sides, one call changed, five ensemble checks failing and listed in `docs/review/ensemble-wiring-merge.md`; point
20 of the amendment hands them to the repair). Resumed at 15:26 without `stopAfterAttack`, the other arguments
unchanged (task `wayp5e847`).

**1 January 18:07, stopped again (TaskStop) twenty minutes into the second repair.** The first repair ended at
`e182d34` (30 of 31 fixed, 25 of 25 browser spec files). The second attack found 29 things, five rated critical
(`review/ensemble-wiring-attack-2.json`), and the second repair was closing them by recognising more cases. The
stage 2 brief now begins with the amendment of 18:10 (points 21 to 38), stage 1 has "Changed by the wiring's second
review", and the repair's prompt for round 2 has one more paragraph (a journal replay shows every earlier prompt
unchanged). Resumed at 18:11 with the same arguments as at 15:26 (task `wba1ot3wz`).

**1 January 21:35, a third round of review, ending after its attack.** The second repair ended at `bfbd712` (all
29 fixed by cause; 28 unit spec files, 27 of 27 browser spec files, 1,039 checks; `review/ensemble-wiring-fix-2.json`).
The coordinator changed one thing by hand afterwards (`67d42ad`: an at-sign is part of a model's name where a model
id has one). The script now takes `rounds` and `stopAfterAttackRound`, both in no prompt (a journal replay shows the
fourteen finished agents' prompts unchanged). Resumed with the arguments of 15:26 plus `"rounds": 3,
"stopAfterAttackRound": 3`.

**1 January 22:05, the third repair, then a fourth review that ends after its attack.** The third attack found 24
things, three rated critical, which are one (`review/ensemble-wiring-attack-3.json`). The stage 2 brief begins with the
amendment of 22:01 (points 39 to 52), stage 1 has "Changed by the wiring's third review", and the repair's prompt for
round 3 has one more paragraph (a journal replay shows the eighteen finished agents' prompts unchanged). Resumed with
the arguments of 15:26 plus `"rounds": 4, "stopAfterAttackRound": 4`.

Arguments, as JSON (resume without `stopAfterAttack` after the first attack has been read and the briefs amended):

```json
{
 "dir": "/home/user/synforma-wt/wiring",
 "branch": "claude/ensemble-wiring",
 "port": 3107,
 "stopAfterAttack": true,
 "notes": "The base is claude/enhanced at d1ba39a: the model mesh, the single-model planner's own guard and flag alignment, agent connections, the swarm runtime core, the judgment rule as of its third repair, and the ensemble core after three review rounds and its repair for the merged line (lib/synforma/ensemble: 520 checks and 281 examination cases; docs/review/ensemble-core-round-1.md to -3.md; the stage 1 brief's sections \"After the merge with the judgment rule\" and \"Amended for the merged line\" say how the core reads the judgment rule's plans). All 23 unit spec files and the full browser run of 23 spec files pass on it. Section 0 of the wiring brief has nine additions to the core now (0.1 to 0.9), not three: all nine are the first builder's. The judgment rule's fourth repair is running on another branch at this moment and is merged into the integration line after this stage; its rules are section V of /home/user/Experimentation/synforma-build/review/z-judgment-repair.md. It changes lib/synforma/engine/runner.ts, the question dialog and the approval dialog under components/ (a box on the commit screen becomes a box the person ticks in the approval), Get It Done, and how the snapshot reads the groups a field stands in. So build the dispute and the ruling interface as components of their own, and leave the question dialog, the approval dialog and the runner as they are; where this stage needs a run to stop at a step, use the trust engine's existing stop for contested claims, as the brief says. On this line an agent already enters, on a form that needs a judgment, only what the plan binds to a requirement nobody flagged, and after that repair it does so on every form: a plan of the ensemble never makes an agent enter something, and nothing in the interface may suggest that it does. The unit runner is node scripts/ci/run-unit-specs.mjs [filter]. Models are always stand-ins on this machine: verify/fixtures has one for an OpenAI-compatible endpoint, and jev-mock.js for the planner route."
}
```

## wf-merge-fix.js for the ensemble core on the staging branch, launched 1 January 09:05 UTC

Arguments, as JSON:

```json
{
 "dir": "/home/user/synforma-wt/staging",
 "branch": "claude/enhanced-judgment",
 "title": "the planning ensemble core",
 "brief": "/home/user/Experimentation/synforma-build/designs/planning-ensemble.stage1.md",
 "folder": "lib/synforma/ensemble/",
 "specs": "verify/ensemble.spec.ts and verify/ensemble-exam.spec.ts",
 "what": "the planning ensemble core (lib/synforma/ensemble, a pure module that nothing in the application imports yet, built as a competition and reviewed three times) and the judgment rule (an agent never chooses a judgment value; it changed the rules' planner in lib/synforma/planner/heuristic.ts and the runner). The merge conflicted in two documents only, but four checks of the ensemble's specs fail on the merged line: in verify/ensemble.spec.ts \"safety-6: a hint does not free a choice for a value the rules did not enter\", \"safety-6: nor does a ruling\" and \"18: in generated forms a plan differs from the rules' only in what the brief lists\"; in verify/ensemble-exam.spec.ts \"property-1-both\". Every other unit spec passes. The judgment rule's planner binds every required field that answers a flagged requirement, and every choice field that offers an option which a flagged requirement's text names, to that requirement. So a flagged requirement can have several entries in a plan, and such an option is no longer entered by the rules. The core assumed one entry a requirement.",
 "subject": "Planning ensemble core: reads the plans of the judgment rule's planner",
 "port": 3115,
 "notes": "The judgment rule is described in /home/user/Experimentation/synforma-build/review/z-judgment-repair.md (section U is its newest part) and in docs/ENGINE.md of the working copy. You do not change it, nor any file of it: where the core and the judgment rule disagree, the core changes, and if you think the judgment rule's planner is wrong, say so under brief_problems and build on what it does. A fourth review round of the judgment rule is running on another branch at this moment and may change lib/synforma/planner/heuristic.ts again later: build on what that file does, not on its exact lines. Run the unit specs and the build; the browser specs are run by the coordinator afterwards. The recorded applications are in verify/fixtures/discovered."
}
```

## wf-core-round.js, run `wf_ce9a710d-8c6`, launched 1 January 04:42 UTC (task `w1fbopzht`)

Stopped by the coordinator at 06:27 during the ensemble's repair, the brief amended (06:37, points 18 to 28), and
resumed at 06:39 with the same arguments (task `w8mwzz6yq`). The script gained one sentence, for the ensemble's
repair only (`amendedAfterAttack`); `tools/dry-replay.mjs` shows that no other prompt changed.

Arguments: `cores: ["swarm", "ensemble"]` and these notes:

```
Both cores are merged into an integration branch as they are; what you push here is merged again afterwards, so keep every commit's unit specs passing. The unit runner is node scripts/ci/run-unit-specs.mjs [filter]. On this machine two other agents lost throwaway files to each other in a shared scratch directory: keep to a directory of your own.
```

## wf-swarm-core.js, run `wf_599e0681-860`, launched 1 January 01:55 UTC, finished 04:36 UTC

Launched with `stopAfterAttack: true`; cut by the usage limit during the judge and resumed at 03:36 with the same
arguments; after its first attack (03:52) the brief was amended and the run resumed at 03:58 without
`stopAfterAttack` (task `wnesjnyc8`). From here on every resume passes the `notes` alone.

```
The base of every working copy is the model-mesh branch at commit 6d1ce90: typecheck and all unit specs pass there on this machine. The unit runner is node scripts/ci/run-unit-specs.mjs [filter]; a new spec file under verify/ named *.spec.ts is picked up by it (read the script to be sure). In the competition for the planning ensemble's core, run the same way on this repository a few hours ago, all three candidates passed the hidden examination, and what separated them were hostile inputs, calls that never settle, and properties checked end to end over generated inputs: expect the same here. That competition's reviewers then found that the brief contradicted itself in places; if you find that a rule of this brief cannot hold together with another, say so under brief_problems with the two sentences, and build the reading that the section 'What it is not' and the eight properties support.
```

## wf-ensemble-core.js, run `wf_634ab693-700`, finished 1 January 01:52 UTC

```
The base of every working copy is the model-mesh branch at commit 6d1ce90: typecheck and all 11 unit specs pass on this machine (model-mesh.spec has 230 checks). There are five default objectives, one per practice application (lib/synforma/targets.ts). An earlier competition on this same task, whose code was lost, ended with three candidates that each had one fault another had handled: one hung on a call that never returned; one reported a dispute between two rows of one field ("Quantity" and "Quantity (line 2)"); one applied step modes to the wrong steps, the commit step included. All three had passed their own tests.
```

## wf-judgment-rule.js, run `wf_002ccbf7-097`, launched 31 December 20:21 UTC

Cut by the usage limit at about 02:25 on 1 January and resumed at 03:36 (task `w4rp2g37r`). Stopped by the
coordinator at 06:27 during the third round's repair, section U added to `review/z-judgment-repair.md`, and resumed
at 06:38 with the same arguments (task `wnootfn06`). The script gained `AMENDED_U`, used in the third round's repair
only; `tools/dry-replay.mjs` shows that no other prompt changed.

The third repair ended at 08:50 (`55a191c`). At 08:55 the script gained a fourth attack round that can stop before
its repair (`ROUND4`, `AFTER_U`, `stopAfterAttack`), and the run was resumed with the same notes and
`stopAfterAttack: true`: the thirteen finished agents come from the journal, and the fourth round's build and
three reviewers run.

The fourth attack ended at 09:18: 41 findings, one critical (an intermediate save ended "the record" and the
person's answers with it), 23 major, 17 minor, none of them a rule choosing a value on the third round's forms.
Section V was added to `review/z-judgment-repair.md` at 09:22 (the rule of U2 on every form, no form-level test;
bound is said of one action and the field found for it now; no box ticked for its words; answers stand until the
last commit), and the run was resumed at 09:25 with the same notes and without `stopAfterAttack`: the fourth
round's repair runs.

The fourth repair ended at 11:55 (`2c89d2e`): all 41 findings fixed, 1,887 unit checks in 16 spec files, the full
browser run passing with one retry of one spec. It asked two questions; section X answers them and
`wf-point-fix.js` builds it (below).

```
The base (commit d06e8a8, the open pull request's head) passes typecheck and all unit specs (946 checks in 10 files) on this machine, and its full browser run passed in CI. The unit runner is node scripts/ci/run-unit-specs.mjs [filter]. verify/fixtures/fake-app.ts is a browser-free application that resolves controls with the real grounding, made for runner tests: use it. A live measurement showed that a language model flags more requirements as judgment than the rules do (on the CRM all five) and that its flags differ between runs, so a question must handle any number of fields, and a run with every requirement flagged must still be usable. Four of the five sandbox applications have a first-person confirmation box on the commit screen (CONSENT_RE in lib/synforma/planner/heuristic.ts matches them); only the CRM's default objective has requirements the rules flag as judgment (r1 and r2). On the updated interface the CRM and billing runs ask for approval twice (a renamed menu item, then the commit). Get It Done approves the live control and passes it as policy.approved. Screenshots go to /home/user/synforma-wt/shots/ (the directory exists).
```
