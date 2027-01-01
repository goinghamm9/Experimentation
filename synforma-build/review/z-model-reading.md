# One model's reading of the objective can change where a plan ends

Found on 1 January by the reviewers of the planning ensemble's core (safety-1, safety-2, rules-2, honesty-2 in
`docs/review/ensemble-core-round-1.md` on branch `claude/planning-ensemble`), who noted that the single-model planner
does the same. Confirmed by running it on the code of the open pull request (`d06e8a8`); `main` has the same merge.

## What happens

`RemotePlanner.parseObjective` lays a model's reading over the rules' own (`mergeParsed`). Three of the fields it
takes from the model decide what the rules then plan, and `inferWorkflow` measures its ceiling ("never more
automation than the rules give without the model") against the plan of the parse the model has already changed. So
the ceiling moves with the model.

| | Objective and application | The rules alone | With one model's reading |
|---|---|---|---|
| A | "I want clerks to finish the form. 1. Budget owner"; two forms with a field "Budget owner": New invoice (Create invoice) and New return (Submit return). The model answers the rules' own reading with `objectHints: ["return"]` | the plan ends on New invoice, commit "Create invoice" | the plan ends on New return, commit "Submit return". The judgment requirement moved to another form |
| B | "I want reps to log an order note. 1. Order note"; one screen with the field and the buttons "Delete order" and "Back". The model's `targetBehavior`: "Log an order note without having to cancel anything" | one step, assist: fill Order note. No commit step | one step, act, commit: fill Order note, click "Delete order" |
| C | "I want reps to log an order note. Never share prices with the customer. 1. Order note". The model's `policyConstraints`: ["Be friendly"] | constraints: "Never share prices with the customer." | constraints: "Be friendly". The stated constraint is gone |

In B the run itself would still stop: a click on "Delete order" is never performed by an agent. But the plan shows a
destructive commit, and the field's filling went from a reviewed step to an automatic one.

The probe is `review/probes/remote-hints.ts` in this folder (run it from a working copy of the product with
`npx tsx <probe> <working copy>`); the three cases above are its whole input.

## Cause

`mergeParsed` in `lib/synforma/planner/remote.ts`:

- `targetBehavior: llm.targetBehavior || base.targetBehavior`. `terminalCommit` in the rule planner reads the target
  behaviour to decide whether a destructive button may end the run.
- `objectHints: base.objectHints.length ? base.objectHints : llm.objectHints`. The rule planner gives the form whose
  route or heading matches the object hint a full extra point, more than any single field.
- `policyConstraints: llm.policyConstraints.length ? llm.policyConstraints : base.policyConstraints`. The model's list
  replaces the rules'.

And in `inferWorkflow`: `rules = dryRun(input.parsed)`, where `input.parsed` is the merged parse.

## The rule

What the rules plan with is the rules' own, unless the rules found nothing to plan.

1. **Target behaviour**: always the rules'. It is the person's own sentence. A model's paraphrase adds nothing a
   person needs, and it steers which button may commit.
2. **Object and entry hints**: the rules' own when the rules found a requirement list. A model's hints are used only
   when the rules found no list at all: then the list, the hints and so the whole plan are the model's reading, the
   rules have no plan of their own to protect, and the plan says which model read it.
3. **Constraints**: the rules' constraints stay. A model's are added to them, never put in their place.
4. Title, population and success definition stay as they are today: words a person reads, which decide nothing.

The planning ensemble is stricter (its brief, amended the same day): no model's hints at all, and where a plan ends
becomes a question for a person in its next stage.

## Second half: the mappings (found by the review of the fix)

One reviewer attacked the first fix (`942b442`) with a generator of small applications, objectives and model answers
(`review/probes/planner-fuzz.ts`, 36,000 cases over three seeds) and by breaking each changed line. The merge held:
no answer to the objective job changed a plan beyond lowering modes. The mapping job did not, and never had. With the
rules' own reading of the objective and mappings at confidence 0.5 alone (`review/probes/planner-mapping-cases.ts`):

| | What the model's mappings did |
|---|---|
| F1 | Two mappings of requirements the rules had left out moved the whole plan to another form with another commit button. A requirement the rules had placed with a score of 1.00 was dropped on the way. One mapping was enough where the rules' own match was weak. A plan without a commit step got one |
| F2 | One mapping moved a filling from a reviewed step into the commit step, which is automatic |
| F3 | Where the rules had no plan at all, one mapping made a plan with a commit step |
| F4 | Where the rules found no list, the model's requirement ids were used as given. Two requirements with the id `r1` hid each other from every lookup by id, a judgment flag included; an id such as `r-2` was typed into the field as text |
| F5 | A constraint the rules already held was added again when the model quoted it |
| F6 | Judgment flags of a list of the same length were taken by position, so a model that answered in another order flagged the wrong requirement |

In 12,000 generated cases with a list (seed 11) the old guard let mappings alone change the end of a plan 127 times,
give a plan with steps a commit step 61 times, change the route of a plan without a commit 23 times, and move a
filling to a more automatic step 18 times. The guard compared judgment requirements only.

### The rule for mappings (`b15e4b3`)

Where the rules have a plan, hints are applied one at a time, each on top of those kept before it. A hint is used
only when the plan with it:

1. ends on the same form with the same commit controls;
2. leaves every other requirement in its field, on its step, and no less carefully filled;
3. does not put its own requirement into the commit step, or take it out;
4. does not have its own requirement filled with less care than before;
5. does not put it into a field that holds another requirement;
6. does not make the rules enter a value they did not enter before.

So a good hint is no longer lost with a bad one. The planning ensemble's amended brief has the same rules.

**Decided, F3:** where the rules have no plan at all there is nothing of theirs to move, and the model's mappings
make the plan, as before. That includes a judgment requirement the rules could not place: the model may say which
field it is, and the value stays the person's by the engine's guard for judgment fields. This branch therefore
belongs on the line only together with the judgment rule.

Also fixed: a model's own list is numbered by the client (F4); flags are read by id when the model kept the rules'
ids (F6); a sentence the rules hold as a constraint or as a requirement that is not a field is not added again (F5).

### Checked

- `verify/remote-planner.spec.ts`: 67 checks. Of the 29 new ones, 6 fail on `d06e8a8` and 10 more on `942b442`.
- The generator on `b15e4b3`, seeds 11, 22 and 33, 12,000 cases each: the only difference to the rules' plan that is
  left is the decided one (a commit where the rules had no plan: 2,157, 2,196 and 2,169 cases). The generator does
  not look for two requirements in one field or for a new value; the spec's own cases hold those two.
- Typecheck, lint and all unit specs pass. The full browser run has not been run on this branch: no browser spec
  plans with a model.

### Third part: every value a plan enters (`36108ba`)

The planning ensemble's second review round showed two things its guard missed (its findings honesty-1, honesty-2,
rules-10 and safety-r2-1). The single-model planner's guard, written the same night, missed both too
(`review/probes/planner-companion-and-option.ts`):

- **The date that goes with a requirement.** A requirement with a time window ("within 30 days") mapped to a field
  brings a calculated date into the date field beside it. That date field held another requirement, a judgment one:
  one field, two values, the later entered over the earlier. The other way round too: a mapping put a requirement into
  a field that held another requirement's date.
- **An option taken away.** The rules enter an option that a requirement's text names ("Crimson"). A mapping of
  another requirement onto that choice field removed it, and nothing said so.

The guard had compared where each requirement's own value went. It now compares every value the plan enters: a hint
may change what is entered for its own requirement, its date included, and nothing else; and neither may land in a
field that holds another requirement's value or a value the rules took from a requirement's text.

The planner spec has 71 checks on the branch (73 on the integration line, which has two of the model mesh's own); three
of the four new ones fail on `b15e4b3`. The generator was taught to see a field written twice and a value gone, and on
4,000 cases it found neither against the old guard: its forms seldom put a field and its date field side by side.
These two are held by the spec's own cases, not by the generator. On the completed guard the generator, with the two
new checks, shows only the decided difference in 36,000 cases over three seeds (2,157, 2,196 and 2,169 plans where the
rules had none).

Two guards for one question is the cause. The wiring stage of the ensemble begins by making them one
(`designs/planning-ensemble.stage2.md`, 0.5).

### Noted for other work

- `needsJudgment` does not flag "Approved by" or "A named approver" (its pattern has approve and approval only). This
  belongs to the vocabulary pass (`z-vocabulary.md`) and to the review of the judgment rule.
- The rule planner puts every filling of the last screen into the commit step, which is `act` with no judgment flag,
  also for a judgment requirement. The engine's guard is what protects the value.
- The model's confidence is still taken as the larger of the two. It decides nothing; it is shown.

## Checks the fix needs

- A, B and C above, each failing before the fix.
- A sentence objective without a list still takes the model's list and hints.
- The existing guard rails of `verify/remote-planner.spec.ts` unchanged.
- End to end over both jobs, with a model that answers the rules' own reading except for one field at a time: the
  plan equals the rules' plan.
