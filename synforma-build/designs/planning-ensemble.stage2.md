# Stage 2: the planning ensemble in the product

Follows `planning-ensemble.stage1.md` (the core, a pure module with a fixed contract). This stage connects the core to
the server route and the browser, turns disputes into contested claims that a person rules on, and shows the readers
in Mission Control. Written before the core was finished: where the judge of the core competition reports an open
point, the coordinator's note at launch decides it.

Amended on 1 January, after the core's first review round changed the core's brief. The core now keeps every model's
hints and wording of the target behaviour out of the parse, reports judgment flags, unmet rulings and options on
another form, and leaves the question of where a plan ends to this stage. Section 0 is new; sections 3, 5 and 6 and the
tests gained the lines marked "(1 January)".

## Amended on 1 January at 22:01 UTC, after the third attack

The second repair built points 21 to 38 (`bfbd712`; the coordinator then changed the form of a name by hand,
`67d42ad`). A third round of review found 24 things in it (`review/ensemble-wiring-attack-3.json` in the build
notes; the repair writes them to `docs/review/ensemble-wiring-round-3.md`), three rated critical, which are one:
after a person accepts a list, a single model's placements, or the decision model's, decide on which form the plan
ends, with no question, although the page had shown another end or promised to ask. The rest is mostly two things:
sentences and buttons that the "one source" of point 34 did not reach, and states that had no words of their own.
Sixteen sentences of the briefs were read two ways; this section decides them. Where it differs from the sections
below, from stage 1, or from the suggested fix of a finding, it decides.

**L. The end a person was shown is the end, whoever plans.**

39. What a person accepts is a list *and where its plan ends*. The end that the question shows (the form and the
    control that commits it, as the rules make it from that list, or "the rules can make no plan from it") is
    stored with the accepted reading.
40. One rule for every planner and every objective, with a list of its own or an accepted one: **a plan is in
    force only when it ends where the rules alone end it from the person's list.** Several readers, one model
    without the ensemble, and the rules with the decision model are all held to it, on the finished plan. A plan
    that ends anywhere else, or that only a model's placements make at all, is not in force: it is an option in
    the destination question of section 0.3 (the ends on offer, each with who named it; point 11 and point 42 say
    which have a button), nothing of the program runs, the simulated users included, and a person's ruling settles
    it. This replaces the sentence of section 0.5 that the single-model planner "keeps letting the model's mappings
    make" a plan where the rules have none. It changes on purpose what one model does there: its plan becomes a
    question with one button.
41. The decision model's placements are held to the same. It may place a requirement within the form the plan of
    reference ends on; it moves no plan to another form.

**M. That a button submits its form says that it commits, not what it does.**

42. An end is plain only when the reader of control names classes the *name* of its commit control as a commit. A
    name the reader does not know ("Run", "Wire funds", "Write off") is not plain, whatever the control's form
    does: it is listed with that reason and has no button, in the question about a reading, in the destination
    question, and when an imported ruling is renewed. "Make it my ruling" is a ruling and has the same bar as any
    other (this settles point 8 against point 11). Such an end is reached the one way every end is: the person
    writes the list, and the rules plan there.

**N. What a person has is not given up for want of an answer.**

43. "Read my objective again", and every plan, replaces what stands only when there is something to put in its
    place. When no reader answers, the accepted list, its rulings, its flags and the plan stay, and the page says
    that nobody answered. An objective without a list for which no reader gave one is a state of its own: the
    question about the list is open and says so, with "Read my objective again" and "Write the list into the
    objective", and no page says that nothing needs the person.

**O. A flag is a flag, also inside an accepted list.**

44. When a reading is accepted, its reader's judgment flags are stored like every other flag, with the words, the
    reader and the date. Unchanged words keep them when the person writes the list into the objective, and the
    edit page names each flag an edit ends. A kept flag keeps its reader and its date: it is not counted as given
    again in a later plan.
45. Two requirements with the same words are one subject for what a person decides. A take-on holds for both and
    is on record for both; a ruling for a field is offered for neither, as built.

**P. One source, in every place.**

46. Point 34 means every control whose work ends in a plan or sends anything to a model: "Discover and plan" and
    the buttons of the Discover phase (run again, retry, restart) as well, and the calls of discovery itself (the
    decision model reading menu items) count as calls made. One function chooses the planner for all of them;
    today two do. The sentence beside each such control is that function's answer: who is asked, or that nobody
    is.
47. Point 35 holds wherever a model's words are shown: the Work Graph (a model's title and its definition of
    success), the evidence (a model's population as the scope of a claim), and a requirement that is not in the
    objective's own list although the objective has one. Each says who wrote it. "Stated in the objective" is
    said only of words that stand in the objective.
48. A model that answered with nothing named nothing. An empty list of hints is no reading: it opens no
    disagreement and credits the model with no form (section 0.3).
49. "A reading waits to be accepted" and "no reader gave a list" have sentences of their own on every page that
    speaks of the plan. No page says "0 readers planned this" or "nothing needs your ruling" in either, and none
    points to a block that is not shown.
50. A judgment item says why it is one, read from what is stored: set by a reader in this plan (with what that
    reader read differently from the rules), kept from an earlier plan (with reader and date), part of the
    accepted reading, or taken on by the person.
51. Who reads the objective, said once: with several readers it is read once and the list is kept (point 25);
    with one model and no ensemble an objective with a list of its own is read at every plan, as before (point
    21). The page says "nobody is asked to read the objective again" only where that is so. Under the preference
    "Language model", a later plan that a ruling or a restart continues is the ensemble's, and "Discover and plan"
    follows the settings: the code's reading stands and `docs/OPERATIONS.md` is corrected.

**Q. A name reaches a browser when the code knows it, or when an endpoint answered for it.**

52. Point 32 let a name through on its form, and a form cannot tell a key from a name: a user and a password, a
    host with a path and most vendors' keys have the form of one. More shapes would be more recognition. Instead:
    - **The status** names a model only when its id is one the code itself ships. Every other model is given as
      configured, by its provider (or its endpoint's name) and **its place in the list**. A participant is
      addressed by that place, in the status and in every request, so two unnamed models of one provider are two.
    - **An answer** to a request carries the name the endpoint served it under. That is the evidence that the
      text is a model's name, and the browser shows names it was answered with, for that participant, from then
      on. The test in Settings is such a request.
    - Everything that withholds or leaves out a name today still does, for names in answers too: the form, a part
      of another setting, the known beginnings of keys, an address.
    - `docs/OPERATIONS.md` says what this does not cover: a server that answers whatever model it is asked for
      vouches for any text.

**R. Smaller ones, as found.** A stored report is read as a whole also item by item: an item whose outcome
contradicts its own answers makes the report unreadable, and so open. The one limit on what a program keeps of
readers' texts counts every field that holds them, the readers' hints included.

Checks these points need, besides one per finding: for one model without the ensemble, for the rules with a
decision model and for several readers, an accepted list whose plan would end on another form than the one shown,
and one the rules can make no plan from; the same for an objective with a list of its own; an end with a name the
reader does not know, in all three places of point 42; "Read my objective again" and a first plan with no reader
answering; a flag of an accepted reading through "Write the list into the objective"; every control of point 46
with readers that record their calls; two custom models of one provider, before and after each answered; and a
key of a vendor the code does not know where a model's name belongs, which reaches no browser unless a server
answered for it.

## Amended on 1 January at 18:10 UTC, after the second attack (its repair was started once and stopped)

The second round found 29 things in the repaired product (`docs/review/ensemble-wiring-round-2.md` has them), five
rated critical, and listed fifteen sentences of the briefs that can be read two ways. Nearly all of it comes down
to three things the briefs had left open, and each is a place where something a person did not write or decide was
treated as theirs:

- a list of requirements that models wrote was in force like the objective's own (safety-r2-1, rules-r2-2,
  rules-r2-4, honesty-r2-4, honesty-r2-13);
- what a person ruled on was found again by two different keys, its words and its number (rules-r2-1, rules-r2-3,
  honesty-r2-5, safety-r2-5);
- a model's reading of what a requirement accepts was merged into the rules' reading (safety-r2-3, safety-r2-4).

The first attempt at this repair answered with recognition once more: a question only where a plan's end
"destroys or sends", a value counted out when the objective "excludes" it, one list joined from all models. That
is the kind of repair the next round goes around. This section closes the three the other way round: it says what
is the person's, and everything else is a proposal. Where it differs from the sections below, from stage 1, or from
the suggested fix of a finding, it decides. It replaces points 5, 9, 10, 11, 13, 14 and 16 of the section after
this one where the points here say so.

**F. A list that no person wrote is a proposal until a person accepts it.**

21. Where the rules read no requirement out of the objective's own text, a reader's list is a *proposed reading*.
    It is not the program's list, whichever planner it came from: the ensemble, or one model without the ensemble.
    (This changes on purpose what one model does for an objective without a list. For an objective with a list of
    its own, nothing changes without the ensemble, as "Must not change" says.)
22. While a program has a proposed reading and no accepted one, it has no plan in force. No step of any run is
    performed by an agent (the stop is about the workflow, through the one door of point 3), nothing of the
    proposal is shown as the objective's own or as agreed, and no ruling can be given on it.
23. The page shows the proposal as one question of its own, "Is this what you mean?":
    - the list as one named reader wrote it: the first participant, in the order the server names them, that
      answered with a list. Nothing is joined from several lists and nothing is counted;
    - for each requirement of it, what that reader says it accepts, rejects or limits, and whether the reader
      called it a judgment;
    - where a plan that the rules make from this list ends: the form, and the control that commits it; or that
      the rules can make no plan from it, in which case accepting it leads to the question of where the plan
      ends, as section 0.3 has it;
    - how many other readers wrote another list, each to be opened and shown in the same way.

    The person can **accept** one reading, or **edit the objective** and write the list themselves. A reading
    whose plan ends on a control that the reader of control names does not class as a plain commit (a destructive
    one, an external one, one it does not know) has no button to accept it: it is shown with the reason, and a
    person who wants it writes it into the objective. That is the rule of point 11, and point 11 now reads: "the
    rules' own plan" is the plan the rules make from a list that a person wrote or accepted, and from nothing
    else.
24. An accepted reading is the program's list from then on, stored with who accepted it, when, and whose reading
    it was. It is shown as the person's list ("your list, as <reader> read your objective; accepted on <date>"),
    never as "stated in the objective". In an imported program it is not this person's: it is shown as accepted
    in the imported file, is open like an imported ruling (point 8), and can be accepted again.
25. **The list of an unchanged objective is kept.** While the objective's text is the one the list was read from
    or accepted for, every later plan is made from the program's own list, whoever plans. No reader is asked to
    read the objective into a list again, and a list in a reader's reply is not used. Readers are still asked
    where the requirements go. The person can ask for a new reading ("Read my objective again"); the page says
    before it happens that the accepted list, its rulings and its flags end.

**G. One key for what a person decided: the requirement's own words.**

26. A ruling, a take-on ("I do this myself") and a reader's flag belong to a requirement by its exact words,
    within the objective text they were made for. Never by its number in the list, never by an entry of a report,
    never by likeness. The number is the handle of the plan in front of the person; it is stored to be shown and is
    no key.
    - Storing a ruling replaces an earlier one only when both are about the same words, or both are about the
      destination.
    - A planner is handed each ruling under the present number of the requirement that has its words.
    - Whether a plan follows a ruling is read from the workflow alone: where the plan enters that requirement, and
      where it ends. Never from a report's own word.
27. When the person edits the objective, a requirement whose words are unchanged keeps what was decided about it,
    wherever it stands in the list now. One whose words changed, or that is gone, loses it, and the edit page
    names each loss before the person saves. That list and what happens afterwards come from one function. This
    replaces points 5 and 9 where they say "rewords": only the person's own edit of those words ends a ruling, a
    take-on or a flag. A model can no longer reword a requirement (point 25).
28. A stored ruling, take-on or flag whose words no requirement of the program's list has, while the objective's
    text is the one it was made for, cannot come about after points 25 to 27. Where one is found all the same (a
    file that was edited, a damaged store), no step of any run is performed by an agent until the person removes
    or renews it: nobody can say which step it is about. This is the reading of point 2 that holds.
29. A reader's flag is kept for every planner, as point 5 says of a take-on, and the page says where a kept flag
    comes from, also when the rules plan ("called a judgment by <reader> on <date>, kept"). "Nothing in the
    product changes without the ensemble" holds for a program that no reader ever flagged.

**H. A model's reading of what a requirement accepts never lets a value in.**

30. For a requirement of a list a person wrote, what it accepts, rejects and limits is the rules' own reading of
    the objective's text, and only that is used when a value is planned. Each reader's reading of the same is
    compared with it as a whole: the accepted values, the rejected values and each of the three limits of days.
    When every reader that answered says what the rules say, nothing happens. When any part differs, or a reader
    reads something where the rules read nothing, the requirement becomes a judgment requirement, with a note that
    names the readers and what each said. Nothing of a model's reading is merged in: not a value that "the
    objective's text holds", not a limit in a field the rules left empty. Point 10 is replaced by this.
31. For a requirement of an accepted reading, what it accepts is what the person saw and accepted (point 23).
    Another reader's list is a different list and is compared with nothing.

**I. A name that goes to a browser has the form of a name.**

32. Point 13 is replaced. The status gives a model's name only when it passes one check of form, applied to every
    name from every variable and every list: letters, digits and `. - _ : /`, at most 100 characters, no `://`, no
    space, no quotation mark, and an `@` only where a model id has one: in front (`@cf/meta/name`), or once before
    a version that begins with a digit, or a digest (`name@20240620`). (The first wording refused every `@`; the
    coordinator changed it after the repair, by hand, because it withheld the names of one open-model
    host and made two of its models one participant.) Besides, it is neither equal to, nor part of, nor does it contain the value
    of any other variable of the server's environment that is eight characters or longer, leaving out the
    variables whose purpose is to name models. A name that fails is given as configured with its name withheld,
    and a warning names its position only. No list of known key or address variables decides this; such a list may
    refuse more.
33. Error text from an upstream server is withheld for every endpoint, a vendor's own base address included.

**J. One source for every sentence.**

34. Who is asked when a button plans again is computed by the function that the button calls, and the page shows
    that function's answer beside every button that plans again, also for an imported ruling and for "Plan again".
    What is open is computed by the one function that stops runs, and every count and every "nothing needs your
    ruling" on a page is that function's answer for the program as it is stored now. A check holds both with
    readers that record their calls: for every button that plans again the names shown are the calls made, and no
    state of the block says that nothing is open while a run would stop.
35. Point 14 is completed: "agree" needs at least two readers that each answered every item and gave the same
    answer for each. A reading of the objective is never agreement. The reader whose accepted reading is in force
    is named as the one who read the list. Point 16 holds on every page: the requirements list, the evidence (a
    requirement a model wrote has the source "planner inference" until it is accepted and "accepted by you"
    after), and the heading.
36. The line about the budget counts every model call made for the plan, the decision model's included.
37. A stored report whose parts contradict each other or the program is unreadable as a whole, and so open
    (point 1). What a program stores of readers' texts has one limit for the whole program, and what is cut is
    said.

**K. What the first attempt left.**

38. The first attempt at this repair was stopped after twenty minutes. It left two commits (`dbec92b`, `966a819`)
    and changes that are not committed: see `git log` and `git status` in the working copy. Keep what these points
    keep: a ruling found by its words, one source for who is asked, the check of a name's form. Take out what they
    replace: the list joined from all models, each model's list as "a way to a form", the question that is asked
    only where an end destroys or sends, and the reading of "excludes". Say in the report what was kept and what
    was taken out.

Checks these points need, besides one per finding: an objective without a list with one reader, with two readers
whose lists differ, and with a reading whose plan ends on "Close account"; accepting, then planning again with a
reader that words the list differently (the list does not move); a take-on, a ruling for a field and a flag, each
through a line inserted above, a line reworded, and "Read my objective again"; an imported accepted reading; a
reader that accepts the value the objective excludes, and two readers whose limits cannot both hold; every model
variable holding an address, a key that is in no variable, a key with a character missing, a key in quotation
marks; and the two checks of point 34.

## Amended on 1 January at 14:50 UTC, after the first attack and before its repair

Three reviewers found 31 things in the wired product (`docs/review/ensemble-wiring-round-1.md` has them), five
rated critical, which are three: an open question about a requirement the plan places nowhere stopped no run; the
employee guide's two ways of running went past a disputed step; and a ruling was silently given up at a later
plan. They also listed 18 sentences of the briefs that can be read two ways. This section decides them. Where it
differs from the text below, from stage 1, or from the suggested fix of a finding, it decides.

**A. A program has open questions, or it has none. While it has one, no agent commits.**

1. An *open question* is any of: a dispute of the stored report, about a placement or about the destination; a
   ruling on record that the plan in force does not follow, for whatever reason (the plan could not follow it, its
   options changed, the readers were not asked, the plan was made by another planner); a stored report or a stored
   ruling that cannot be read; a report that was made for another workflow than the one the program has now (a
   demonstration that was adopted, for instance). What cannot be read is open, never absent.
2. While a program has an open question, no agent performs the commit step of its workflow, in any kind of run,
   and no agent performs a step that enters the requirement a placement question is about. With an open question
   about the destination no step runs by itself, as before. So a question about a requirement that the plan places
   nowhere stops the record from being submitted.
3. **One door.** This stop is not an argument a caller can leave out. Everything that runs a program's workflow
   (Mission Control's run, a single step, "Do this step for me", Get It Done, the simulated users, the dev page)
   goes through one function that takes the program and derives the stops from its claims. A check holds that
   nothing under `components/` or `app/` calls `runWorkflow` any other way. `components/employee/**` is the
   repair's to change for this.
4. No sentence on any page says that nothing needs a ruling, that a run stops, or that a plan follows a ruling,
   unless that is so for the program as it is stored now.

**B. What a person decided stands until the person changes it.**

5. "None of these: I do this myself" is about the person, not about the options. It makes the requirement a
   judgment requirement in the program itself, with who and when, and that flag is applied before every plan,
   whoever plans (the ensemble, one model, the rules), until the person takes it back or rewords that requirement.
6. Every other ruling on record that the plan in force does not follow is an open question (point 1) until the
   person removes or renews it, and the page says which ruling and why it is not followed.
7. A ruling can be given only when it can take effect. When a reader behind an option cannot be asked (the
   ensemble is off, the status is not known yet, a participant is gone) and the last plan is not in memory, the
   buttons are disabled and the block says why. The stored report and plan stay; nothing replaces them with a plan
   that contradicts a ruling.
8. Rulings in an imported program are not this person's. They are shown as made in the imported file, count as
   open questions, and each can be renewed.
9. Planning again with the same objective keeps flags and rulings. Only a changed wording of the objective resets
   them, and the page says so before it happens.

**C. Synforma does not choose between readers, also in what a requirement accepts.**

10. For a requirement the rules did not list, nothing is taken from "the first member" but its wording, for
    display. Its expectation is what members gave, each accepted value, rejected value or number of days kept only
    when the objective's own text holds it (the same words, any case). A value one member accepts and another
    rejects makes the requirement a judgment requirement, with a note that names both. Stage 1's sentence "wording
    and expectation are the first member's" is withdrawn for the expectation.
11. No destination is offered with a button when its commit control is one the shared vocabulary calls
    destructive (`classifyControl`), whoever named it, unless the rules' own plan ends there. It is listed as text
    with the reason.
12. The budget is shared by shares. Each member asked in a job has `maxTokens` divided by the number of members
    asked; a member over its share is dropped from the later calls of that job and nobody else is. A count a member
    reports about itself is cut to what its request and its reply could hold. Stage 1's sentence that a job starts
    no call once the sum is reached is read per member.
13. The check that a model's name is not a key or a host holds for every provider, in `PLANNER_ENSEMBLE` and in
    the job routes alike: such an entry is left out, with the warning that names its position only. A key never
    reaches the status.

**D. What the page says is what happened.**

14. "Agree" is said only when every reader that answered gave the same answer for every item and no reader alone
    changed the plan. Otherwise the line gives counts: items where the readers said the same, where one reader's
    answer was used, where they differed and the rules' plan stands, and how many need a ruling. A reader that said
    nothing, or that the budget kept out of a job, did not plan and is not counted as if it had.
15. A plan is the ensemble's when any item of either job has something in force that the rules did not say: a
    model's wording, title, constraint, list, flag or placement. "The other readers changed nothing" is said only
    when nothing of that kind is in force.
16. A model's words are shown as a model's. Where a model worded a requirement, the block asks with the objective's
    own sentence and shows the model's wording set apart, with who wrote it. "Each read alone" is true within one
    job: where the rules found no list, every reader was given the list one reader wrote, and the page and both
    documents say that where it happened.
17. Every sentence about who receives the objective counts every reader that receives it: the participants and the
    decision model.
18. No option of a question carries a mark the others lack. Where the plan has the requirement now is one line
    under the options, for every question.
19. The sentence above a question that needs a person is read from the core's note by its reason and says what
    happened, in the direction it happened. A placement is credited to the decision model only when that is why it
    is in force; a ruled one says "ruled by you". The activity table has a row for the decision model; the rule
    readers make no calls and have none, and a line says so.

**E. The branch this repair works on.**

20. Before this repair the coordinator merged the judgment rule's final state into the wiring branch (sections V
    and X of `review/z-judgment-repair.md`). It changed the runner, the question, the approval (a box on the
    commit screen is a box the person ticks there), the employee guide's two ways of running, the rules' planner,
    and how a field's groups are read. `docs/review/ensemble-wiring-merge.md` in the working copy says what
    conflicted and lists the five checks of `verify/ensemble.spec.ts` that fail on the merged branch. They are part
    of this repair: the core and the shared guard change to read what the judgment rule now does, the judgment
    rule does not change. The earlier instruction to leave the runner and the two dialogs alone was for the
    builders, while that work was in flight; the repair may change a caller of the runner, and the one door of
    point 3 is its to build. It still changes nothing of what the judgment rule decides.

## Goal

A program can be planned by several readers. Where they agree, the plan is what it would have been. Where they
disagree, the step that depends on it does not run by itself, the person sees who said what, rules once, and the plan
follows the ruling from then on. Without any model key the same works with the three rule readers, so the published
prototype can show it.

Off by default. With `PLANNER_ENSEMBLE` unset and the planner preference untouched, nothing in the product changes.

## 0. Additions to the core (built first, with the core's own specs extended)

Three additions to `lib/synforma/ensemble/`, each with cases in `verify/ensemble.spec.ts`, and none of them changing
what the core does when they are not used.

**0.1 A delegate for the two other jobs.** `EnsembleOptions.delegate?: Planner`: `diagnose` and `composeAssistance`
go to it (to the rules without one), and `takeCalls` and `kindFor` include the delegate's for those two jobs.

**0.2 Planning again without asking anyone.** A person who rules must not wait for the models again, must not pay
for them again, and must not find that a model answered differently the second time, so that the ruling just made
no longer fits.

```ts
/** The mapping job again, from the answers this planner already has, with these rulings in place of the earlier ones. */
replan(input: InferWorkflowInput, rulings: Ruling[]): Promise<Workflow>;
```

- It uses the members' answers, the decision model's choices and flags, and the readings of the last mapping job of
  this planner. It asks nobody, spends nothing of the budget, adds no call record and does not call `onWait`. Every
  member's status stays what it was.
- The report's items, disputes, `rulingsApplied`, `rulingsIgnored`, `rulingsUnmet` and `judgment` are made again.
- When this planner has done no mapping job, or the input is not that job's input (the requirements of
  `input.parsed` and the ids and routes of `input.states`, value for value), it does the mapping job in full, as
  `inferWorkflow` with these rulings would.
- The same answers and the same rulings give the same plan and the same report as the first time.

**0.3 Where the plan ends.** The core keeps a model's object hints out of the parse: they decide which form wins. So
a model that reads a sentence such as "get returned goods booked the day they arrive" and knows it is about returns
has no effect yet. It gets one here, through a person.

- The *destination* of a plan is `<route of its commit step>::<key of the commit control>`, with the words
  "<name of the control> on <label of the state>" for a person. A plan without a commit step has the destination
  `<route of its last step>::` and the words "<label of the state>, nothing is submitted". An empty plan has none.
- In the mapping job, when this planner did the objective job itself and at least one model gave object hints that
  differ from the rules', there is one item `destination` (kind `destination`, job `mapFields`):
  - `rules` answers with the destination of the plan of reference. It always counts.
  - Each such model answers with the destination of the plan the rules make alone when that model's object hints
    and entry hints stand in the parse in place of the rules' own. Everything else is as in the plan of reference;
    the target behaviour stays the rules', so no model's wording can offer a destructive button. It counts unless
    that plan is empty.
  - All counted answers name one destination: `agreed`, and nothing changes. Otherwise `disputed`: the plan of
    reference stands, and `report.disputes` gains an entry with `itemId: "destination"` and `kind: "destination"`.
    `Dispute` gains `kind: "mapping" | "destination"`; `requirementId` is empty for a destination.
- **When the rules place nothing.** The core keeps no hint on an empty plan of reference, so a plan that only the
  members' mappings could make does not appear by itself. Here it becomes an option: when the plan of reference is
  empty and the counted positions that are `agreed` or `single` would together make a plan, there is a destination
  item in which `rules` answers with the empty destination (`""`, in words "No plan: the rules place nothing") and
  the members behind those positions answer with that plan's destination. It is `disputed`. A ruling for the
  members' destination makes that plan the plan of reference, and the mapping job then works against it as against
  any other.
- A ruling fits when `itemId` is `"destination"`, `among` holds exactly the destinations on offer and `answer` is one
  of them (`answer: null` does not fit: there is no "none of these" for a form). It makes the chosen plan the plan of
  reference: the rules plan with the hints of the first member, in member order, behind the chosen option, or with
  their own when `rules` is behind it. Outcome `ruled`. Everything else in the mapping job then works against that
  plan. The members' positions were given for the same states, so they hold for either form.
- Without a ruling the plan ends where the rules alone end it: property 1 of the core is unchanged. With one, the
  report says who ruled and what.
- `kindFor("mapFields")` is `"ensemble"` when the destination item is `disputed` or `ruled`.

**0.4 A ruling names its field exactly.** A hint is handed to the rules as the field's name, so a ruling for one of
two fields of the same name ("City" under Billing, "City" under Shipping) usually cannot be followed and stays unmet.
The rule planner's requirement gains an optional exact field (`expectation.fieldKey`, with the state's route): a field
with that key on that route scores 1 and every other field scores as before. Rulings and hints set it beside the
name. This changes `lib/synforma/planner/heuristic.ts` by one comparison, with a check of its own in the planner's
spec, and nothing else in the rules.

**0.5 One guard for what a hint may change.** Two pieces of code now answer the same question, what a reader's
placement may change in a plan: the core's procedure (`lib/synforma/ensemble/apply.ts`) and the guard of the
single-model planner (`shapeOf` and `objection` in `lib/synforma/planner/remote.ts`). They were written apart on the
same night, and the reviewers of one found two gaps that the other had as well (the date that goes with a requirement
landing in another requirement's field, and an option the rules had entered being taken away). Two implementations
of one rule drift; this repository has paid for that once already with the reader of control names.

- The rule check moves to one module of the planner layer that both use: given the plan of reference, the plan with
  one more placement, and the requirement concerned, it names the first rule broken, or none. It knows nothing of
  members, items or rulings.
- The core's procedure calls it for rulings and hints as it does now. `RemotePlanner.inferWorkflow` calls it for each
  of its hints and drops a hint that breaks a rule (it has nobody to ask, so a hint that "needs a person" is simply
  not used there).
- `verify/remote-planner.spec.ts` (its sections 4d and 4e) and both ensemble specs pass unchanged. Where the two
  guards differ today, the difference is listed and decided for the stricter reading; the one known difference is
  that the single-model planner lets a hint move a requirement from one field of the commit step to another.
- Where the rules have no plan, the single-model planner keeps letting the model's mappings make one; the ensemble
  keeps its empty plan and offers the form to the person (0.3).
- (1 January, after the core's third round.) The shared guard is the core's "What may change": one list of
  everything a plan does and a closed list of how the plan after may differ from the plan before. The single-model
  planner's own comparison grew towards it on the same morning (it compares every value and every other action, and
  lets through only a tab or a control that itself says whether it is expanded); where the two still differ, the
  stricter of the two decides, and the difference is listed.

**0.6 A flag is never lost while it could belong to a requirement.** The core aligns a model's list with the rules'
by text alone. A model's requirement that aligned with none is reported, but a judgment flag on it changes nothing,
so a model that rewords one line beyond recognition loses the flag it put there. The single-model planner's rule is
the safer one and becomes the core's: when a member's list has a flagged requirement that aligned with none, every
requirement of the rules' list that this member's list aligned no line to is a judgment requirement. Its item
`judgment:<id>` names the member with the note `"one of <n> lines this member called a judgment matched no
requirement; it may be this one"`, and the outcome is counted as that member flagging it. No id and no position is
read for this. Asking a person once too often is the cheap mistake.

**0.7 A switch turned only to reach the field a requirement leaves.** The closed list has no entry for it, so a
requirement behind a switch can be moved by nobody, not even by a ruling, unless another field behind that switch
still needs it. Add it to the list: a switch the plan before turned on only to reach the field `r` leaves is no
longer turned on, and the item's note says so (`"; <label> is no longer switched on"`). Not turning a switch is
never an entry. A switch that holds a requirement's own value, or that another field still needs, stays as it is.

**0.8 Rule 8 reads a field as the judgment rule does.** The core reads a field's region as its group, so a section
called "Review" makes every field in it ask for a judgment. The judgment rule has one function for what a field's
own words are (`asksForJudgment`, with the screen's own heading and a heading that names the screen's task left
out). Rule 8 calls that function, so that the planner and the runner cannot disagree about one field.

**0.9 A rationale is cut when it is read.** A mapping's rationale and a step mode's are only shown. They are cut to
500 characters when a reply is read, and never compared.

## 1. Server

- **`PLANNER_ENSEMBLE`**: unset, empty or `off` means off. Otherwise a comma-separated list of models in the form the
  job routes use (`provider` or `provider/model`, split at the first slash). An entry that is not valid or not
  configured is left out with one warning that names the position in the list and never the value. Duplicates count
  once. The order is the order of the members.
- **Status**: `GET /api/planner/status` gains `ensemble`, a list of `{ configured: true, provider, model }`, absent
  when off or when nothing in the list is usable. Nothing else about a model is revealed, as today.
- **Route**: a request may carry `member`, the same `provider` or `provider/model` text. It is accepted only when it
  names a participant; that model then answers the job. Anything else is `400` with the fixed text
  `"member not in the ensemble"`. A job routed to the rules (`PLANNER_ROUTE_…=rules`) stays the rules' for members
  too: `503`, as today. Without `member` the route behaves exactly as before.
- Origin check, rate limits, the body limit, the deadline and the daily budget apply to a member's call as to any
  other. Each member call is one call in the budget.
- A vendor's rate limit (`"planner provider rate limited"`) concerns that member. The route's own refusals
  (`"rate limit exceeded"`, `"daily planner budget reached"`) concern everyone, and the browser stops asking further
  members of that job when it sees one.
- docs/OPERATIONS.md: the variable, what is sent to which provider when it is set (every participant gets the
  objective and the field names of the discovered screens), the cost (up to ten calls a plan), and how to turn it off.

## 2. Browser client

- `lib/synforma/planner/member-call.ts`: `createMemberCall(endpoint?)` returns the core's `MemberCall`. One POST per
  call with `member`; the reply's result and meta on 200; otherwise `ok: false` with the body's error when it is one
  of `ROUTE_ERRORS`, else the fixed words for an unreachable route. It honours the signal and never throws.
- **Preference**: `plannerPreference` gains `"ensemble"` ("Several readers"). With it, planning uses the ensemble:
  the server's participants when there are any, otherwise the three rule readers alone. `"auto"` uses the ensemble
  only when the server names participants. `"heuristic"` and `"llm"` are as before.
- `createPlanner("ensemble", status, { decider, rulings })` builds an `EnsemblePlanner`. The other two jobs
  (`diagnose`, `composeAssistance`) go to the planner the status gives those jobs, as before: the ensemble planner
  takes that planner as its delegate (section 0.1).
- `resolvePlannerKind` and `programPlannerKind` know the new kind: a program planned by the ensemble is planned
  again by the ensemble while it is available, and by what the preference gives otherwise.
- Labels: "Ensemble planner · 3 readers" where a planner is named; the vendor map gains the kind.

## 3. Planning with the ensemble

In `components/demo/session/use-discovery.ts` (`plan`) and `app/dev/engine/page.tsx`:

- With an ensemble planner the decision model is handed to the planner and `decidePlan` is not called apart from it:
  the decision model is a member. The graph's decision marks come from the report.
- After planning, `planner.takeEnsemble()` is stored with the program (`program.ensemble`), next to the planner calls.
- (1 January) The program's requirements take their judgment flags from `report.judgment`: a requirement in that
  list is stored with `judgment: true`, whoever flagged it, before anything can run. The engine's guard for judgment
  fields reads the program's requirements, and a commit step carries no flag of its own. A flag is never taken away
  by a later plan unless the objective is read again.
- The program keeps the person's rulings (`program.rulings`) and passes them at every plan.
- (1 January) The planner of the last plan is kept in memory for the program while the page is open. A ruling plans
  again with `replan` (section 0.2): nobody is asked. After a reload there is no such planner, and a ruling plans in
  full.
- The discovery log gets one line in plain words: how many readers, how many items agreed, how many disputes.
- Stored programs can have been imported: the report and the rulings are read through a schema, and anything that
  does not fit is ignored, never trusted.

## 4. Disputes are contested claims

`claimsFromProgram` adds, for each dispute of the stored report:

- a claim with subject `requirement:<id>`, predicate `placement_disputed`, status `contested`, a statement that
  names every option with the readers behind it, and the reason "Readers disagree. Synforma does not choose between
  them; a person rules.";
- so that the trust engine stops autonomy for the step that fulfils that requirement, by the rule that already
  exists for contested claims. Check that it does in every caller: Mission Control's run, a single step, Get It Done,
  simulated runs.

A settled dispute gives a claim with predicate `placement_ruled`, status `validated`, validated by the person, with
the time.

(1 January) A dispute whose ruling could not be followed (`rulingsUnmet`) stays a contested claim; its statement adds
what was ruled and why the plan could not follow. A destination dispute gives a claim with subject `workflow`,
predicate `destination_disputed`, status `contested`: while it stands, no step of the workflow runs by itself, in any
kind of run, because every step depends on which form the objective is about. Ruled, it is `destination_ruled`,
`validated` by the person.

## 5. Ruling

In the Understand phase, where contested claims are listed, each dispute gets a block:

- the requirement's number and text;
- each option: the field's name and screen, and the readers that named it, as plain text;
- one button per option ("Use this field") and "None of these: I do this myself";
- no option is preselected, the order is by the field's label and never by the number of readers, and nothing
  recommends;
- a model's own words (a rationale) are not shown here.
- (1 January) an option marked `elsewhere` is listed with its readers and the words "on another form: this plan
  cannot fill it", and has no button. It is still part of what the ruling was made among.
- (1 January) a destination dispute has a block of its own, above the others: "Which form is this objective about?",
  each option with the button's name, the screen, and the readers behind it, one button per option ("Use this
  form"), no "none of these". The same rules: nothing preselected, ordered by label, nothing recommended.
- (1 January) a ruling the plan could not follow is shown with the core's note ("ruled, but …"), and the dispute is
  still open.
- (1 January) a dispute that exists because a reader may not do something alone (the core's note begins "needs a
  person") says so in plain words above its options: "Readers place this in a field the final step fills. Synforma
  does not change that step by itself." The option the plan has now, if any, is marked "as planned now".

Choosing stores a `Ruling` (`itemId`, `answer`, `among`, `by`, `at`), writes an audit entry and plans again (without
asking the readers again while the planner of the last plan is in memory). The plan
then holds the ruling, and the block shows what was ruled, when, with "Change my ruling", which removes it and plans
again. A ruling whose options changed is shown as "no longer fits" and is not applied.

## 6. The readers, shown

- **Advanced view, Understand phase: "Readers".** Members with what each did per job (answered, failed and why,
  not asked and why), time and tokens where reported. Items by kind with each reader's answer, whether it counted,
  the outcome and what is in force. (1 January) All kinds are shown: requirements only models listed, the words a
  model gave, a model's readings that were not used with the reason, the destination, and every "given up" note. One line of counts and one of the budget used. Every number is a count from the
  stored report.
- **Simple view:** one line: "3 readers planned this and agree", or "1 disagreement needs your ruling" linking to it.
- **Waiting:** the planning wait line says how many readers are awaited (`onWait` with kind "ensemble").
- **Settings, planner section:** the new preference with one sentence on what it does and what it costs; the
  participants the server names; the budget. The model matrix marks the participants.
- **Model activity:** one row per reader and job, as the table already groups by provider and model. `mappingCall`
  and `plannerLabelFor` no longer assume one mapping call per plan.

## Tests

Unit: the variable's parsing and the status; the route with `member` (participant, stranger, a job routed to the
rules, every guard still in order); `createMemberCall` against a mock route (every status, a hang, the signal);
`createPlanner`, `resolvePlannerKind`, `programPlannerKind`; claims from disputes and from rulings; a stored report
and stored rulings of the wrong shape.

Browser, with a mock planner server that plays two models:

- they agree with the rules: the plan is the rules' plan, the Readers table shows it, the run reaches the approval;
- they disagree on one requirement of the CRM objective: the dispute block appears, a whole-workflow run stops at
  that step and says why, nothing is filled for it; the person rules; the plan follows; the run reaches the approval;
  "Change my ruling" brings the dispute back;
- one model fails or hangs: its row says so, the plan is made from the others, the wait ends on time;
- no model at all, preference "Several readers": the three rule readers plan each of the five default objectives;
  report what they disagree about, if anything;
- (1 January) a sentence objective without a list, on an application with two forms, and two models of which one
  names the other form: the destination block appears, no step runs by itself, the person rules, the plan ends on
  the ruled form, and the ruling needed no second call to any model (count the requests);
- (1 January) a model flags a requirement that the commit step fills: the program's requirement is a judgment
  requirement after planning, and an agent run does not enter its value;
- (1 January) the CRM's default objective with the rule readers alone: the one dispute has an option on another
  form, which is listed without a button;
- the waiting line, the Settings section and the activity table;
- without the variable and with the default preference: no request carries `member`, and the pages show no ensemble.

## Must not change

- The core's rules (stage 1), except the additions of section 0 (0.1 to 0.9).
- What a plan is without the ensemble.
- The judgment rule: a judgment requirement moves only by a ruling.
- Keys stay on the server. The browser learns `{ configured, provider, model }` and nothing else about a model.

## Documents

docs/ENGINE.md (the ensemble: readers, items, outcomes, disputes, rulings, the budget, what it does not do),
docs/OPERATIONS.md (section 1 above), docs/ARCHITECTURE.md, README, `.env.example`.
