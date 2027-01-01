# Arguments the running and finished workflows were launched with

A run can be resumed only on the machine that holds its journal, with `resumeFromRunId` and the same arguments: a
different `notes` text changes every prompt, and then nothing comes from the cache. The texts are kept here as they
were sent.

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

```
The base (commit d06e8a8, the open pull request's head) passes typecheck and all unit specs (946 checks in 10 files) on this machine, and its full browser run passed in CI. The unit runner is node scripts/ci/run-unit-specs.mjs [filter]. verify/fixtures/fake-app.ts is a browser-free application that resolves controls with the real grounding, made for runner tests: use it. A live measurement showed that a language model flags more requirements as judgment than the rules do (on the CRM all five) and that its flags differ between runs, so a question must handle any number of fields, and a run with every requirement flagged must still be usable. Four of the five sandbox applications have a first-person confirmation box on the commit screen (CONSENT_RE in lib/synforma/planner/heuristic.ts matches them); only the CRM's default objective has requirements the rules flag as judgment (r1 and r2). On the updated interface the CRM and billing runs ask for approval twice (a renamed menu item, then the commit). Get It Done approves the live control and passes it as policy.approved. Screenshots go to /home/user/synforma-wt/shots/ (the directory exists).
```
