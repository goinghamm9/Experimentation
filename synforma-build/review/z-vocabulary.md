# The name reader sets things aside without reading them

Found on 31 Dec while three reviewers attacked the agent gate (`agent-connections-rounds.md`). The gate was repaired
with rules of its own. The same faults are in the engine's own reader, `lib/synforma/interaction/vocabulary.ts`, which
the snapshot, discovery, the trust engine and the runner all use. They are **not repaired there**. They are on `main`
and on the open fixes branch alike.

Not started. It must be built on a base that has the judgment rule, because both change what a run asks a person.

**What was amended.** Started on 1 January at 15:57 UTC on `claude/name-reader`. After the first builder's report
the coordinator decided four points, in the section "Decided on 1 January at 17:22 UTC" further down: agreement in
a dialog asks whatever the title says (this takes back part of point 5 of "The rule to build"); a number with a
sign is not a plain number; a form that a dialog covers is still read before a consequential click; and what
discovery does with menu items is stated as a limit. That section decides where it differs from the rest. **After the first attack** (29 findings, five rated
critical) the section "Decided on 1 January at 20:04 UTC, after the first attack" was added, with twelve points. It
decides where it differs from everything before it, the section of 17:22 included.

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

1. **Nothing in a name is set aside unread.** The reader keeps what it takes out of a name (identifiers, figures,
   pictographs, the tail after "More options for") and every verdict says what it did with each. A name is safe only
   when every part of it is accounted for:
   - one safe word or phrase, then pieces of interface, small words and plain numbers of one or two digits;
   - decoration: arrows, chevrons, crosses, signs of comparison, punctuation;
   - an identifier only after a word for reading, opening, showing or moving between records ("View PO-1042",
     "Open PAY-3020", "Back to PO-1042", "Next PO-1043"). After a go-ahead ("Continue PO-1042") or a way out other
     than cancel and close it is not accounted for: unknown;
   - never an amount, a percentage, a decimal number, a numbered reference ("#4521") or a pictograph: unknown.
2. **Cancel, close, end or stop in front of an identifier ends that record**, as in front of a business object:
   destructive, in a control's name and in a dialog's title. A piece of interface in the name still wins
   ("Close menu for PO-1042").
3. **A word with a business meaning is not a piece of interface.** "orden" and "ordenes" are business objects. Go
   through both interface lists once with that question and say what else moved.
4. **The tail of "More options for …" is a name only when it reads as one.** After "this order" and the like, and
   after punctuation, the words are wording and are read as such. A part that begins with an instruction after "and"
   or "then" may be a record's name, so the control is unknown, not safe. The gate's `wordsAfterMenu` has this
   reading; it moves into the engine.
5. **In a dialog only a way out is safe by its name, and agreement is never navigation.**
   - A way out (cancel, close, back, no, not now) stays safe, except where it may be the consequential answer:
     "Cancel" where the title speaks of cancelling, closing, stopping or ending, in any form and in the other common
     languages; "No", "Not now" or "Later" where the title asks whether to keep something. Those are unknown.
   - Words that only show, read or step ("Show details", "Help", "Next", "Back", "Skip") keep their own reading,
     unless the title is destructive or a commit, where everything but a way out does what the title says (as today).
   - Words that agree ("OK", "Continue", "Proceed", "Done", "Got it", "I understand", and their Spanish forms) do
     what the dialog proposes. They are safe only when the title is about looking at things and nothing else
     (filters, columns, sorting, steps, help, details). A title about something that is stored (settings, options,
     preferences, edits, changes) is not such a title. In every other dialog an agreement is unknown, with the reason
     "nothing in the dialog's name says what going ahead does".
6. **A link's address is read, by the one address reader.** The gate's address reading moves to the engine
   (`lib/synforma/interaction/`), and `classifyControl` uses it for a link with a real destination: an instruction
   word in the address makes the link a commit, or destructive when the word is; "log out" and its forms are a
   commit. Opening any other address counts as a read, as the protocol defines GET. English and Spanish only; another
   language, an encoded value and a word inside a host or user name are a stated limit in ENGINE.md, not a claim.
   A tab stays trusted by the engine, which sees a real one; the gate, which is only told, keeps asking.

Unknown is the answer wherever the reader is not sure. In the engine that means: a run asks a person unless discovery
saw what the control does, and discovery itself tries it only where it tries unknown controls today (menu items,
disclosures), never as a forward step and never as a way out.

### The gate after this

- `gate.ts` loses every rule that reads a name or an address by itself. What remains, as a short written list that
  the differential check enforces: the caller's flags; a role the gate cannot see (it reads a tab, link or menu item
  also as a button); kinds that contradict roles; facts left out (no name, no address, no current address); secrets
  and files; keys.
- The principle published by `synforma_read_rules` is checked against behaviour by a spec, not written by hand.
- `GATE_RULES_VERSION` goes up.

## What this changes in Synforma's own runs (to decide and to show)

- The CRM practice application interrupts with a dialog "Data quality reminder" and one button, "I understand".
  Today a run clicks it. Under rule 5 the run stops and shows the reminder to the person, who acknowledges it. That
  agrees with the judgment rule (an agent makes no first-person statement for a person), and it changes the main
  demonstration and its browser specs. The request to the person must carry the dialog's title and its text, so
  that they see what they acknowledge; a request that only names the button would be worse than today.
- The rules' planner proposes what to click with word lists of its own (`NEXT_RE` and `DISMISS_RE` in
  `planner/heuristic.ts`, `NEXT_RE` in the explorer, `BACK_RE` in the ledger). They only propose; the reader decides
  whether a proposal is performed without asking. They stay, and the document says so.
- Every other effect has to be measured: run discovery on the five applications before and after, and list each
  control that is no longer tried and each step that now asks.

## Checks the work must add

- A property check: a safe word followed by anything from each class of residue is never safe.
- A differential check over a grid of descriptions: the engine and the gate differ only for a reason from a short,
  written list (a role the gate cannot see, a missing fact, a flag).
- Discovery's coverage of each practice application, before and after, as numbers in the report.
- The full browser run.

## Decided on 1 January at 17:22 UTC, after the first builder's report; for the repair

The first builder built the six points (`e15ddad` on `claude/name-reader`) and said plainly what its own reading
leaves open. Four of those are decided here, by the measure every decision of this work has come down to: reading a
name may add care and never takes it away. Where this section and the rule above differ, this section decides.

1. **Agreement in a dialog asks, whatever the title says.** Point 5 let an agreement through when the title "is
   about looking at things and nothing else". A dialog titled "Details" whose text says "By continuing you accept
   the new terms" has such a title, and so has a wizard's last step shown as "Step 3" with a button "Done". The
   exemption goes. In a dialog a word that agrees is unknown for every title, with the reason "nothing in the
   dialog's name says what going ahead does": a run asks and shows what the dialog says, and discovery does not
   try it. What that costs is measured and reported, not tuned: per practice application the controls discovery no
   longer tries, and the steps of the default runs that now ask. (What gives the convenience back later is
   evidence and not words: behind the shield of the fleet stage discovery can try an agreement and see that it
   wrote nothing.)
2. **A number with a sign is not a plain number.** "Proceed +20", "Skip -5": unknown.
3. **A form that a dialog covers is still read.** The builder let a run click an agreement in a dialog that hides
   the form without reading the person's answers back first, as long as the plan's commit is still to come. That
   takes care away at exactly the click section X of the judgment rule guards, and it rests on the plan being right
   about where the commit is. Instead: before a consequential click in a dialog the answers are read from the form
   behind the dialog, where the document still holds it (covered is not gone, and reading is not acting). Where
   the document no longer holds the form, section X decides as it is written: the run stops and the person
   finishes. The CRM's reminder covers its form and does not remove it, so its run still completes; show that.
4. **Discovery tries a menu item unless its name holds a word for a commit or for something destructive. That is a
   list of what is dangerous, and it stays in this pass, said out loud.** "Rotate key", "Mark as nurturing" and
   "Duplicate project" are tried today. In the practice applications each of them opens a dialog and changes
   nothing, which is how those applications were built and not something the reader knows. Taking such items away
   from discovery would take away the forms it finds through them ("Convert to opportunity"). The fleet stage puts
   discovery behind a shield under which an application can write nothing, and that is the repair. Until then
   docs/ENGINE.md says under "Not covered", in these words: discovery's care with menu items is a list of known
   harms, and an application whose menu acts at once under a name the list does not know would be changed by
   discovery.

Confirmed as built: a link whose address holds "/reset-password" or "/send" is left to a person; an approval counts
for the words of the dialog that were shown; "Back" and "Previous" are ways out; a dialog without a name is called
"Dialog"; the dialog's text in a request leaves out fields and lists, is cut at 600 characters and is stored
nowhere.

## Decided on 1 January at 20:04 UTC, after the first attack; for the repair

Three reviewers found 29 things in the three builders' work (the repair writes them to
`docs/review/name-reader-round-1.md`), five rated critical, and nineteen sentences of this document that can be read
two ways. Most of it is one thing once more. The reader recognises something (a title that "speaks of cancelling",
a verb that "is a noun here", a tail that "reads as a name", a dialog that "is marked as one") and lets a click
through on it; a form of words the lists lack then passes: "Cancel" in "Terminate membership?", "Archive report"
as a menu item, "I understand" on a page without a dialog role. The decisions below take the recognitions out
instead of teaching them more words. Where they differ from "The rule to build" and from the section of 17:22,
they decide. A suggested fix that adds words to a list which lets a click through is not taken.

1. **In a dialog nothing is safe by its name.** A button in a dialog can be the answer to what the dialog
   proposes, and only the title and the text say what that is. So in a dialog, as the snapshot sees one, a way out
   (Cancel, Close, No, Not now, Later, Dismiss, Back), a word that steps (Next, Continue, Proceed, Skip), a word
   that shows, and a word that agrees are all unknown, whatever the title says: a run asks and shows the dialog's
   title and text. No list reads a title to excuse a button: `ambiguousAnswer`, the titles about looking, and the
   words compared with the title go. A destructive or commit title still gives its class to every control of the
   dialog, as today. What a run may still do in a dialog without asking: an entry into a field of a form in it
   (point 5), a tab, and a control that itself says whether it is expanded and whose name the reader has nothing
   against (point 4).
2. **Discovery leaves a dialog without answering it.** It presses Escape; when the dialog is still there, it loads
   the page again. It clicks no button of a dialog. What it loses is what lies behind a "Next" inside a dialog, and
   docs/ENGINE.md says so under "Not covered" until discovery runs behind the shield.
3. **A word that agrees by its own meaning is unknown wherever it stands**: OK, Yes, Done, Accept, Agree, Got it,
   I understand and their Spanish forms, alone or with other words ("OK to all"). It needs no dialog to be an
   answer, and a page does not always mark one. Next, Continue and Proceed stay steps outside a dialog. An
   agreement and a first-person statement are never made by an agent for a person, whatever the setting for
   commits says: with approval for commits off, a run ends in front of one and the person finishes, as with a box
   on the commit screen.
4. **A listed word counts wherever it stands, and nothing in a name clears it.** A word for a commit or for
   something destructive makes the name at least that, whether it stands first, last or in the middle and whatever
   stands beside it ("Archive report", "Update status", "Bulk update", "Return and refund"), in a button, in a
   menu item and in the tail of "More options for …". `verbPosition`, the noun heads and the returning words clear
   nothing. On a link the address decides, as before. Evidence is held to the same: that a control says it is
   expanded lifts a name the reader has nothing against (no listed word, no agreement, no figure, and not in a
   dialog a way out or a step); it does not lift a name the reader has a reason against. A menu button is opened
   on that evidence and its tail is no longer parsed for whether it "reads as a name".
5. **An entry is a draft only inside a form.** Ticking, switching, choosing and typing are drafts where the control
   stands in a form, by the one definition discovery already uses for a toggle. Outside a form each of them takes
   effect at once: it is read by its name like a click, is at least of the class that asks, and discovery does not
   try it. An item of a menu that holds a value (`menuitemradio`, `menuitemcheckbox`, anything with a checked
   state) is such a control. One function answers this for discovery, the runner, Undo and the gate.
6. **The verdict belongs to the control that is clicked.** Discovery clicks with a check on the live target, as a
   run and Undo do: the same key, name, role and dialog as the control that was read, read again at that moment,
   or no click. Discovery never re-grounds a click onto another control, it reads the forward button again after
   it filled the fields, and replaying a path replays only what is on the page it is on.
7. **One reader for a step of the form.** The runner's own pattern for the forward step, and Undo's for the way
   back, ask the reader, which already says that a name that moves between records ("Next PO-1043") or leaves the
   form ("Back to results") is no step of the form.
8. **Nothing of a dialog's words is stored**: not its text, not a hash of its text, not its title. An approval of
   a click in a dialog counts within the run it was given in, held in memory with the words that were shown. This
   takes back the fingerprint the first builder kept.
9. **The gate answers as Synforma would act, not only as its classifier reads.** A field whose own words ask for a
   judgment, and a box whose words are a statement, are the person's at the gate too, by the same readers; a name
   that comes with the kinds navigate or wait is read; the exception by the length of a link's name goes. Each
   published principle is held by a generated check and not by examples, or is reworded until one can hold it.
10. **One rule of spelling for every list.** The endings the judgment words match, and -ise beside -ize, hold for
    the commit and the destructive words too. A name is split where capitals or digits change before any list
    reads it, in both readers. The judgment words gain the acts the reviewers showed (decide in any order,
    evaluate, agree, accept, consent, sign, recommend) and their Spanish forms. That list and the gate's words for
    secrets only ever add care, so they are completed and not closed, and ENGINE.md and the principles say that
    they are lists.
11. **A step that holds a judgment field is guided, the commit step included** (the third builder's note; section
    V, point 1 of the judgment rule). The planner's label and the trust decision for the step follow the field,
    not the step's kind. This is the repair's to change in `planner/heuristic.ts`.
12. Smaller ones, as found: a figure is a figure whatever mark stands between its numbers, and a combining mark is
    kept aside like everything else that is taken out of a name; where a control's hidden label and its visible
    text differ, both are read and the stricter verdict counts; a link that stays on the page is judged by what it
    adds to the address; the gate names the rule that decided; the address reader reads a bounded number of words
    and calls the rest unknown.

What this costs is measured and reported, not tuned: per practice application the controls discovery no longer
tries and the states it no longer finds, and the steps of the default runs that now ask, on both interface
versions. If a form that a default objective needs is no longer found, say so and stop before changing a rule:
that decision is the coordinator's.

## Second part, 1 January: the reader of judgment words has the same kind of fault

Found while reviewing the planner fix (the reviewer noted that "Approved by" is not flagged), then probed on the
judgment branch at `0f6d7fc` (`review/probes/judgment-words.ts` and `judgment-defaults.ts`). The same list is on `main`.

The rules call a requirement a judgment when its text matches one list of words
(`JUDGMENT_RE` in `lib/synforma/planner/heuristic.ts`). Everything the judgment rule does hangs on that flag: the
question to the person, the guard on the live field, the commit gate. The list is written as stems between two word
boundaries, so a stem matches only when it is the whole word:

| Flagged | Not flagged |
|---|---|
| Approve the request, Approval recorded | Approved by, Approved by a director, A named approver, Approver |
| Review completed | Reviewed by legal, A reviewer assigned, Reviewer |
| (nothing: `judg` is never a whole word) | Manager's judgment, Judgement of fit |
| Assess the risk | Assessment of risk, Risk assessed |
| Confirm the address | Confirmed with the customer |
| Verified by finance | Verification done |
| Decision maker | Decision-makers named |
| Budget owner, Funding stage, Sponsor | Budgeted amount, Funded, Sponsored by |
| Accurate figures | Accuracy checked, Appropriately classified |

Not in the list at all: Authorised by, Signed off by, Sign-off, Validated by, Certified by, Endorsed by, "the
decision owner", "who decides".

So a requirement "Approved by a director" is routine to the rules. The planner resolves a value for it (for a
people field, an option with a senior title), and an agent enters it: the agent chooses who approved. That is the
thing the judgment rule exists to prevent, and the rule's guard never sees it, because the flag is not set.

On the five default objectives a list whose stems match their inflections changes one application: the workspace
assistant's "A reviewer assigned" (who reviews is a person's call, and today the agent picks one) and "Instructions
from an approved template" (a cautious flag: "approved" describes the template). The other four are unchanged.

### The rule to build

1. A word in the list matches with its endings: approve, approved, approver, approval, approving are one entry.
   Written so that a person can read the list: one entry per line with what it stands for, not one long pattern.
2. The list gains the words for the same acts that it lacks: authorise and authorize, sign off, validate, certify,
   endorse, attest, and "who decides" and "decision owner".
3. A word that only describes a thing that was decided elsewhere is still a flag. "An approved template" asks the
   person to choose the template; that costs one question and never costs a wrong entry. The flag is cheap to be
   wrong about in this direction and not in the other.
4. A field's own name counts as before (the requirement's text and its field hint are read together).
5. The spec holds the list in place with both tables above, with every inflection of every entry over a generated
   set, and with at least 100 ordinary requirement texts that must stay routine (names, dates, amounts, codes,
   notes, reasons), so that the list does not swallow everything.
6. The workspace assistant's default run changes by design: the person is asked who reviews. Every browser spec
   that depends on it is changed deliberately and listed.
