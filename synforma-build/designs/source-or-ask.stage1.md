# Source or ask, stage 1

Written on 1 January 2027, after the third review round of the judgment rule, and brought up to date the same day
after its fourth. Follows `source-or-ask.md` (the direction) and sections U, V and X of
`review/z-judgment-repair.md`. Base: the integration line with the judgment rule through section X merged.

## Where things stand

The judgment rule's fourth round built the first half of this stage already, because nothing less closed it
(section V): on **every** form an agent enters only what the plan binds to a requirement nobody flagged, into the
field the runner found for that action; a field the form requires that is not bound is put to the person; a box is
ticked by the person, in the approval when it is on the commit screen; a text field the application filled is
kept; and the approval names the requirement each value was entered for. Do not build any of that again: read
`lib/synforma/engine/runner.ts` and `verify/judgment-anyform.spec.ts` first.

What is still open is the other half, and it is what this stage builds:

- What the plan binds to a requirement is still a value a rule derived. "A decision timeline (not Unknown)" gives
  a bound, and a rule picks inside it. "A business justification of at least two sentences" gets two sentences a
  rule wrote. One shared word binds a choice ("A project name" binds the list "Project risk").
- A value has no source a person can see beyond the requirement's number: not whether the objective named it, the
  application showed it, or a rule picked it.
- Nothing is learned: a person who is asked for their cost centre today is asked again tomorrow.

In a real system the first point is an agent writing invented business data into records. This stage ends it, and
puts something better in its place than more questions: values the record already shows, drafts a person takes
with one action, and answers a person chose to keep.

## The rule

**Every value an agent enters has a source a person can see. A value without one is put to the person.**

```ts
export type ValueSource =
  | { kind: "person"; how: "answered" | "typed" | "demonstrated" | "took the draft" }
  | { kind: "objective"; requirementId: string }              // its text names the value, and names one
  | { kind: "application"; where: "the field" | "the record"; label?: string }
  | { kind: "standing"; setAt: number };                        // a value the person said to use every time
```

Nothing else is a source: not a default of Synforma's, not the first option, not a value that merely fits a bound,
not a text Synforma or a model composed, not an answer from an earlier run that the person did not make standing.

## 1. What has a source

1. **The objective names it, and names one.** A requirement that is not flagged has a source for its bound field
   when its text or its accepted values leave exactly one value the field can take: "The material group Office
   equipment selected", "Row level security enabled", "A primary key column named id". A bound with several values
   inside it ("not Unknown", "Duplicate, Fraudulent, or Requested by customer", "30 days or less" where two options
   fit) names none. One function decides this from the requirement and the live field, and it is the only place
   that does.
2. **A second thing a requirement names.** An option named in a requirement's text is entered in a choice field the
   requirement is not bound to only when exactly one field of the form offers that option and exactly one
   requirement names it ("allows authenticated users" and the list Role). Otherwise it is asked. This replaces the
   loop that copies an option into every list that offers it.
3. **The application shows it.** A text field the application filled itself keeps its value, as the judgment rule
   already has it (section V, point 12). New: a value the
   record shows. When a run opens a record before a form (the plan's first steps do), the names and values that
   page shows as a description list or a one-row table are kept for the run. A field of the form whose name is the
   same (the reader of control names, equality only) takes that value, source "the record", with the label it was
   read under. No similarity, no synonyms: a near miss is asked.
4. **The person.** An answer in the question, an entry typed into the application, a value demonstrated for this
   field, a draft the person took.
5. **A standing value.** In the question a person can tick "Use this every time" beside an answer to a field that
   is not a judgment field. The value is then kept with the program under that field's name, with its date. It is a
   source in later runs of that program. It is listed where the person can see it and remove it, and removing it
   makes the next run ask again. A judgment field never has this box, and no standing value is ever entered in one.

## 2. What is a draft

A text, a date or a number that Synforma derived or composed for a bound requirement is a **draft**: the date inside
"within 14 days", the amount at "not above the original charge", the two sentences of a justification, a table name
in snake case. A model may compose a better draft; it is still a draft.

- A draft is shown in the question beside its field, in the field's own control, marked as Synforma's suggestion
  and with what it was derived from ("within 14 days of today", "the original charge, 240.00, from the record").
- Nothing of a draft is in the application until the person takes it: per field, or all drafts of the screen with
  one action. A draft the person changed before taking it is the person's own entry.
- A choice never has a draft. A select, a radio group, a box, a switch and a toggle are shown with nothing selected
  (or as the application has them), whatever a rule or a model would have picked, and whatever was answered in an
  earlier run. An earlier answer is shown as a line of text under the control ("Last time: Q3"), not as a selection.
- A judgment field has neither a draft nor a "last time" line.

## 3. The question

One question per screen, in the dialog the judgment rule built, holding everything the screen lacks:

1. first the fields that may answer a flagged requirement, under that requirement, as today;
2. then the choices nobody made;
3. then the drafts, each in its control, with "Take all suggestions" when there are two or more;
4. then the fields Synforma has nothing for at all.

Each entry says in a few words why it is asked ("the objective allows three", "nothing says who", "a suggestion to
check"). Leaving a field stays what the judgment rule made it. The dialog works by keyboard alone, every control has
a name, and what the person typed is in no event, signal or export, as today.

## 4. Runs without a person

- **Routine scope and Get It Done**: what has a source is entered; everything else is left and listed with its
  reason. Nothing is made up to get past a required field.
- **An agent run with nobody to ask** (an agent connected from outside, a run with approvals off): the same, and the
  run does not attempt the commit while a field the form requires is left. Its ending says how many fields had no
  source and names them.
- **The simulated users** are people of the simulation. Their values are theirs, marked simulated as their runs
  already are. Nothing changes for them.

## 5. The approval and the records

- The approval lists every value an agent entered with its source in words: "from requirement 3, which names it",
  "from the record (Amount charged)", "your standing value since 1 January", "your answer", "you took the
  suggestion". There is no line "chosen by Synforma's rules" any more, because no such value exists; a check holds
  that no entry of any run has a source outside the four kinds.
- The ledger and the export carry the kind of source per field, never a value a person typed.
- The employee guide's own memory of what a person wrote becomes the same list of standing values, so that there is
  one place where a person sees what Synforma keeps for them.

## 6. The practice applications

The engine reads generic semantics only, and the practice applications import nothing from it. Within that:

- The CRM's "New opportunity" form, opened from a lead, already comes with Opportunity name filled from the lead.
  That value has a source (the application) and is kept without a question since section V. A lead carries no
  value, so Amount and Expected close date have no source and are asked. (Checked in
  `app/sandbox/crm/_components/opportunity-wizard.tsx` on 1 January.)
- The billing record shows the original charge under a label the refund form's amount field can be read against.
- Nothing else in the applications changes for this stage. Where a default run asks more than before, that is the
  result to report, not a thing to tune.

## 7. What the default runs look like afterwards

Measure and report, per default objective and on both interface versions, before and after: the fields an agent
enters with each kind of source, the drafts, the choices asked, the fields with nothing, and the number of
questions. Then the second run of the same program after the person made their answers standing where the box was
offered. The expectation, to be confirmed or corrected by the measurement: every default run asks one question per
screen that lacks something, mostly drafts and two or three choices, and the second run asks fewer.

## Tests

Unit (the fake application of the runner specs):

- For each kind of source: entered, with that source recorded. For each thing that is no source (a default, a first
  option, a value inside a bound, a composed text, an earlier answer that is not standing, a model's value): not
  entered by any caller, in any scope, with and without a person; the field is in the question or in the list of
  what was left.
- "Names one": the function over generated requirements and fields (one accepted value, several, a bound with one
  fitting option, with two, a rejected value, a date, a number), and that a flagged requirement never has a source
  there.
- The record: a description list and a one-row table are read; a field of the same name takes the value; a name
  that differs by one word does not; two record entries of one name give no value.
- A draft: nothing in the application before it is taken; taken per field and all at once; changed and then taken
  is the person's; a choice never has one.
- A standing value: set only by the box, entered in the next run with its source, listed, removed, never offered
  for and never entered in a judgment field, kept per program and per field name.
- The forms of the judgment rule's three review rounds, with every field renamed to words no list knows: the result
  is the same as with their real names.
- Break each rule in a copy outside the repository and add a check for every rule nothing caught.

Browser:

- Each default objective on both interface versions runs to its approval with a person who answers what is asked,
  and the approval shows a source for every value.
- The CRM from a lead: Opportunity name comes from the application and is not asked; Amount and Expected close
  date are.
- A second run after standing values were set asks fewer fields; removing one makes the next run ask again.
- Get It Done on each application leaves what has no source and says so; nothing is submitted with a made-up value
  (compare what the application stored with what the run's records say was entered and from where).
- No event, signal or export holds a value a person typed or took.

## Must not change

- The judgment rule: section U, the write guard, the question's behaviour for judgment fields, the statement box.
- What the simulated users do, and how their runs are reported.
- The planner's placement of requirements. This stage changes what is entered, not where.

## Documents

docs/ENGINE.md (sources, drafts, standing values, what the approval lists), docs/ARCHITECTURE.md (the question; the
list of standing values), docs/OPERATIONS.md (the specs; the measured counts), README (one paragraph: Synforma does
not make up your data), CLAUDE.md (a house rule: every value an agent enters has a source a person can see).
