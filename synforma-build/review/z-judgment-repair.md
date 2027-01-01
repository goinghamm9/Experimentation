# Judgment fields, second pass: the rule made structural

Commit 50c8834 on this branch implemented the rule in `z-judgment.md`. Three reviewers then demonstrated 26 ways
around it (`z-judgment-round1.md`, with every script under `/tmp/judgment-attack-1-*/`). Three are critical: an agent
still chose a judgment value and submitted it with nobody asked.

Almost all 26 have the same five causes. Fix the causes. Do not patch the 26 examples one by one: a path-by-path guard
is what failed.

This document changes the rule of `z-judgment.md` in one place (section G below is stricter than its point 3) and
replaces `prefilled`. Everything else in `z-judgment.md` still holds.

## The five causes, and what replaces each

### W. Judgment was a property of the plan's action. It is a property of the live field.

A field is a judgment field because of what it asks, not because of which action of the plan happens to reach it.
Today the fill loop asks `judgmentOf(action)`. A routine action that lands on a judgment field (a rebuilt
demonstration's `{{field:key}}`, a second field for the same requirement, a re-grounded name, a consent rule, a reveal
switch, a repair) writes into it.

**One write guard.** Every write to a live field (type, select, check, and any click or expand whose live target is a
field: a switch, a box, a radio, an option) goes through one place, and that place asks about the LIVE field:

- For a non-synthetic actor, if the live field is a judgment field and the value is not a person's value for that very
  field, the write does not happen. The field is then treated as what it is: asked about, or left.
- Once a field holds a person's answer, no later action of the run writes to it, in any scope.
- The guard is where the action is performed (`perform`), so that a caller added later cannot go around it. The loops
  above it decide what to do with a refusal; they do not replace the guard.

`isJudgmentField(field, page)` already exists and already knows a field by this run, by the plan, by `policy.leave` and
by what it asks for (`requirementFieldScore`). Use it for every write, check its threshold against the reviewers'
cases (two fields that both answer one flagged requirement; a box that states the judgment; a field of the updated
interface reached by a plan made on the old one), and say in your report which threshold you chose and why. When in
doubt a field is a judgment field: asking a person once too often is the cheap mistake.

Covers INV-1, INV-2, INV-3, INV-5, commit-5, commit-6, question-4 and the invention half of J1-7.

### G. "Is the field still open?" was guessed from what it holds. It is no longer guessed.

`isOpenField` and `isOpenValue` decide from the live value whether a person has meanwhile decided. An application
default, a placeholder, a value the requirement does not accept, another ticked box, a value list with the same label:
each passed as a decision (commit-1, commit-2, commit-3, commit-8). No reading of a value can tell who put it there.

**The stricter rule.** A whole-workflow agent run (`actor: "agent"`, no `policy.steps`, not routine) asks for approval
of a consequential or unknown click only when both hold:

1. Every judgment field met so far in the run (planned in this step or an earlier one, including one deferred to a
   later screen, one that could not be found, and one the write guard turned up) was answered by a person for this
   run: in the question, or by a context entry the person wrote for exactly that field (section P).
2. Each of those live fields holds exactly that answer now. Read them again right before the request; where a field is
   no longer on the screen, use the review screen's repeated value only when it is unambiguous, and otherwise treat the
   answer as not confirmed.

If either fails, the run ends in front of the click and names what is missing and why, in plain words: left by the
person; not found on the form; changed by the application after the person chose it; not yet reached. It asks for no
approval and submits nothing.

So: "I will enter it myself" now also means "and I will submit it myself". The agent fills the routine fields, stops
in front of the commit, and says so. It never reads the field later to decide that the person has done it. Say this
in the dialog where the choice is made, in one short line next to that button, so that nobody is surprised.

A judgment requirement of the objective that no action of the plan and no live field answers cannot be asked about.
Name it in the approval request as a statement the person makes by approving ("Requirement 2 needs your judgment and
Synforma found no field for it. Approving means you have judged it."). Where no approval would be requested
(approvals turned off, automatic commits), the run ends in front of the click instead.

Delete `isOpenField`, `isOpenValue` and what only they use, unless a caller outside this rule still needs them; say
which. Routine scope (Get It Done), its approval dialog and the commit step after that approval stay as point 4 of
`z-judgment.md` describes.

Covers commit-1, commit-2, commit-3, commit-4, commit-7, commit-8.

### P. Who wrote a context value was inferred by comparing it with today's suggestion. It is recorded.

`prefilled: contextFor(target)` is computed again at run time. A suggested date saved yesterday differs from today's
suggestion and so passes as written by a person (INV-4, question-1, J1-5: the same fault found three times).

- Record provenance where the value is created: the keys of the work context that a person edited, kept with the
  session and stored with the program next to its context. The runner receives those keys (name it plainly, for
  example `personKeys`), not a second copy of values to compare.
- A missing record means nobody edited anything: a program stored before this change, a caller that passes nothing.
  That is the safe default and it must be the default of the type.
- A person's context entry answers a judgment field only when its key is the requirement's id, the requirement's field
  hint, or its words are exactly the words of the field's name (case and separators aside). No prefixes, no partial
  matches, no 0.6 score (INV-6). Anything looser is a question for the person.
- A person's context entry is used for the field it names and for no other field (J1-7).
- Remove `prefilled` from the runner and from every caller.

### E. A person's value left the run through side doors. There is one door, and it is shut.

- **Events.** Nothing a person decided may reach an event: not as a value, not inside an alert the application wrote,
  not in a renamed control's name, not in an address (J1-8), not in a driver's error text. Put one filter where events
  leave the runner. It replaces every occurrence of a person's value of three characters or more, in any string of the
  event's data and in its message, with the field's name in square brackets. Stored addresses are generalised.
- **Approvals.** The dialog shows the person their own values while it is open. The stored approval record and every
  export hold, for a field a person decided, that a person decided it and not the value; this also holds for a denied
  approval (J1-4). The ledger keeps before and after values because Undo needs them; say so in OPERATIONS.md, and keep
  person-decided values out of what `exportJSON` writes.
- **Identity.** `collected` and `decidedByPerson` are keyed by the live field's key, with the name kept for display and
  the section added when two names are the same (J1-6). A value Synforma chose must never be shown as the person's,
  nor the other way round.
- **Sources at approval.** Every value in an approval request carries where it came from: decided by you; from your
  work context; chosen by Synforma's rules; and, for a box ticked on the person's behalf whose wording is a statement
  in the first person (the existing `CONSENT_RE`), "you make this statement by approving". The dialog shows the source
  of each value in words. This makes the values the rules still invent for requirements nobody flagged (the
  implementer's `still_invented` list) visible at the one moment a person decides. It changes no behaviour of the run.

### T. What the run says at the end was a fixed sentence. It is read from what happened.

- After a commit the application accepted, the judgment gate is over. A success message and a fresh empty form at the
  same address are not "left for you" (J1-1). `keptFormOpen` already tells the two apart.
- "Nothing was submitted" is said only when the run's ledger holds no consequential action. Otherwise name what was
  performed (J1-2), the way Undo already derives it.
- A click counts as refused by the application only when an alert appeared that was not there before the click, or a
  field became invalid. A banner that was already on the page ends nothing (J1-3: Get It Done, "Do this step for me"
  and agent runs must click Next again as they did before 50c8834).

### S. Added on 1 January at 02:15 UTC, for the third round: when Synforma cannot tell, it does not enter

The second round's reviewers showed the limit of cause W. Whether a live field is a judgment field is decided by
words, and words miss: a field called "Signatory", "Primary contact" or "Approved by" answers "a named decision-maker
contact", scores below the threshold, and gets a value the rules made up (their INV2-1); a flagged requirement with a
percentage in it was classed as an outcome and its approval field was set to "Approved" (INV2-2); routine fields with
a shared word were asked about, and some ended the run (INV2-4). A better word list, a new threshold or another
scoring rule moves the hole. **Do not answer a miss of recognition with more words or another score.** What closes it
is a rule about what an agent may enter when it is not sure:

1. **A field is also a judgment field by its own words.** Its name, the name of its group and its help text are read
   with the same list that flags a requirement (`needsJudgment`). What the objective says, and how a requirement was
   classed, does not matter for this.
2. **The flag does not depend on the kind.** A requirement with the judgment flag is never dropped and never left out
   of a check because of its kind.
3. **A flagged requirement is answered, or it is open.** It is answered when a field that clearly answers it holds a
   person's value for this run. While it is open, an agent enters no value that a rule made up (the source `rule`:
   a default, a first option, a senior title, a generated date or text) into any field of that form that is bound to
   no requirement, and into no choice field at all (a select, a radio group, a switch, a box that is not a
   first-person statement, a tab or a toggle that holds a value). Those fields go into the question for that
   requirement as what they are: "Synforma is not sure which field requirement N asks for. These fields have no value
   from you", with nothing selected. The person answers them, or leaves them, and the rule then goes on as written.
   In routine scope they are left.
4. **Looking is not choosing.** A tab or a section opened to look for a field is put back as it was when nothing was
   entered there.
5. **The statement says what happened.** The approval never says "Synforma found no field for it" about a form on
   which a rule of Synforma's chose a value: it names that field and that value and says a rule chose it.

Point 3 costs questions. That is the cheap mistake this document already chose. It does not cost the five practice
applications' default runs anything while only the first one has flagged requirements and their fields are found:
show that with the counts of questions per default objective before and after, on both interface versions.

Not in this pass, and not to be reached by heuristics: the general rule that every value an agent enters has a source
a person can see (the person, the objective's own words, the record, the work context), and that a value without one
is put to the person. It becomes a stage of its own (`designs/source-or-ask.md`).

### U. Added on 1 January at 06:32 UTC, before the third round's repair: bound, or the person's

(The repair's instructions call this "section U, added at 07:10": the coordinator misread the clock when writing
them. The section is this one.)

Point 3 of S said a flagged requirement is answered "when a field that clearly answers it holds a person's value".
That word was the coordinator's mistake. "Clearly" became a second word machine (the parts of a requirement, person
words, neutral words, side words, what a name ends in), and the third round's reviewers went around it as they went
around the first: once some field counted as the clear one, the rules filled the field that was really meant
(INV3-1: "Approver" beside "Manager approval"; INV3-2: "Signatory" beside "Buyer segment", "Signed off" beside
"Budget category", seven forms in all). S itself said not to answer a miss of recognition with more words or another
score. This section takes the score out of the decision. It replaces point 3 of S and the last paragraph of S about
the default runs; points 1, 2, 4 and 5 of S stand.

1. **There is no clear field.** Whether an agent may enter a value never depends on whether some field is, or is
   not, "without doubt" the field of a flagged requirement. `clearParts`, `clearlyAnswers`, `hasClearFields`,
   `hasItsField`, `aboutTheSubject` and the word lists that only they need decide nothing any more: take out what
   nothing else uses, whoever wrote it and in whichever round. `judgmentAnsweredBy` keeps one job: saying which
   flagged requirements a field may answer, for the wording of the question and for the ledger. It looks at that
   field alone, never at the other fields of the form.
2. **On a form that needs a judgment, an agent enters only what the plan binds to a requirement nobody flagged.** A
   form needs a judgment when the objective has a flagged requirement, or a field of the form asks for a judgment by
   its own words (S1). On such a form, on every screen of it until it is submitted or left:
   - *Bound* is said of one entry: it is the plan's own fill of this field with the value of a requirement that is
     not flagged (`{{req:id}}` or `{{req:id:date}}`), the live field is the one that action was grounded to, and
     the field does not ask for a judgment by its own words. For a choice (a select, a radio group, a box, a switch,
     a toggle or a tab that holds a value) one thing more: the field's name, group or help text carries words of the
     requirement. Options alone bind nothing, because an accepted value fits many lists.
   - A bound entry is the plan's. That a flagged requirement also scores on the field does not make it the
     person's; its own words do. (This is what keeps "Table name" from being asked about beside "Description",
     without a clear test.)
   - Nothing else is an agent's to enter there, whatever the field is called and whatever kind it is: a default for
     a field no requirement asks for; an option copied from another requirement's text (INV3-5); a box, a switch, a
     toggle or a tab that holds a value, set to bring a field up or for any other reason; a value from a model or
     the decision model; a suggestion of Synforma's own.
   - A field of that kind which the form requires, or which the plan would have filled, is the person's. It is in
     the question of its screen with nothing selected: under the flagged requirement it may answer, or else under
     one plain line that says this form needs the person's judgment and Synforma made up nothing on it. Where nobody
     is asked (routine scope, a run without a person) it is left and listed.
   - A first-person statement box keeps its own rule. What a person gave (an answer in this run, an entry of their
     own, a value they demonstrated for this field, a value they wrote down under this field's name) and what the
     application itself shows stay what they are.
3. **When a flagged requirement is answered.** When a person has answered, in this run, a field that was put to
   them under it. Or, when no field could be put under it, when the person has answered or knowingly left every
   field the form put to them. The approval says which of the two happened, with the fields by name; it never says
   "no field was found" about a form on which an agent entered anything it was not bound to enter (there is no such
   form any more: a check holds that). Get It Done says what it left and why, also when a flagged requirement has
   no field (R3-6).
4. **The cost, stated.** The sentence in S that the default runs cost nothing is withdrawn. The CRM's default run
   now also asks for Opportunity name, Amount and Expected close date: three fields no requirement asks for, on a
   form with two flagged requirements. With the word list repaired (point 6) the assistant asks for its template
   and its reviewer. Billing, data and ERP are unchanged while nothing there is flagged. Report the number of
   fields asked per default objective before and after, on both interface versions; let the person of the specs
   answer what is asked; tune nothing to lower these numbers.
5. **S1 in full (INV3-3).** The group of every field is in the snapshot: a fieldset's legend, a group named by
   `aria-label` or `aria-labelledby`, a section's own heading when it is not the screen's. `asksForJudgment` reads
   it for every field, whatever the field is called. No list of generic names decides whether the group is read.
6. **The word list (INV3-4)** is repaired in this pass as the second part of `z-vocabulary.md` says (stems with
   their endings, one check per stem), because S1 and the flag both rest on it. Nothing beyond that part: no new
   words.
7. **What this does not close, to be said in `docs/ENGINE.md` in these words.** A plan can bind a requirement
   nobody flagged to the wrong field; the approval names, for every value an agent entered, the requirement it was
   entered for. A form on which nothing is flagged and no field's words ask for a judgment still gets the rules'
   defaults. Neither is answered by more recognition. Both belong to the stage after this one
   (`designs/source-or-ask.md`): every value has a source a person can see, or it is put to the person.

A finding of the third round about which field a requirement asks for (INV3-1, INV3-2, INV3-5, INV3-7, and whatever
else rests on the clear test) is repaired by this section, not by its own suggested fix. Each gets a check that
fails without points 1 and 2: the reviewers' seven forms of INV3-2 and the form of INV3-1 as they wrote them, and
the same forms with every field renamed to words no list knows ("Field A", "Box 7"), which must give the same
result, since the rule no longer reads names to decide what is entered.

### V. Added on 1 January at 09:22 UTC, after the fourth round's attack and before its repair: no place left where a guess lets a value in

The fourth round found 41 things, one critical, and for the first time none of them is a rule choosing a value for
a field that the third round's forms showed. Section U held where it was attacked head on: a routine fill grounded
onto a judgment field is refused in every scope, and the forms with names no list knows end as the named ones do.
What the reviewers found is every other place where something is still *recognised* before a value may go in:
whether a form "needs a judgment" (decided late, or per address, so that defaults of earlier screens went out:
INV4-1, INV4-2, R4-C4), whether an entry is "bound" (by a name that looks alike, or by the driver's own weaker
matching: R4-C2, R4-C3, INV4-7, records-R4-5), whether a box is "a statement" (by how its words begin: R4-C8,
INV4-6), whether a heading or a field "does not count" (a task-like heading, "Search", "Filter": R4-C7, INV4-4,
INV4-10). Each is a guess that lets a value in. This section removes them. It also settles when a person's answers
end (the critical finding, R4-C1). It decides the findings it names, also against their suggested fixes.

1. **No form is special. The rule of U2 holds on every form.** Whether a form "needs a judgment" is not decided
   any more, at no moment and for no address. On every form an agent enters only what is bound (point 2), and a
   field the form requires, or the plan would have filled, that is not bound is the person's: asked in the question
   of its screen, or left and listed where nobody is asked. The state that remembered whether a form needs a
   judgment, the taking back of earlier entries, and the condition on the address go: there is nothing to take
   back when nothing was made up. A flag and a field's own words still decide three things and no others: that a
   field is a judgment field (only the person's answer for that very field, as before), how the question is worded,
   and that its step is guided. They never decide that something may be entered.
2. **Bound is said of one action and of the one live field the runner found for it now.** It is the plan's own
   fill of a requirement nobody flagged; the runner resolved its target in this look at the screen; and the entry
   goes into that element and no other. A fill whose field the runner did not find ends there as "not found" and
   enters nothing: the driver has no second, weaker matching for an entry, and the guard refuses any live field
   other than the one the action was resolved to. A field is not bound because a later fill of the plan, a fill on
   another screen, or a field with a like name is. The rest of U2 on what bound means stands (a field's own words
   win; a choice is bound by its name and not by its options).
3. **Nothing is ticked, switched or chosen because of its words.** The pattern that made a box "a first-person
   statement" lets an agent tick nothing. A box the form requires, or the plan would have ticked, is the person's
   like any other field that is not bound: on the commit screen it is in the approval as a box the person ticks
   there, unticked, with its own words; on any other screen it is in the question. The agent ticks exactly the
   boxes the person ticked. The pattern may still word the line ("a statement you make"). The same holds for a
   choice made through a menu (INV4-8): a click the plan makes for a flagged requirement is an entry for that
   requirement, and an item of a menu is a value when the menu holds one.
4. **Whatever is entered after an approval was not approved** (R4-C6). An entry that the approval given did not
   show, whatever its source and whoever makes it (the repair after a refusal included), means the gate asks again
   with the new rows before the next consequential click.
5. **No exclusion by words.** A field called "Search" or "Filter", a section whose heading reads like a task
   ("Confirm the budget"), and a group outside the innermost one are read like everything else: reading a name
   only ever adds care. One exclusion stays, and it is one of structure: the heading of the whole page is no group.
6. **A person's answers stand until the run's own last commit of that form is accepted** (R4-C1, R4-C9, R4-C12,
   records-R4-1). A control that saves and continues, adds a line or opens a confirmation ends nothing. Before
   every consequential click, and again right before the commit, every answered field is read again where it can
   be read (on its screen, behind a tab that opens without changing a value, on a review screen); when it holds
   another value than the person gave, the run stops and says which. Every screen is read again before the run
   leaves it, and every tab of it before the commit, with a decision model or without (R4-C5), so that a field an
   answer brought up is met. The approval shows what the form holds at that moment, read then and not remembered:
   the field as it is now, its value, its source. What cannot be read at that moment is listed as "entered earlier
   on <screen>, not visible here", never as the current value.
7. **A consequential click is held to the gate from the first action** (R4-C11): while a flagged requirement has
   no answer, also before the plan's first fill, and with approvals off the run ends in front of it.
8. **The approval names the requirement** for every value an agent entered (records-R4-2, INV4-12), as U7 said.
9. **What a run says is read from what happened** (INV4-3, R4-C10, records-R4-4, records-R4-11): Get It Done and
   "Do this step for me" name every field they left, also behind a closed tab and also one the form holds locked;
   they never say that nothing was left while a flagged requirement has no answer or a required field holds
   something nobody gave; an entry that was taken back is not reported as left with its value still in the form.
10. **A person's answer belongs to one run** (records-R4-3, records-R4-10). An exported program carries no answer
    to a judgment field, and nothing imported or stored counts as "decided by you". A written-down value counts
    for a field only under that field's own name, unit included.
11. **Nothing a person typed is kept, in any field** (records-R4-6, -7, -9, -12, -13, -14). Since any field can be
    the person's now, the filter covers every entry a person makes in a run, guided runs included.
12. **A text field that already holds a value when the run first sees it, and that no requirement covers, keeps
    it and is not asked about**, unless its own words ask for a judgment or it may answer a flagged requirement.
    The application put it there; the approval lists it as already in the form. This replaces the third repair's
    question with one click to keep. A choice is different: a list, a radio group, a box or a switch always shows
    something, so what it shows is nobody's choice. When the form requires it or the plan would have set it, it is
    asked about, with what it shows now marked as its current state and nothing counted as chosen.
13. **The cost, to be measured and not tuned.** Every default run now puts to the person what no requirement asks
    for. The coordinator's estimate, to be corrected by the measurement: the CRM asks four fields (Amount, Expected
    close date and its two judgment fields; Opportunity name comes from the lead and is kept); the assistant its
    three; the data console its role list and the ERP its description; and each application with a box on its
    commit screen has that box in the approval. Report the fields asked and the boxes in the approval per default
    objective, on both interface versions, before and after. Let the person of the specs answer what is asked.

What this section does not do is the subject of the stage after (`designs/source-or-ask.stage1.md`): a bound value
is still what a rule derived from its requirement. There, a value has a source or is a draft the person takes.

### X. Added on 1 January at 11:57 UTC, after the fourth repair: the two points it asked about

The fourth repair (`2c89d2e`) built section V: all 41 findings fixed, each with a check, 1,887 unit checks in 16
spec files, and the full browser run passes (one check of the employee spec failed once and passed on its retry).
It put two questions to the coordinator. Both answers change what it built, and both are small.

1. **A person's answer to a judgment field that cannot be read back stops an agent run in front of the commit.**
   V6 said what the approval shows for a value that cannot be read at that moment. It did not mean that the run
   goes on, and for a judgment that was the coordinator's omission: on a one-way wizard whose later screen changes
   an answer, the approval listed the answer as "entered earlier, not visible here" and another value went out,
   which is the fourth round's critical finding again. So: when, right before a commit, a person's answer to a
   judgment field can be read nowhere (not on its screen, not behind a tab that opens without changing a value,
   not on a review screen), an agent run stops there, whether or not somebody would approve. It says that it
   cannot see whether the form still holds the answer for that field, and the person finishes the step. The line
   "entered earlier on <screen>, not visible here" stays for every value that is not a person's answer to a
   judgment field. The fourth round's control case (a one-way wizard whose second screen changes the
   decision-maker) ends abandoned with nothing sent, as it did before section V.
2. **The screen's own heading is told by structure.** V5 left one exclusion, the heading of the whole page. The
   repair read that literally, so a wizard step called "Step 4 of 4 · Review" made every field on it a judgment
   field, and bound fields were put to the person on the updated interfaces (Note to customer, Policy name,
   Justification, Data retention). A wizard shows one step at a time, and the step's heading stands over every
   field of the screen as a page's heading does. So: a heading under which every field of the screen stands is the
   screen's own and no group, whatever it says. A heading under which only some of the screen's fields stand is a
   group and is read. A fieldset's legend and a group named by `aria-label` or `aria-labelledby` are always groups
   and always read, also when they hold every field. No word decides which is which. Say the limit in
   `docs/ENGINE.md`: on a screen whose every field stands under one heading, that heading's words are not read.
   Measure the default runs again on both interface versions and report the fields asked and the boxes, before and
   after this point.

Everything else section V decided stands as the fourth repair built it.

### Y. Added on 1 January at 15:58 UTC, to be built after the vocabulary pass: a choice made of buttons has a name

The point fix for section X (`3aa185a`) ended with all checks passing and left two cases, both about a choice that
an application builds from toggle buttons, tabs or a menu instead of a list. Such a choice has no label of its own.
Both are about how the snapshot names things, and the vocabulary pass is changing the snapshot at this moment, so
this section waits for it.

1. **A choice without a name of its own is named by the heading, legend or label nearest above it, always.** Also
   when that heading stands over every field of the screen and is therefore no group for the named fields beside
   it (X2). X2's exclusion is about groups of named fields; it does not take away the only name an unnamed choice
   has. So the toggles Requested and Approved under "Budget status", beside an input "Delivery note", are the
   choice "Budget status", and a flagged requirement it answers is put to the person there. Today that run
   completes with the application's "Requested" and an approval that says the requirement has no field. The cost,
   to be said in `docs/ENGINE.md`: a choice of buttons that stands directly under a step's heading with a judgment
   word in it ("Review") is asked about as a judgment.
2. **Toggle buttons, tabs that hold a value and menu choices inside a fieldset or a group with a label take that
   group's name**, as a real field does. The snapshot records groups for the members of a choice too. (Found by
   reading; write the case first and see it fail.)

Each point gets a check through a real document and a planned run, the way `verify/judgment-forms.spec.js` does it,
with the independent check's own pages for X2-1 as cases, and the default runs are measured again on both
interface versions.

## The question itself

- Options the application has disabled are not offered and are refused as an answer; `driver.select` refuses a
  disabled option whoever asks (question-2). Carry the disabled state in the snapshot without changing grounding.
- A field is asked about at most once in a run. A field the person left is not asked about again (question-3).
- One question holds every judgment field that is on the screen and undecided at that moment. A field that only
  appears after a click inside the step is asked about when it appears. Make the documents and the spec say exactly
  this; `z-judgment.md` said "once per step", which the mid-step click already broke.
- Every field that answers a judgment requirement is in the question, not only the first (INV-2, question-4).

## Tests: every rule held in place

The reviewers broke rules one at a time in a private copy and the specs still passed. For every rule in this document
there must be a check that fails when the rule is removed. Before you report, do what they did: break each rule in a
copy outside the repository, run the specs, and list for each rule the check that caught it. A rule no check catches
is not done.

At the least, `verify/judgment.spec.ts` gains one case for each of the 26 findings, built from the reviewer's own
script where that is the shortest way, plus: a routine action grounded onto a judgment field in each scope; a field
with an application default left by the person; two boxes in one group; an answer cleared by a dependent field; a
deferred judgment field at a commit; a reveal switch that answers a flagged requirement, with the planner's real
output; disabled options; two fields with one name; a standing alert; a success alert after the commit with a cleared
form; two commits in one run; a context saved on an earlier day; a near-miss context key; the driver refusing a
person's answer (its error text must not reach an event); Stop while the question is open; a human whole-workflow
run. Browser specs: a workflow demonstrated on the updated interface and replayed (no record without a person); the
dialog closed with Escape and by a click outside; the approvals slice and the export after a denied and after an
approved run; the number of questions with every CRM requirement flagged, on both interface versions.

## Still not covered, to be said plainly in the documents

A requirement that neither the rules nor a model flags is filled by the rules (the `still_invented` list). After this
change each such value is marked with its source at approval; it is still not a person's decision.
