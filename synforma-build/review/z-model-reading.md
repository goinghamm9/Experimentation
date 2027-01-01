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

## Checks the fix needs

- A, B and C above, each failing before the fix.
- A sentence objective without a list still takes the model's list and hints.
- The existing guard rails of `verify/remote-planner.spec.ts` unchanged.
- End to end over both jobs, with a model that answers the rules' own reading except for one field at a time: the
  plan equals the rules' plan.
