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
