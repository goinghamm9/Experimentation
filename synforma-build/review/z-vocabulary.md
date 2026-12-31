# The name reader sets things aside without reading them

Found on 31 Dec while three reviewers attacked the agent gate (`agent-connections-rounds.md`). The gate was repaired
with rules of its own. The same faults are in the engine's own reader, `lib/synforma/interaction/vocabulary.ts`, which
the snapshot, discovery, the trust engine and the runner all use. They are **not repaired there**. They are on `main`
and on the open fixes branch alike.

Not started. It must be built on a base that has the judgment rule, because both change what a run asks a person.

## What I ran

`classifyName`, `classifyControl` and `classifyAction` at `f91b525` (the engine part is the same as `d06e8a8`), next
to the gate's answer for the same button.

| Name on a button | Engine class | Gate |
|---|---|---|
| Cancel | A, read | proceed |
| Cancel PO-1042 | **A, read** | person only |
| Close INC-2207 | **A, read** | person only |
| Cancelar orden / Cerrar orden / Cancelar la orden | **A, read** | person only |
| Continue - $49.99 / Proceed ($49.99) | **A, read** | ask |
| Skip 20% | **A, read** | ask |
| Next 🗑 / OK 💳 | **A, read** | ask |
| More options for this order: submit and pay | **A, read** | person only |
| Continuar orden | **A, read** ("Continue order" is C) | ask |
| Continue #4521 / Cancel 3 items / Close 12 | C | ask |

In a dialog:

| Button | Dialog title | Engine class | Gate |
|---|---|---|---|
| OK | Are you sure? | **A, read** | ask |
| Continue | Are you sure? | **A, read** | ask |
| Next | New requisition | **A, read** | ask |
| Done | Edit details | **A, read** | ask |
| No | Keep your plan? | **A, read**, and counted as the way out | ask |
| Continue | Delete all records? | D | person only |

As a link with any real address, every name that is not a destructive instruction is A: "Löschen", "Frobnicate", and
"Cancel PO-1042" pointing at `/x/1/cancel`.

## Why it matters beyond the gate

- **Discovery clicks what it takes for safe.** It closes a dialog with the first button that `isDismissal` accepts, so
  a button "Cancel PO-1042" in a dialog is clicked. It steps forward with any button that starts with next, continue or
  proceed and reads as safe, so "Continue - $49.99" is clicked. It tries every menu item that is not flagged a commit,
  so a menu item "Cancel PO-1042" is tried without even being shown to the decision model. It follows every in-app link
  that is not flagged.
- **A run performs class A without asking.**

None of the five practice applications has such a name, which is why no browser spec fails.

## Causes

- **S1. Set aside unread.** `tokensOf` removes a record's identifier and drops every character that is not a letter or
  a digit. `safeWord` then accepts numbers of one or two digits. So the thing that "cancel" ends, an amount, a
  percentage and a pictograph are never judged.
- **S2. A tail declared to be a name.** After "More options for", everything is taken for a record's name.
- **S3. One spelling, two meanings, read as the harmless one.** "orden" is listed as a piece of interface (sort
  order), so "Cancelar orden" is a dismissal about the interface.
- **S4. Agreement taken for navigation.** In a dialog the engine knows a proposal only when the title holds a
  destructive or commit word. With any other title, a go-ahead ("OK", "Continue", "Done", "I understand") is safe.
  "No" is always the way out, also where it is the consequential answer.
- **S5. A link is trusted for being a link.** Only a destructive instruction in its name counts; its address is not
  read. The gate reads addresses; the engine does not.

## The rule to build

One reader for names and one for addresses, in the engine, used by the engine and the gate alike. The gate keeps only
what follows from being told about a control instead of seeing it: a role it cannot check, facts the caller left out,
and the caller's flags.

1. **Nothing in a name is set aside unread.** A name is safe only when every part of it is accounted for: one safe
   word or phrase, then pieces of interface, small words, plain small numbers and decoration (arrows, chevrons,
   crosses). An identifier is accounted for only after a word for reading or returning ("View PO-1042",
   "Back to PO-1042"). An amount, a percentage, a numbered reference or a pictograph is never accounted for.
2. **Cancel, close, end or stop in front of an identifier ends that record**, as in front of a business object.
3. **A word with a business meaning is not a piece of interface.** "orden" and "ordenes" are business objects.
4. **The tail of "More options for …" is a name only when it reads as one.** The gate's `wordsAfterMenu` has the
   reading; it belongs in the engine.
5. **In a dialog only a way out is safe by its name.** Any other control does what the dialog proposes. When the
   title is neither about the interface itself nor a proposal the reader knows, the control is unknown: a run asks a
   person and shows the dialog's title and text, and discovery leaves it alone. "No" and "Cancel" are not the way out
   where the title asks whether to keep or to cancel something.
6. **A link's address is read.** An instruction word in it makes the link a commit, or destructive when the word is.
   Opening any other address counts as a read, as the protocol defines it; other languages and encoded values are a
   stated limit, not a claim.

## What this changes in Synforma's own runs (to decide and to show)

- The CRM practice application interrupts with a dialog "Data quality reminder" and one button, "I understand".
  Today a run clicks it. Under rule 5 the run stops and shows the reminder to the person, who acknowledges it. That
  agrees with the judgment rule (an agent makes no first-person statement for a person), and it changes the main
  demonstration and its browser specs.
- Every other effect has to be measured: run discovery on the five applications before and after, and list each
  control that is no longer tried and each step that now asks.

## Checks the work must add

- A property check: a safe word followed by anything from each class of residue is never safe.
- A differential check over a grid of descriptions: the engine and the gate differ only for a reason from a short,
  written list (a role the gate cannot see, a missing fact, a flag).
- Discovery's coverage of each practice application, before and after, as numbers in the report.
- The full browser run.
