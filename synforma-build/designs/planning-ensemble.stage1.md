# Stage 1: the planning ensemble, core

Written again on 31 December after the first core and its brief were lost with the machine. Base: branch
`claude/model-mesh` (a model per planner job, named open-model endpoints).

## Amended on 1 January, after the first review round

Three reviewers showed that the first text contradicted itself: the objective job let one model's hints and wording
into the parse, and the rules then planned from that parse, so one model could change the form the plan ends on and
the button that commits, with no item and no dispute. The text below is the amended one; where an implementation or a
test follows the earlier text, this one decides. What changed:

1. **What plans.** A model's object hints, entry hints, target behaviour and confidence never enter the parse (the
   objective job, step 5). The property "nothing rises" is measured against the *plan of reference* (defined under
   Properties).
2. **Every difference has an item**, also in the parse: new item kinds `requirement`, `wording` and `reading`.
3. **The commit step**: a member's hint never adds to or takes from what it fills, and never moves a requirement to a
   step that automates more. A hint that makes the rules enter a value named in a requirement's text is given up.
   Rulings are applied first and one at a time, then hints one at a time, so that a person's ruling is never lost to
   a member's hint and only the hint that breaks a rule is given up ("What is in force").
4. **Judgment flags reach the caller**: `report.judgment` lists every judgment requirement, whoever flagged it.
5. **A ruling the plan cannot follow settles nothing**: the dispute stays, and the ruling is listed in `rulingsUnmet`.
6. **Positions**: rows share a position only within one region; two options never have the same words.
7. **A member is a guest, also in size and in what it claims**: list limits before the schema reads a reply, the
   record names the member that was asked, replies are read after the wait is over, one job at a time.
8. **No member's answer is in another member's request**, also between the two jobs.

Added at 00:55 the same day, after the first repair had started, so these two are for the second round:

9. **A model's list is read by id before position.** A model that answers the rules' list in another order must not
   have its flags land on the wrong requirements (the objective job, step 1).
10. **An empty plan of reference stays empty.** Where the rules place nothing, no hint is kept in this stage
    ("What is in force").

Added at 01:00, after the first repair reported (`docs/review/ensemble-core-round-1.md` and the repair's commit). It
followed the amended text and showed where that text leaves a person without a way forward. For the second round:

11. **What a hint may not do by itself, a person may allow.** A hint that would change what the commit step fills,
    or have a requirement filled with less care, is not applied, and its item becomes a dispute the person can rule
    on (rules 5 and 6 of the procedure). On a form of one page every filling is in the commit step, so without this
    no reader could ever place anything there and nobody could be asked.
12. Within the commit step too: a hint that moves a requirement from one of its fields to another is such a hint.
13. A call record keeps `attempts` when it is a whole number from 1 to 5.
14. An item is in `rulingsIgnored` only when no ruling for it is in force.
15. A mapping job plans at most 30 times for rulings and hints together.

Added at 04:45, after the second repair (`docs/review/ensemble-core-round-2.md` and commit `e226459`), which was not
attacked. For the round that attacks it:

16. **Two rulings that only hold together.** A person who rules two requirements into each other's fields has asked
    for a swap. Tried one at a time the first is given up, because its field still holds the other requirement.
    After all rulings were tried one at a time, those given up under rule 4 alone are tried once more, together;
    they are kept when the plan with all of them breaks no rule, and stay unmet otherwise.
17. The readings the second repair listed under `brief_changes_needed` stand as it built them.

Amended at 06:37, after the third round's attack and before its repair (`docs/review/ensemble-core-round-3.md` has
the findings). Three rounds each found another way in which following one hint changed more of the plan than the
hint said: a date beside another requirement's field, an option pushed out, a second requirement in one field, and
now a switch turned on to reach a field. Rules 4 and 7 listed harms, and a list of harms is never complete. From
here on the procedure says what following a ruling or a hint **may** change, and whatever is not on that list is
refused. Where an implementation, a test or the suggested fix of a finding follows the earlier text, this one
decides:

18. **What following a ruling or a hint may change is a closed list** ("What may change", after the rules). Rules 4
    and 7 are read from it.
19. **Entries are compared by the field itself**, not by the position: the step's screen, the field's key and its
    row. A position is for counting answers and for the words a person reads.
20. **A control that holds a value is an entry however the plan comes to set it.** A switch or a box turned on to
    bring a field up is one.
21. **A field that asks for a judgment or a statement is not a reader's to fill** (rule 8, new). A hint onto it
    needs a person, and a ruling for it makes the requirement a judgment requirement.
22. **A dispute is offered only where a ruling could be followed.** A hint that breaks rule 5, 6 or 8 is first held
    to the rules that bind a ruling; when it breaks one of those it is given up under that rule, with no dispute.
23. **A model's list is aligned by text alone.** Point 9 is withdrawn: a model never sees the rules' ids and numbers
    its own list, so an id says as little as a position does (the objective job, step 1).
24. **Rulings that hold only together**, in place of point 16: what is unmet is tried again alone while that helps,
    then each closed group by itself ("Rulings that free each other").
25. **A hint stays away from what a person ruled on** (the procedure).
26. **A position offers what any of its states offers** (Positions).
27. **A requirement in a reply carries at most 20 accepted and 20 rejected values**, and a ratio holds the cost of a
    job (The injected call, Size).
28. Point 17 stands except where 18 to 27 say otherwise. The plans of point 24 count towards the thirty.

## Amended for the merged line, 1 January 07:55 UTC: what a plan looks like after the judgment rule

The core was built beside the judgment rule and reads the rules' plans. The judgment rule changed the rules'
planner, and a trial merge shows five checks of the two lines failing for each other. On the merged line:

- A flagged requirement can be entered in several fields: the field it is placed in, every required field that
  answers it (`judgmentAnsweredBy`), and every choice field that offers an option its text names. All of them carry
  `{{req:r}}`, and all of them are questions for the person, not values of an agent.
- An option named in a flagged requirement's text is no longer entered by the rules. The field that offers it is
  asked about instead.

The closed list of point 18 stands. It is read on these plans as follows:

29. **A requirement's own entries** are every fill that carries its value or its date, wherever it is. A requirement
    nobody flagged has one value entry. A flagged requirement has as many as the rules put to the person for it.
30. **Placed (rule 1)** means: the field ruled or hinted for holds an entry of the requirement. Its other entries are
    where the rules put them; when they differ from before, the item's note names them (`"; also asked in
    <labels>"`, `"; no longer asked in <labels>"`).
31. **The field a requirement left**, when the form requires it, takes what the rules give a required field no
    requirement is placed in: the default nobody asks for, or, where the field answers a flagged requirement, that
    requirement's question. Either is allowed, and the note names it (`"; <label> is required and now takes a
    default"`, `"; <label> is required and is now asked for requirement <n>"`). A question is never worse than a
    default.
32. **Every other change to another requirement's entries is refused as before**, a flagged requirement's further
    entries included. A hint or a ruling for one requirement that makes the rules ask, or stop asking, for another
    requirement in a field the moved requirement did not leave is given up under rule 7, and the note names the
    field.
33. **A field that holds an entry of a flagged requirement is taken** (rule 4), whichever of that requirement's
    entries it is.
34. Where a check of the core's specs or a case of its examination expects what the rules did before the judgment
    rule (an option entered from a flagged requirement's text; exactly one entry for a flagged requirement), the
    expectation changes to what the rules do now, and each such change is listed with the point above that makes it
    right. No other expectation changes.

## Changed by the wiring's first review, 1 January 14:50 UTC

Three sentences of this brief are changed by the amendment at the top of the stage 2 brief (its points 10, 12 and
16), because the wired product showed what they allow:

- **The objective job, step 1**: for a requirement the rules did not list, only the wording is the first member's.
  The expectation is what members gave and the objective's own text holds; a value one member accepts and another
  rejects makes the requirement a judgment requirement.
- **Budget**: each member asked in a job has its share of `maxTokens`; a member over its share is dropped, and
  nobody else is.
- **No reader sees another's answer**: within one job. Where the rules found no list, the list in force, which one
  reader wrote, is in the second job's request to every reader, and the report and the page say so.

## Changed by the wiring's second review, 1 January 18:10 UTC

The second review of the wired product showed what two more sentences of this brief allow. The amendment at the top
of the stage 2 brief (its points 21 to 31) changes them:

- **"When the rules found no requirement at all, a list the models wrote"** is in the parse no longer. Where the
  rules read no list out of the objective, a reader's list is a proposed reading that a person accepts before
  anything is planned from it. Nothing is joined from several readers' lists. "The same list", in the plan of
  reference and in property 1, is a list that a person wrote or accepted, and no other. The sentence of 14:50
  about the second job ("the list in force, which one reader wrote") now means the accepted reading.
- **The objective job, step 1, and the sentence of 14:50 about the expectation**: what a requirement accepts,
  rejects and limits is the rules' own reading of the objective's text. A reader's reading of the same is compared
  with it as a whole and is merged into nothing: when any part differs, the requirement becomes a judgment
  requirement. A model's reading can add care and never a value.
- **The list of an unchanged objective is kept**: the core is not asked to read an objective into a list again
  while the text is the one the program's list was read from or accepted for.

## Changed by the wiring's third review, 1 January 22:01 UTC

Property 1 ("the plan ends on the same route with the same commit as the plan of reference") was the core's, and
two other ways of planning were held to nothing: one model without the ensemble, where the rules have no plan, and
the decision model's placements. The amendment at the top of the stage 2 brief (its points 39 to 41) makes it one
rule for every planner: a plan is in force only when it ends where the rules alone end it from the person's list;
any other plan is an option in the destination question. The exception that this brief's own work on the
single-model planner had kept ("where the rules have no plan at all, a model's mappings still make one") is
withdrawn.

## After the merge with the judgment rule, 1 January 10:20 UTC: what was settled

Points 29 to 34 are built on the merged line (`d1ba39a`, which is `claude/enhanced` now). One agent made the four
failing checks pass and found seven more problems of the merged line; an independent agent then showed that one
check of the examination had been made to expect less than any rule allows, that point 31 was not built for one
ordinary case, and that a flag of the decision model for a requirement it was never asked about could put a
question on the commit step; a second repair fixed the three, each with a check that fails without it. 520 checks
and 281 examination cases. The readings these repairs took are the text now:

- **Property 1 and "the commit step is not changed" have one exception, and it only ever adds care.** A flag added
  in the mapping job (by the decision model, or by a person's ruling with no answer) makes the rules ask where the
  plan of reference had a default or an option, on any step, the commit step included. The plan with those flags
  is the plan the hints are held to. The item of the flagged requirement names every field that is now asked
  about. Every other part of a commit action is compared whole, as before.
- **The plan of reference is made from the parse that is handed in, flags included.** A flag a model gave in the
  objective job is in that parse, so the rules may ask about a field because of it. That is a question, never an
  entry: the runner turns no switch and ticks no box to reach a question (the judgment rule, section V, point 3).
- **The decision model's flags count for field requirements only**, since only those are put to it.
- **Rule 3 for a judgment that is only asked about**: it has not left its screen while the field that stood for it
  in the plan of reference still asks about it. Rule 3 holds for requirements of every kind.
- **Point 31 speaks of a field the form requires.** A requirement that leaves a field the form does not require,
  where another judgment's text names one of that field's options, is refused under rule 7.
- **Point 33 in a ring of rulings**: a judgment that moves frees only the field it was placed in. Another ruling of
  the ring cannot take a further field of it.
- **Point 30**: a ruling for a field that already asks about its requirement is planned like any other, because
  the field it leaves may then no longer be asked about.
- Two remarks about the rules' planner, passed on to the stage that owns it and not acted on here: it can put a
  flagged requirement's question into a required date field that already takes another requirement's date; and it
  reads a hinted field's name, not the requirement's own text, when it decides which further fields to ask about,
  so a ruling for one field can end the question in another.

## After the third review round, 1 January 07:45 UTC: what was settled

The third repair (`28920dd`, `docs/review/ensemble-core-round-3.md`) built points 18 to 28: one list of everything a
plan does (`lib/synforma/ensemble/changes.ts`) and the closed comparison over it. Of 24 findings 22 are fixed, one is
what the amended brief asks for, one is half open (below). 477 checks and 281 examination cases; 124 of the checks
fail on the code before the repair. A generated check of the closed list found a case no reviewer had (in a ring of
rulings, one took a field whose option the other's text names), and that is fixed too. The repair had to read a few
sentences one way or the other. These readings are the text now:

- **Notes of rule 7.** Something of the plan before that is gone: where another requirement loses it, the note the
  second repair gave a value that is pushed out; else `"given up: it would take away what the rules do: <action>"`.
  A changed order: `"given up: it would change the order of what the plan does"`; where openings and switches stand
  in the order is not compared, since they stand before the first field that needs them. A switch in front of `F`
  that the plan already turns and no requirement holds: rule 7's note, not rule 4's.
- **`r`'s own value** includes an option the rules had entered in `F` because `r`'s text names it: it gives way to
  `r` itself.
- **Rule 8.** The field's region is read as its group, and for a box its description as well. A hint whose date
  would go into a field that asks for a judgment needs a person too. A ruling makes the requirement a judgment
  requirement by the field it names, not by its date field.
- **Rulings that free each other.** A ruling is not planned again when nothing was kept since its last try. A
  ruling last tried in a ring has the note of the ring's plan. Of several requirements in a ruling's way, those in
  the field itself come before those in the date field. Two rulings that hold only together while one is stopped
  by rule 7 stay unmet, each with a note that says what is in the way: only rule 4 makes a ring.
- **Size.** The ratio of 40 holds: 10 to 13 in the spec and up to 23 in the repair's own runs for the largest
  joined list; 22 to 33 for a five-line objective with 2,000 mappings and 2,000 step modes from each of five
  models.
- **Four examination cases changed** because the brief changed: two that counted on places in a model's list (point
  23), one that compared positions where the field itself is meant (point 19), one that now knows the new reason
  for a question (point 21).

Left for the stage after this one, as additions to the core (the wiring brief, 0.5 to 0.9): `RemotePlanner` takes
the closed list; a flag is never lost; a switch turned only to reach the field a requirement leaves; rule 8 reads a
field as the judgment rule does; a rationale's length. The half-open finding (an option of a dispute that the plan
cannot tell from another field of the same name) is closed by the wiring's point 0.4, which lets a ruling name its
field exactly.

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
  requirement without a person, change the form the plan ends on, or change what the commit step fills and clicks.
  Only a person's ruling can move a requirement onto or off the commit step.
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

- Two states with the same route show the same form: the same key on both is one position. The position offers what
  any of its states offers: every name the field has there and every option of every state. The rules' answer for a
  requirement is scored on the field as the state of the step that fills it shows it, not as the first state does.
- Rows of one field are one position: on one route and in one region, fields whose names are equal after a trailing
  row marker is removed (`(line 2)`, `(row 3)`, `(item 4)`, any case, any number), at least one of them carrying a
  marker, share the position of the field without a marker, or of the lowest number when none is without. "Quantity"
  and "Quantity (line 2)" are one position. Two fields of one name without a marker, or in different regions ("City"
  under Billing and "City" under Shipping), are two positions.
- `positionLabel(position, states)` gives the words for a person: the field's name without marker, then " on ", then
  the state's label. When two positions of the given states would get the same words, each gets what tells them
  apart: the field's region in round brackets after the name ("City (Shipping) on Goods"), or, when the regions are
  equal or missing, the route in round brackets at the end ("Query on SQL editor (/sql?table=:v)"). Two options of
  one dispute never have the same label.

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
  is in another member's request. This holds between the two jobs as well: when `input.parsed` is,
  value for value, what this planner's own objective job returned, the parse in the mapping request is the
  requirement list in force with the rules' own flags (`needsJudgment`, or the rules' own flag) and the rules' own
  wording, hints and constraints, not the parse with a model's title, flags or constraints in it. (When the rules
  found no list, the list in force is the models'. That is the question of the mapping job, so it is in the request.)
  Any other parse goes into the request as it is.
- `result` is validated by the core against the protocol schema of the job (`ParsedObjectiveSchema`,
  `FieldMappingSchema`). The core trusts nothing else about a reply: it may be any value, may throw, may never settle.
- **Size, before the schema reads anything.** A reply in which a list (`requirements`, `policyConstraints`,
  `objectHints`, `entryHints`, `mappings`, `stepModes`) has more than 2,000 entries is not read: the member is
  `failed` with `"answer too large"`. The requirement list of an objective answer may in addition be no longer than
  the larger of 60 and the rules' own list; beyond that it is `"answer too large"` too, never
  `"answer did not match the schema"`. A requirement in a reply carries at most 20 accepted and 20 rejected values,
  each of at most 100 characters; more is `"answer too large"` as well. No reply, whatever its size, may make a job
  compute for long after the wait is over: each text is tokenized once, and no two texts are compared more than
  once. A check holds that by a ratio, not by a time: with five members whose replies are the largest these limits
  accept, a mapping job on each recorded application takes no more than 40 times the rules' own plan of the same
  parse, both measured in one process. (If your measurements need another factor, say which and why.)
- Replies are read and validated after the wait is over, not while other members are still being waited for. Whether
  a member answered in time is decided by when its call settled, on `options.now`, and by nothing that happens
  while another reply is read.
- `meta` is read with `PlannerCallMetaSchema` (lenient), for the token count and the reported model name only. The
  call record's provider and model are the member's own, as the status gave them. `modelReported` is kept only when
  it is a plain model id (the check the model mesh already has). `attempts` is kept when it is a whole number from 1
  to 5. The latency in the record and in the report is the time the core measured, never a number from the reply.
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
- When several limits would drop the same call, the reason is the first of: members, calls, tokens, time.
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
- **One job at a time.** A job started while another job of the same planner is running starts when that one has
  returned, so that the budget is never spent twice.
- An exception from `onWait` is swallowed: a display fault does not cost the plan. The clock and the call are the
  caller's; a comment on `MemberCall` says that a listener the call puts on the signal must not throw.

A job that `options.jobs` gives to the rules (`jobs[task].configured === false`) is asked of no model: `not_asked`,
`"job left to the rules"`. The rule readers still answer.

## The objective job

`parseObjective(input)`. Base: the rules' own parse. Each model's validated answer is laid over it as follows.

1. **The requirement list.**
   - The rules found requirements: the list is theirs, with ids, wording and expectations unchanged. A model's list is
     aligned to it by text alone, one to one, best pair first, a pair needing `similarity(a.text, b.text) >= 0.6`
     (`interaction/text.ts`); of two pairs with the same similarity the one earlier in both lists comes first. Never
     by id and never by position: the request does not hold the rules' ids, the prompt tells a model to number its
     own list, and one line more at the top moves every number. What is left on either side is not aligned. Only
     aligned requirements count. A model's requirement that aligned with none is not dropped without a word: the
     report says how many each member had, and how many of those it called a judgment.
   - The rules found none: the list is the first answering model's. Each later model's list is aligned with the list
     so far by text, one to one, best pair first (the same 0.6, never by position), and what stays unaligned is added
     at the end. So two requirements of one member are never one: "Order date" and "Delivery date" from a second
     model do not both vanish into a first model's "Date". The same line twice from one member is one requirement.
     Ids are renumbered `r1…` in list order, keywords are computed again with `keywordsOf`, wording and expectation
     are the first member's that has the requirement.
   - One item `requirement:<id>` for every requirement the rules did not list: the answers are the members that
     listed it, each with its own wording; `applied` is the wording in force; outcome `agreed` (two or more members)
     or `single`. A plan built from such a list exists only because models wrote the list, and the report says so.
2. **Judgment**, one item `judgment:<id>` per requirement. A member answers only by flagging: `rules` when the rules
   flag it (their own flag, or `needsJudgment` over the text and the field hint), a model when its aligned
   requirement says so. Nobody answers "no". The requirement is a judgment requirement when at least one member flags
   it. Outcome `agreed` (two or more), `single` (one) or `silent` (none); never `disputed`.
3. **Constraints**, one item `constraint:<n>` per distinct constraint, numbered from 1 in order of first appearance:
   the rules' first, then each model's in member order. The rules' own constraints are each one item, however alike
   (the same sentence twice is one). A model's constraints are aligned with the constraints so far one to one, best
   pair first, a pair needing a similarity of at least 0.6; what stays unaligned is a constraint of its own. So two
   constraints of one member are never the same constraint. A wording is *stated* when at least 60% of its keywords
   (`keywordsOf`) are among the keywords of the objective text; a constraint is stated when the rules listed it or
   one of its wordings is stated. A stated constraint is in the result (the rules' wording when they have it, else
   the first member's wording that is itself stated), outcome `agreed` or `single`. One that is not stated is left out, outcome `rejected`,
   note `"not stated in the objective"`, and stays in the table with who proposed it.
4. **Wording a person reads.** Title, population and success definition: the first answering model's value that is
   not empty, else the rules'. One item `wording:title`, `wording:population` or `wording:successDefinition` for each
   of the three where a model gave a value that differs from the rules': the answers are the rules' value and each
   model's; `applied` is the value in force; outcome `agreed` when every model that gave a value gave the same one,
   `single` when one model gave one, else `first` (the first answering member's is used; wording decides nothing).
5. **What the rules plan with.** Target behaviour, object hints, entry hints and confidence are the rules' own, always.
   They decide which form the plan ends on and which button may commit, so no model's value enters the parse. One
   item `reading:targetBehavior`, `reading:objectHints` or `reading:entryHints` for each of the three where a model's
   value differs from the rules' (hints compared as sets, any case): the answers are the rules' value and each
   model's (hints joined with ", "), outcome `rejected`, note
   `"not used: a model's reading does not change where the plan ends"`. A model's confidence is in no item: what a
   model says about itself is not evidence.
6. With no answering model the result is the rules' own parse, value for value. With any reply whatever, the
   result's target behaviour, object hints, entry hints and confidence are the rules' own, value for value.

## The mapping job

`inferWorkflow(input)`. The plan is made from `input.parsed` as it is handed in. What goes into the members' request
is said under "The injected call".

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

- `agreed` or `single` at the position where the plan of reference already has it: nothing changes.
- `agreed` or `single` somewhere else: the position is a *hint*. It is applied as a field hint, the way
  `applyMappings` does it, when the procedure below keeps it.
- `disputed`: nothing is applied. The dispute is reported (below), and the plan of reference stands for `r`.
- A judgment requirement never moves without a ruling: because the rules' answer always counts for it, any other
  counted position makes a dispute.

**The procedure.** Rulings first, in item order, then hints, in item order, each one on top of everything kept
before it. For each, the rules plan again with it. It is kept when that plan breaks none of the rules below;
otherwise it is given up, with the note of the first rule it breaks, and the plan without it stands. A hint is
`"given up: …"` and its item keeps its outcome with nothing applied; a ruling that is given up is *unmet* (below).
Rulings come first so that a person's ruling is never lost to a member's hint. For the same reason a hint stays away
from what a person ruled on: it is given up without planning, note `"given up: a person ruled on this"`, when its
position is one that a ruling of this job names, kept or unmet, or when the requirement it is for holds such a
position. The rules, in this order:

1. **Placed.** The requirement is at the position, and every requirement kept before is still at its own. Note
   `"the plan could not place it there"`.
2. **Where the plan ends.** The plan ends on the same route and with the same commit control as the plan of
   reference. Note `"given up: it would change where the plan ends"`. This holds for rulings too: a person who ruled
   on one field did not rule on which form the objective is about.
3. **Judgment stays.** No judgment requirement leaves the screen the plan of reference has it on, except by its own
   ruling. Note `"given up: it would move a judgment requirement"`.
4. **One requirement a field.** The field itself (the step's screen, the field's key and its row; not the position)
   has no entry of another requirement in the plan before: not its value, not its date, not an option entered for
   it, not a switch that requirement holds. Two requirements share a field only where the plan of reference itself
   enters both in that field on that step. Note `"given up: the field already holds another requirement"`; when the
   clash is not in the field itself, the note says where: `"given up: the date field beside it already holds another
   requirement"`, `"given up: the switch in front of it holds another requirement"`. For rulings too.
5. **The commit step.** A hint (not a ruling) does not change what the commit step fills: it does not put a
   requirement into it that the plan of reference fills elsewhere or nowhere, take one out of it, or move one from
   one of its fields to another. Note `"needs a person: it would change what the commit step fills"`.
6. **Never with less care.** A hint (not a ruling) does not move a requirement to a step that automates more than
   the step it is on in the plan before, or the step the plan of reference fills it on, whichever automates less (a
   ruling may just have made its step the person's). Note `"needs a person: it would be filled with less care"`. A
   requirement the plan of reference fills nowhere may be placed on any step that is not the commit step, rule 8
   permitting; that step keeps the mode the rules give it.
7. **Nothing else changes.** The plan after differs from the plan before only as "What may change" lists. Anything
   added that is not on that list: note `"given up: it would add a value the rules did not enter"`, followed by what
   (`": <label> would be switched on"`, `": <label> would be set to <option>"`). Anything of the plan before that is
   gone and not on that list: the note the second repair gives a value that is pushed out. For rulings too: a person
   who ruled on one field did not ask for a switch to be turned.
8. **A field that asks for a judgment or a statement.** A hint (not a ruling) does not put a requirement into a field
   whose own name or group asks for a judgment (`needsJudgment` over them), nor into a box whose words are a consent
   or a statement (a checkbox or a switch that `CONSENT_RE` matches; a text field called "Policy name" is none).
   Note `"needs a person: the field asks for a judgment"`. A ruling for such a field is followed,
   and the requirement is a judgment requirement from then on: it is in `report.judgment`, and its step, when it is
   not the commit step, is `guide` with `judgment: true`.

**What may change.** One list of everything a plan does is made from its actions, in order: every fill, choice, tick
and switch with the field itself, the step and the value as the plan writes it (`{{req:r}}`, `{{req:r:date}}`,
`{{field:…}}`, an option, `true`), and every other action with its control and step. An action the list cannot
classify is on it as what it is. Following one ruling or hint for requirement `r` at field `F`, the list of the plan
after may differ from the list of the plan before in this and in nothing else:

- `r`'s own value is entered in `F`, and no longer where the plan before entered it.
- `r`'s own date is entered in the date field the rules pair with `F`, or is no longer entered. The item's note says
  either: `"; its date goes into <label>"`, `"; its date is no longer entered"`.
- A field the form requires that `r` has left takes the default the rules give a required field nobody asks for, and
  the default `F` had is gone. The note names the first: `"; <label> is required and now takes a default"`.
- Openings that hold no value, to reach `F` or no longer needed: an expand on a tab, or on a control that is not a
  field and itself says whether it is expanded (the states carry `expanded` for it). That is positive evidence, and
  nothing less counts: a button that says nothing of the kind may be a toggle, and pressing it is an entry. A
  switch, a box, a radio button or a toggle is never such an opening: turning one is an entry, under rule 7, or
  under rule 4 when the plan before already enters something there. (Sharpened at 06:55, after the repair had
  started: the coordinator checks this sentence against the repair when it reports.)
- Step modes and judgment flags as "Step modes", rule 6 and rule 8 give them. Step ids, titles and rationales are
  not compared.

Every rule above and every note is read from this one list, so that nothing a plan does is seen by one rule and
overlooked by another. A check holds the list closed: plans generated with a control of every kind the snapshot
knows in front of `F` (a switch, a box, a radio group, a toggle button, a select, a tab, a section) and with an
action of a kind the list has no name for, and for each the plan after either differs as listed or the hint and the
ruling are given up.

A position the plan of reference already has needs no planning. The plan of reference breaks none of the rules, and
each thing kept was checked on top of the ones before it, so the final plan breaks none.

**A hint that needs a person.** A hint given up under rule 5, rule 6 or rule 8 is not the end of it, because a
person may allow what a reader may not do alone. A dispute is offered only where a ruling could be followed: the
hint's plan is first held to the rules that bind a ruling (1, 2, 3, 4 and 7), and when it breaks one of those the
hint is given up under that rule and nothing is offered. Otherwise its item becomes `disputed` with the rule's note, and `report.disputes` gains
an entry whose options are the hinted position, with the members behind it, and the position the plan of reference
has for the requirement, if it has one, with `rules` behind it (whether or not the rules' answer counted). A ruling
for the hinted position is applied as any ruling is: rules 5, 6 and 8 do not bind a ruling. A ruling for the other
option, or with `answer: null`, settles it the usual way.

**Rulings that free each other.** After every ruling was tried once, in item order, and before any hint:

1. Each ruling that is unmet under rule 4 or rule 7 is tried again alone, in item order, on top of what is kept now,
   and this pass is repeated while it keeps at least one. A field may have become free in the meantime.
2. The rulings still unmet under rule 4 are then grouped. A ruling points at the ruling for the requirement that
   holds its field, when there is one. A *closed group* is a set of rulings that point at each other in a ring; a
   swap of two fields is a ring of two. Each closed group is tried by itself, all its rulings together, groups in
   the order of their first item, and is kept when the plan with all of them breaks no rule. A ruling in no ring
   stays unmet.
3. The note of an unmet ruling says what was true when it was last tried.

**A limit on planning.** A mapping job plans at most 30 times for rulings and hints together, rulings first, the
plans of "Rulings that free each other" included. What is not tried is given up with the note
`"not tried: the job's planning limit was reached"`, and stays in the table; a ruling that was tried once and not
again keeps the note it had.

**When the plan of reference is empty** (the rules place no requirement), nothing is kept: a plan that exists only
because members placed its requirements would end on a form nobody chose. Every hint and every ruling is given up
with the note of rule 2, the items show what each member said, and the plan stays empty. The stage after this one
offers the form such a plan would end on to the person.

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
order; a position listed twice counts once). Of two fitting rulings for one item the one with the later time counts,
and of two with the same time the later in the list. A ruling that fits settles the item: outcome `ruled`, the chosen position applied like an agreed one, also for
a judgment requirement and also onto the commit step. With `answer: null` nothing is applied and the requirement
becomes a judgment requirement. A ruling that does not fit is not applied and is listed in `rulingsIgnored`. The
newest fitting ruling for an item counts, and an item with a ruling in force is not in `rulingsIgnored`, whatever
other rulings for it do not fit.

**A ruling the plan cannot follow settles nothing.** When the procedure above gives a ruling up, the item stays
`disputed` with a note that begins `"ruled, but "` and gives the reason (`"ruled, but the plan could not place it
there"`, `"ruled, but it would change where the plan ends"`, and so on), the dispute stays in `report.disputes`, the
plan of reference stands for the requirement, and the item's id is listed in `rulingsUnmet` and not in
`rulingsApplied`. A later stage treats it like any open dispute.

**Judgment flags reach the caller.** `inferWorkflow` returns only a workflow, and a commit step carries no judgment
flag. So the report lists, in `judgment`, the id of every requirement that is a judgment requirement in the end, in
list order, whoever flagged it: the rules, a model, the decision model, or a ruling with `answer: null`. The stage
after this one writes these flags into the program's requirements before anything runs; the engine's guard for
judgment fields reads them there. In the plan itself:

- the step that fills such a requirement, when it is not the commit step, has `judgment: true` and mode `guide`;
- the commit step is not changed. When it fills such a requirement, the item's note ends with
  `"; the commit step fills it, the flag is in the report"`, and nothing in the report says the flag is in the plan;
- the requirement's node in `input.graph` shows the flag (`annotateNode`, `data.judgment`).

**Step modes**, after the final plan is built by the rules:

1. The ceiling, as today: a step that is not the commit step never automates more than the rules' own plan gives the
   step with the same screen and index, and keeps that step's judgment flag.
2. A model's `stepModes` entry for a state applies to the first step on that state's screen that is not a commit
   step, as today. One item `mode:<step id>` per step that received at least one proposal. The answers are the mode of the
   matching step of the plan of reference (member `rules`; the planned step's own mode when the plan of reference has
   no such step) and each proposal. The mode with the least automation among those and the planned step's mode is in
   force: outcome `agreed` when all are equal, else `cautious`. When a judgment flag and no member lowered the step,
   the note is `"lowered by a judgment flag"`. The rationale of a step a member lowered is the first proposing
   member's, followed by `" (language model)"`. The same mode proposed twice by one member is one answer.
3. The commit step is never changed and has no item.
4. The step nodes of `input.graph` show the modes and judgment flags that hold in the end (`annotateNode`), as
   `RemotePlanner` does.

## What the planner reports

```ts
export type EnsembleJob = "parseObjective" | "mapFields";
export type MemberStatus = "answered" | "failed" | "dropped" | "not_asked";
export type MemberReason =
  | "no answer in time" | "call failed" | "answer did not match the schema" | "answer too large"
  | "some questions got no answer" // the decision model, `answered`, when it left a question it was asked open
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

export type ItemOutcome = "agreed" | "single" | "disputed" | "ruled" | "silent" | "rejected" | "cautious" | "first";

export interface ItemAnswer { member: string; answer: string; confidence?: number; counted: boolean }

export interface EnsembleItem {
  id: string;
  kind: "judgment" | "constraint" | "mapping" | "mode" | "requirement" | "wording" | "reading";
  job: EnsembleJob;
  /** The requirement id, the step id, the constraint's text, or the name of the parse's field. */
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
  /**
   * Every counted position, with words for a person and the members behind it. `elsewhere` is true when the position
   * is on another route than the plan of reference ends on: this plan cannot fill it, and a ruling for it is unmet.
   */
  options: { answer: string; label: string; members: string[]; elsewhere: boolean }[];
  /** Where the rules' plan has the requirement now, if anywhere. */
  inForce?: string;
}

export interface EnsembleReport {
  members: MemberReport[];
  items: EnsembleItem[];
  disputes: Dispute[];
  rulingsApplied: string[];
  rulingsIgnored: string[];
  /** Rulings that fit but that the plan could not follow. Their disputes are still open. */
  rulingsUnmet: string[];
  /**
   * Every requirement that is a judgment requirement, whoever flagged it: after the objective job, those of the
   * parse it returned; after the mapping job, those that hold in the end.
   */
  judgment: string[];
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
  `"assist"` or `"act"`; of a `constraint`, `requirement`, `wording` or `reading` item, the member's own words, cut
  to 300 characters.
- The decision model is `answered` with reason `"some questions got no answer"` when it answered some of what it was
  asked and left the rest open, and `failed` when it answered nothing it was asked.
- `takeCalls()` gives one `PlannerCallRecord` per model call that was made, as `RemotePlanner` does, with
  `fallbackReason` set to the member's reason when its answer could not be used. Nothing is recorded for the rule
  readers or the decision model.
- `onWait` is called with `{ kind: "ensemble", task, since, deadlineMs }` when a job's model calls go out, and with
  null when the job has them back or gives up on them. It is not called for a job that asks no model.
- `kindFor(task)`: `"ensemble"` for the objective job when the result differs from the rules' own parse; for the
  mapping job when the steps differ from the plan of reference, when an item of that job is `disputed` or `ruled`,
  or when `report.judgment` holds a requirement the rules did not flag; otherwise `"heuristic"`. Before a job has run: `"ensemble"` when at least one model would be asked for it. The
  other two jobs are the rules' in this stage, and `kindFor` says so.
- `"ensemble"` joins `PlannerKind` in `lib/synforma/types.ts`. Make the smallest change elsewhere that this type
  needs to compile (a label where every kind has one). `createPlanner` does not build an ensemble yet.
- The report is the program's own data, like the parsed objective. It holds model and provider names as the status
  gives them and nothing else about a model: no key, no address. It never holds a request or a reply.

## Properties that must hold

**The plan of reference** is the plan the rules make alone from the parse the mapping job is handed, on a graph of
their own. Because the objective job never lets a model's hints, target behaviour or confidence into the parse, and
keeps the rules' requirement list whenever they found one, that parse differs from the rules' own reading of the
objective only in judgment flags that were added, in constraints, in words a person reads, and, when the rules found
no requirement at all, in a list the models wrote. None of these can make the plan end somewhere else than the rules
would have it with the same list.

1. **Nothing rises.** For every input and every reply, and end to end over both jobs: no step automates more than the
   step with the same screen and index in the plan of reference; the plan ends on the same route with the same commit
   control, and the commit step fills the same fields for the same requirements and clicks the same things, except
   where a person's ruling moved a requirement;
   no requirement is filled on a step that automates more than the one the plan of reference fills it on; a judgment
   flag the rules set is still set. When the rules found a requirement list, the route the plan ends on and its
   commit control are the same as with no model at all.
2. **Nothing is chosen in a dispute.** A requirement whose item is `disputed` is where the plan of reference has it.
3. **Every difference has an item.** Wherever the ensemble's plan differs from the plan of reference, or its parse
   from the rules' own parse, an item says what is in force and who said it. Without models, decider and rulings, the
   parse is the rules' own, and the plan differs only where a rule reader's `single` or `agreed` answer was applied.
   Nothing in the report says that something is in force which the plan, the parse or `report.judgment` does not
   hold.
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
- every threshold the text gives as "at least" (0.5, 0.6, 60%, within 0.1) with a case exactly at it and one just
  below;
- a ruling and a member's hint that cannot both hold (the ruling stays), two hints that only together would move the
  plan's end (the first stays), and a hint onto a field that already holds another requirement;
- rulings that fit, that no longer fit, with `answer: null`, two for one item, one for a judgment requirement, one
  the plan cannot follow, and one for a requirement on the commit step;
- end to end over both jobs, with models that change object hints, entry hints, target behaviour (a destructive
  verb among them), title and confidence: the route the plan ends on, its commit control and what the commit step
  fills are those of the rules alone;
- a hint that would move a requirement onto the commit step, off it, onto a step that automates more, and one that
  would make the rules enter an option named in a judgment requirement's text;
- a reply with a list of a million empty entries: refused in well under a second, with no schema run over it;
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

"What may change" is the one guard the wiring brief asks for (its point 0.5): `RemotePlanner` takes it in place of
its own comparison, so that a single model's mapping and an ensemble's hint are held to the same closed list.

Decided already, so that the core does not paint over them: the server names the participating models in
`PLANNER_ENSEMBLE` (a list, or off, which is the default); the route accepts a `member` only for those; a vendor's
rate limit concerns one member, the route's own limits concern all; disputes become contested claims and a contested
claim stops autonomy for that step; a ruling is stored with the program and passed back in `options.rulings`; the
waiting line in Mission Control is fed by `onWait`; the activity table counts one mapping call per model.

Added on 1 January:

- **Where the plan ends becomes a question for a person.** A model's object hints, entry hints and target behaviour
  are not used in this stage; they are in the `reading` items. The stage after this one turns a reading that would
  lead the rules to another form into a dispute of its own (which form is this objective about), with the rules'
  form standing until a person rules. That is how a model's reading of a sentence objective gets its effect: through
  a person, never silently.
- The program's requirements take their judgment flags from `report.judgment`.
- A ruling in `rulingsUnmet` is shown as still open, with the reason.
