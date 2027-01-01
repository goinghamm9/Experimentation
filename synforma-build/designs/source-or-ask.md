# Source or ask

Written on 1 January 2027, from what two rounds of review of the judgment rule showed. A direction and the decisions
taken so far; the brief for building it follows when the judgment rule has landed.

## What the reviews showed

The judgment rule protects fields that are a person's call. Whether a field is one is decided by words, and every
round found fields the words missed: "Signatory", "Approved by", a percentage with an approval in it. Each repair
added words or a score, and the next round found the next field. The rule is right and its test is the wrong kind.

Under it lies something simpler. Where an agent has no value from anybody, it makes one up: the first option that is
not "Unknown" for a decision timeline, a cost centre, one of three refund reasons, a person with a senior title, a
sentence for a note, a date inside a window. In the practice applications this is what lets a run finish by itself.
In a real system it is an agent writing invented business data into records, and no list of words says which
invented value matters.

## The rule

**Every value an agent enters has a source a person can see. A value without one is put to the person.**

Sources:

| Source | What it is |
|---|---|
| the person | given for this field in this run, or written by the person into the work context |
| the objective | the objective's own words name the value, and name one |
| the record | read from the record the run started from, or from the application |
| the work context | an entry that came with the program; a person can see and change it |

Not a source: a default of Synforma's, the first option, "a senior title", a date that merely fits, a text Synforma
or a model composed.

What follows:

1. **A choice nobody made is the person's.** A select, a radio group, a switch or a box without a source is asked
   about with nothing selected, or left as the application has it. This needs no list of words: it covers
   "Approved by" and "Refund reason" alike.
2. **A draft is a draft.** A text, a date or a number that Synforma or a model composed is shown to the person as a
   suggestion for that field and entered when the person takes it. An agent acting alone does not enter it.
3. **Judgment stays the stricter case.** For a field that is a person's call by its flag or its own words, only the
   person is a source. A value that came with the program does not count.
4. **One question, not many.** What a run lacks is asked together, per screen, in the dialog the judgment rule
   built, and before the approval. The approval then lists only values that have a source, each with it.
5. **An answer is kept where the person can see it.** What a person answered goes into the work context as theirs,
   so the next run has a source and asks less. The person can see and remove every such entry.
6. **Nothing about this depends on a model.** With a model, a draft is better and a reading of the objective finds
   more sources. Without one, Synforma asks more.

## Narrowed by the stage brief on 1 January (the brief decides)

Three rows of the table above were narrowed before the stage was built, each for the same reason: as written they
let a value in because something was recognised.

- **The objective** is a source only when every word of the requirement is accounted for (the field's name, one
  value, connecting words). Anything left over, and the person is asked.
- **The record** gives a suggestion and is no source: a form exists to change a record, so a field called like one
  of the record's entries is not thereby meant to hold the record's value.
- **The work context** is a source only for an entry the person wrote, and only for a field of exactly that name.
  An example Synforma seeded is a suggestion until the person makes it theirs.

And point 2 above: no model composes a draft in the first stage, and the rules compose none. A draft comes from a
date bound the objective gives, from the record, or from the work context.

## What it changes

Default runs in the five practice applications ask more: the decision timeline, the cost centre, the refund reason,
the template, the knowledge source, the reviewer. Each is a value Synforma invents today. The counts per objective
are to be measured before and after and shown, and the browser specs that count questions change by design.

It also makes part of the word lists unnecessary: for a choice field the test is whether anybody chose.

## Where it sits

After the judgment rule and the vocabulary pass, with the two-way guide: asking, and remembering an answer where the
person can see it, is the same piece of interaction in Mission Control and in the employee workspace.
