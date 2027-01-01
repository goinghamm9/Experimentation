# Source or ask, stage 1

Written on 1 January 2027, after the third review round of the judgment rule; brought up to date the same day
after its fourth; and amended at 17:16 UTC, before any agent was started on it (the last section says what changed
and why). Follows `source-or-ask.md` (the direction) and sections U, V and X of `review/z-judgment-repair.md`.
Where this brief and the direction differ, this brief decides.

Base: the integration line (`claude/enhanced`) with the judgment rule through section X, the planning ensemble's
wiring (with its one function through which every run goes) and the vocabulary pass (the reader of control names)
merged. If one of those is missing from the branch you are given, say so and stop.

## Where things stand

The judgment rule's fourth round built the first half of this stage already, because nothing less closed it
(section V): on **every** form an agent enters only what the plan binds to a requirement nobody flagged, into the
field the runner found for that action; a field the form requires that is not bound is put to the person; a box is
ticked by the person, in the approval when it is on the commit screen; a text field the application filled is
kept; and the approval names the requirement each value was entered for. Do not build any of that again: read
`lib/synforma/engine/runner.ts` and `verify/judgment-anyform.spec.ts` first.

What is still open is the other half, in the code's own terms. `resolveValueFrom` in
`lib/synforma/planner/heuristic.ts` gives every value of a plan a source out of the type `ValueSource` of
`lib/synforma/types.ts`: `person`, `context` (a person wrote it in the work context), `suggested` (Synforma put it
into the work context and nobody changed it), `rule`, `application`, and two kinds of row in the approval,
`changed` and `statement`. For a requirement nobody flagged an agent still enters values whose source is `rule` or
`suggested`:

- the first option that is not rejected, or the longest duration under a cap ("A decision timeline (not Unknown)",
  "A cost center assigned", "Data retention of 30 days or less");
- a fixed text or number ("Confirmed", "Synforma", 100), or a date some days from today;
- an option whose words occur somewhere in the requirement, whatever else the requirement says;
- a value Synforma itself wrote into the work context as an example.

In a real system this is an agent writing invented business data into records. This stage ends it, and puts
something better in its place than more questions: suggestions a person takes with one action, and answers a person
chose to keep. Nothing is learned today either: a person who is asked for a cost centre is asked again tomorrow.

## The rule

**Every value an agent enters has a source a person can see. A value without one is put to the person. After this
stage no entry of any run has the source `rule` or `suggested`: what those made is a draft the person takes
(section 2), or a question.**

The sources, as the existing type with one value added. Change that type; do not add a second one.

| Source | What it is | Who may write it into the application |
|---|---|---|
| `person` | answered in the question, typed into the application where Synforma saw it happen in this run, demonstrated for this field, or a draft the person took | the agent, for the person |
| `objective` (new) | the requirement's own text names the value, and names one (1.1) | the agent |
| `context` | a standing value: the person wrote it down for Synforma to use every time (1.4) | the agent |
| `application` | the field already held it when the run first saw it, and no requirement covers it (section V, point 12) | nobody: it is kept, never written |
| `changed`, `statement` | rows of the approval, as today | nobody |

Nothing else is a source: not a default of Synforma's, not the first option, not a value that merely fits a bound,
not a text Synforma or a model composed, not an example Synforma seeded, not an answer from an earlier run that the
person did not keep, not a value another agent hands in.

## 1. What has a source

### 1.1 The objective names it: every word is accounted for

A requirement nobody flagged names a value for the one live field its fill was resolved to (section V, point 2)
when its whole text can be read as three kinds of words, with **nothing left over**:

- **(a) the field.** Every word of the field's own name is in the text. Other words of the text may be words of a
  group or heading the field stands under, as the snapshot records them.
- **(b) the value, exactly one.**
  - For a choice (a list, a radio group, a set of toggle buttons: what the judgment rule's own reading calls a
    choice): the whole text of exactly one option that the live field offers now and that is not disabled. Two
    options in the text name none. Options are matched longest first.
  - For a box or a switch: one word from a short list of words that say "on" (on, enabled, checked, ticked,
    selected, active). There is no list for "off" in this stage: a requirement that wants something off is asked.
  - For a text field: a literal in quotation marks. For a number field: one number. For a date field: one date
    written as year-month-day. Nothing is typed that does not stand in the text letter for letter.
- **(c) connecting words** from one short list, written in the code where a person can read it (a, an, the, is,
  be, as, to, of, with, set, selected, chosen, named, called, marked, and the like).

Any word left over means the requirement names nothing: "not", "other than", "unless", "or", "at least", "within",
"for each", a second option, a number that is not the value. Then the field has a draft where section 2 gives one,
and otherwise it is asked.

Never a source of this kind: what is left when the rejected options are taken away ("not Unknown" with one option
left), a bound with one option that fits ("30 days or less" with one such option), the rules' own list of what a
requirement accepts, a similar word, a synonym, a model's reading. The rules' reading of what a requirement rejects
may only take a value away: a named value that the rules read as rejected is not entered.

Two more conditions, both of which only add care: when two fields of the screen carry the same name, the
requirement names a value for neither; and a flagged requirement, or a field whose own words ask for a judgment,
never has a source of this kind.

"The requirement's own text" is text a person wrote or accepted. Where the objective has no list of its own, a
reader's list is a proposed reading until the person accepts it (the ensemble's wiring, its points 21 to 25), and
nothing is planned from it before. After that its words are the person's and are read like any others.

One function decides all of this from the requirement's text and the live field, and it is the only place that
makes a source of the kind `objective`. Of the five default objectives it names a value twice, by the coordinator's
reading, to be confirmed by running it: "The material group Office equipment selected" and "Row level security
enabled". That is the intended result, not a thing to tune.

What holds the rule is one property, checked over generated requirements: **a requirement that names a value stops
naming one when any word outside (a), (b) and (c) is added at any place, when a second option is added, and when a
word of the field's name is taken out.** A second check holds the list (c) against words that negate, limit,
compare, count, choose between or make a condition: it contains none.

### 1.2 The application already holds it

As the judgment rule has it (section V, point 12): a text field that already holds a value when the run first sees
it, and that no requirement covers, keeps it. Nothing is written. A choice is asked, with what it shows marked as
its current state. This stage changes nothing here, except that the approval says "already in the field" for such
a value, and says who put it there only when Synforma saw the person do it in this run.

### 1.3 The person

An answer in the question; an entry the person typed into the application in this run where Synforma saw it happen;
a value demonstrated for this field; a draft the person took, changed or unchanged. What the judgment rule decided
about a person's answers (they stand until the run's last commit is accepted; they belong to one run; a judgment
field takes only the person's answer for that very field) stays exactly as it is.

### 1.4 A standing value

The work context is where a person's values for a program already live: `program.context`, with `personKeys`
naming the entries a person wrote. An agent already enters such an entry under the field's own name with the source
`context` (section V, point 10: only under that field's own name, unit included). That is a standing value, and
this stage makes it something a person can reach from the question:

- In the question a person can tick **"Use this every time"** beside an answer to a field that is not a judgment
  field. The answer then becomes an entry of the program's work context that the person wrote, with the date.
- It is a source in later runs of that program, for a field of exactly that name: what `namesField` in
  `lib/synforma/engine/judgment.ts` means, and what `personEntryFor` already asks of an answer to a judgment
  field. The scored matching of `contextKeyFor` (a share of like words) may give a draft its origin and never
  gives an entry its source: an entry a person wrote that names no field exactly is a draft for the field it
  resembles, like a seeded one. When two fields of the screen carry the name, it goes to neither and both are
  asked. For a choice it is entered only when the field offers
  that very option now. When the rules can see that it falls outside what a requirement for that field accepts (a
  date that is no longer "within 14 days"), it is not entered and the person is asked, with the standing value
  shown as a line of text.
- It is listed in the work context, where the person can see it, change it and remove it. Removing it makes the
  next run ask again.
- An entry Synforma seeded (`suggested`) is shown there as a suggestion. The person can make one theirs, or all
  of them with one action ("Keep these as mine"); until then it is a draft's origin and nothing more.
- A judgment field never has the box, and the list never holds a value for one. What the judgment rule decided
  about a written-down value for a judgment field stays as it is.
- Where it is kept, and the only place: the browser's store, with the program. This is the one exception to
  "nothing a person typed is kept" (section V, point 11), and it exists because the person ticked a box for that
  one field. A standing value is in no event, signal, ledger row or export, in no exported program, and in no
  request to the server or to a model. "Clear data" removes it with everything else.

### 1.5 One way in

The function that writes a value into the application takes the value's source as an argument and refuses a write
whose source is not `person`, `objective` or `context`. A source of the kind `objective` can be made only by the
function of 1.1; one of the kind `context` only from the program's entries that `personKeys` names; one of the kind
`person` only from the question's answers, a draft the person took, a demonstration for that field, or the
simulation's own people (marked simulated, as today). A check reads the code for any other place that makes one,
and a check holds that no entry of any run, in any scope, has a source outside these. This is the write guard the
judgment rule built, asking for one thing more; it is not a second guard.

## 2. What is a draft

A draft is a suggestion for a text, number or date field that nothing has a source for. It says where it comes
from, and there are exactly three places:

1. **A bound the objective gives for a date**: a date counted from today inside "within 14 days" or "at least 10
   days out", with the count in words ("7 days from today, inside 'within 14 days'").
2. **The record.** When a run opens a record before a form (the plan's first steps do), the names and values that
   page shows as a description list or as a table of one row are kept for the run. A field of the form whose name
   equals one of those names (equality after the reader's normal form; no similarity, no synonyms) has that value
   as its draft, with the label it was read under. Two entries of one name give none. What was read is kept for the
   run only and treated like typed text: it is in no event, signal, export or request.
3. **The work context, where no entry names the field exactly**: an example Synforma seeded and the person has
   not made theirs (`suggested` today), or an entry a person wrote under another name that the rules' matching
   finds for this field. The draft says which entry it is.

Nothing else is a draft. The texts and numbers the rules make up today ("Confirmed", "Synforma", "Entered by
Synforma on behalf of the person.", 100, a date for a field no bound is given for) go, and their fields are asked
with nothing in them. No model composes a draft in this stage (see "Not in this stage").

- A draft is shown in the question beside its field, in the field's own control, marked as a suggestion, with
  where it comes from.
- Nothing of a draft is in the application until the person takes it: per field, or all drafts of the screen with
  one action. A draft the person took is the person's entry, changed or not.
- **A choice never has a draft.** A list, a radio group, a box, a switch and a set of toggle buttons are shown with
  nothing selected (or as the application has them, marked as the current state), whatever a rule, a model, the
  record, the work context or an earlier run would have picked. What one of those would suggest is a line of text
  under the control ("The record shows: Q3", "Suggested in the work context: CC-1200 Facilities"), never a
  selection, and choosing stays one action by the person.
- A judgment field has neither a draft nor such a line.
- No run without a person enters a draft.

## 3. The question

One question per screen, in the dialog the judgment rule built, holding everything the screen lacks:

1. first the fields that may answer a flagged requirement, under that requirement, as today;
2. then the choices nobody made;
3. then the drafts, each in its control, with "Take all suggestions" when there are two or more;
4. then the fields Synforma has nothing for at all.

Each entry says in a few words why it is asked ("the objective allows three", "nothing says who", "a suggestion to
check"), and the words are true of that entry. Leaving a field stays what the judgment rule made it. The dialog
works by keyboard alone, every control has a name, Enter in a field does not take all suggestions, and what the
person typed or took is in no event, signal or export, as today.

## 4. Runs without a person

- **Routine scope and Get It Done**: what has a source is entered; everything else is left and listed with its
  reason. Nothing is made up to get past a required field, and no draft is entered.
- **A run with nobody to ask** (approvals off; later, a run an agent connected from outside starts): the same, and
  the run does not attempt the commit while a field the form requires is left. Its ending says how many fields had
  no source and names them. A value another agent hands in is nobody's until a person takes it.
- **The simulated users** are people of the simulation. Their values are theirs, marked simulated as their runs
  already are. Nothing changes for them.

## 5. The approval and the records

- The approval lists every value an agent entered with its source in words: "requirement 5 names it", "your
  standing value since 1 January", "your answer", "you took the suggestion (from the record, Amount)". There is no
  line "chosen by Synforma's rules" and none "suggested by Synforma" any more, because no such entry exists.
- The ledger and the export carry the kind of source per field, never a value a person typed or took.
- The employee guide's own memory of what a person wrote becomes the same list of standing values, so that there is
  one place where a person sees what Synforma keeps for them.

## 6. The practice applications

The engine reads generic semantics only, and the practice applications import nothing from it. Within that:

- The CRM's "New opportunity" form, opened from a lead, already comes with Opportunity name filled from the lead.
  That value is kept without a question since section V. A lead carries no value, so Amount and Expected close date
  have no source. (Checked in `app/sandbox/crm/_components/opportunity-wizard.tsx` on 1 January.)
- The billing record shows the charge under the very name the refund form gives its amount field, so that the
  amount's draft can say it comes from the record.
- The examples each practice application seeds in its work context (`context` in `lib/synforma/targets.ts`) stay.
  They are now suggestions: drafts for texts, numbers and dates, a line of text under a choice.
- Nothing else in the applications changes for this stage. Where a default run asks more than before, that is the
  result to report, not a thing to tune.

## 7. What the default runs look like afterwards

Measure and report, per default objective and on both interface versions, before and after: the fields an agent
enters with each kind of source, the drafts by where they come from, the choices asked, the fields with nothing,
and the number of questions. Then the second run of the same program after the person kept their answers where the
box was offered. The expectation, to be confirmed or corrected by the measurement: on a first run an agent enters
two values by itself in all five applications together; every screen that lacks something asks once, mostly drafts
from the seeded examples and two or three choices; and the second run asks only for the choices, the judgment
fields and the boxes.

## Not in this stage

- **A model that composes a draft** (a note to a customer, a justification). A good draft needs what the person
  answered and what the record shows, and neither may go to a model today. That is a stage of its own, with the
  person's consent in it. Until then a text nobody has a source for is asked with nothing in it.
- **A second thing a requirement names.** An option that occurs in a requirement which is bound to another field
  ("allows authenticated users" and the list Role) is asked, as it is since section V. The loop in the planner that
  copies such an option into every list that offers it goes once nothing enters its output.
- **A value from the record entered without the person.** A form exists to change a record, so a field called like
  one of the record's is not thereby meant to hold the record's value. The record gives drafts only.
- **Words for "off".**

## Tests

Unit (the fake application of the runner specs):

- For each source an agent may write: entered, with that source recorded. For each thing that is no source (a
  default, a first option, a value inside a bound, a composed text, a seeded example, an earlier answer that was
  not kept, a value from the record, a model's value): not entered by any caller, in any scope, with and without a
  person; the field is in the question or in the list of what was left.
- 1.1: the property over generated requirements and fields, for choices, boxes, switches, texts, numbers and
  dates; the list (c) against the words it must not hold; two fields of one name; an option inside another
  option; a flagged requirement; a field whose own words ask for a judgment; a model's mapping that moves a
  requirement onto a field its words do not name (nothing is entered there); each of the five default objectives
  with the exact requirements that name a value.
- 1.4: set only by the box or in the work context; entered in the next run with its source; not entered when two
  fields carry the name, when the option is gone, when the rules see it outside what the requirement accepts;
  listed, changed, removed; never offered for and never entered in a judgment field; in no event, signal, ledger
  row, export, exported program or request.
- 1.5: the write function refuses every source but the three, and the code has no second place that makes one.
- Drafts: each of the three places, with its words; nothing in the application before it is taken; taken per
  field and all at once; changed and then taken is the person's; a choice never has one and shows nothing
  selected; the record's description list and one-row table, a name one word off, two entries of one name.
- The forms of the judgment rule's four review rounds, with every field renamed to words no list knows: the result
  is the same as with their real names.
- Break each rule in a copy outside the repository and add a check for every rule nothing caught.

Browser:

- Each default objective on both interface versions runs to its approval with a person who answers what is asked,
  and the approval shows a source for every value.
- The CRM from a lead: Opportunity name is kept and not asked; Amount and Expected close date are.
- A second run after answers were kept asks fewer fields; removing one makes the next run ask again.
- Get It Done on each application leaves what has no source and says so; nothing is submitted with a made-up value
  (compare what the application stored with what the run's records say was entered and from where).
- No event, signal or export holds a value a person typed, took or kept.

## Must not change

- The judgment rule: sections U, V and X, the write guard for judgment fields, the question's behaviour for them,
  the boxes of the commit screen in the approval, the stop for an answer that cannot be read back.
- What the simulated users do, and how their runs are reported.
- The planner's placement of requirements. This stage changes what is entered, not where.
- The one function through which every run goes, as the ensemble's wiring left it.

## Documents

docs/ENGINE.md (sources, the reading of 1.1 with its two lists, drafts and their three places, standing values,
what the approval lists), docs/ARCHITECTURE.md (the question; the work context as the list of what Synforma keeps
for a person), docs/OPERATIONS.md (the specs; the measured counts), README (one paragraph: Synforma does not make
up your data), CLAUDE.md (a house rule: every value an agent enters has a source a person can see).

## What was amended on 1 January at 17:16 UTC, and why

The brief was read once more against what four review rounds of the judgment rule taught: a rule that lets a value
in because something was *recognised* is gone around in the next round; a rule that says what may happen and
refuses the rest holds. Five places of the earlier text still let a value in on a recognition.

1. **"Names one" was decided by what the requirement "leaves".** That reads "not Unknown" with one option left, or
   "Approved unless above 500", as naming a value. Now every word has to be accounted for (1.1), and the check is a
   property, not a list of cases.
2. **"A second thing a requirement names" entered an option because its word occurred in some requirement.** "A
   policy that never allows anonymous users" would have set the role to anonymous. Taken out.
3. **The record was a source.** A field named like an entry of the record took the record's value without the
   person. The record now gives drafts only.
4. **A standing value was kept "under that field's name" without saying what happens with two such fields, a
   missing option or a requirement it no longer fits, and without saying where it is kept.** Section 1.4 says all
   four, and ties it to the work context the code already has instead of a second list. Reading the code for this
   showed that an entry a person wrote is matched to a field by a share of like words today (`contextKeyFor`, 0.6):
   a score that lets a value in. It now needs the field's exact name.
5. **A draft could be anything "Synforma derived or composed", and a model could compose one.** A composed
   justification that a person takes with one click is still invented. Drafts now come from three places, and a
   model's draft is a later stage.

Also new: the brief names the code it changes (`ValueSource`, `resolveValueFrom`, `program.context` with
`personKeys`), so that the existing type is changed and no second one appears; and the write function takes the
source (1.5).
