# The shield: discovery cannot change an application

Written on 1 January 2027 at 17:24 UTC, from the first builder's report of the vocabulary pass. Built as the first
part of the fleet stage (`swarm-fleet.stage2.md`), before anything multiplies discovery.

## What was found

"Discovery never commits" is a house rule. What holds it today is a reading of names:

- a step forward, a way out and an opening are tried on the reader's word;
- **a menu item is tried unless its name holds a word for a commit or for something destructive.**

The second is a list of what is dangerous. On the five practice applications discovery tries "Rotate key", "Mark
as nurturing", "Duplicate project", "Return with comment" and "Change role". Each opens a dialog there and changes
nothing until its own button, because the applications were built that way. The reader does not know that, and in
another application a menu item of such a name acts at once. Taking those items away from discovery is no repair:
the forms a plan needs are found through items like them ("Convert to opportunity", "Refund payment").

Four review rounds of the judgment rule came down to one sentence: a rule that lets something happen because a name
was recognised is gone around, and a rule that says what may happen and refuses the rest holds. For discovery the
closed rule is not a better list. It is that **whatever an agent presses while it explores, the application can
write nothing that outlives the exploration.**

## The rule

While an agent explores an application (discovery in Mission Control, an explorer of the fleet), the frame it works
in is shielded. The shield lets reads through and nothing else:

- **Storage is kept in the page.** The frame's `localStorage` and `sessionStorage` are an overlay: a read falls
  through to what is really stored, and a write, a removal and a clear stay in the overlay. The application sees
  what it wrote. Nothing reaches the real store, and no other frame sees it.
- **Requests that are not reads are not sent.** A request whose method is not GET or HEAD fails the way a network
  error does, through `fetch`, `XMLHttpRequest`, `navigator.sendBeacon` and a form that is submitted. GET and HEAD
  pass.
- **What cannot be told from a read is refused**: a write to `document.cookie`, opening a database or a cache, a
  socket, a new window.
- **Everything kept or refused is recorded**, with the action the driver performed last: the kind (storage,
  request, form, cookie, database, socket, window), the method and the route without identifiers and parameters,
  or the name of the storage key. Never a value.

Three things make it hold where patching a page cannot:

1. **The shield is put in again after every load** of a document in that frame, before the driver performs
   anything there.
2. **Before and after.** The driver takes the application's stored state before it starts (every key of the
   origin's two stores except Synforma's own), and compares when it ends. What differs is put back, and the
   difference is reported as a fault of the shield with the key's name. This is the guarantee; the overlay is what
   makes it cheap.
3. **When exploring ends, the shield is taken off and the frame is loaded again**, so that nothing the application
   believes it wrote is left in its memory.

Who it is for: an application that does its ordinary work when an agent presses something. An application that
tries to get around the shield is not the case.

## What the shield's record is used for

- **Discovery's map says what a control did.** A control that was tried carries what happened under the shield:
  nothing, kept in the page, or refused, with the kinds.
- **It adds care to a run and takes none away.** A control that discovery saw write is never performed by a run
  without asking, whatever its name reads: its class is at least a commit's, with the reason in words ("when
  discovery tried it, the application tried to save"). The other direction is not built: a control that wrote
  nothing when it was tried once may write the next time, so its name is read as before.
- What discovery **tries** does not change in this stage. It stays what the reader allows after the vocabulary
  pass. The shield is under it, not instead of it.

## Several frames of one application

Each frame has its own overlay. Two explorers in one application do not see each other's writes, and Mission
Control's own frame, which works on the real store, sees none of them. The rule that an agent's driver turns no
switch outside a form was there because such a switch took effect in every frame; under the overlay it does not,
and the rule stays only as the driver's second word on what it may click.

## Not covered, and said so in docs/ENGINE.md

- What a server does when it is asked for a page: a read that changes something.
- What a page does while it loads, before the shield is in: a request it sends then. Its storage writes are found
  and put back by the comparison.
- A service worker, and a frame of another origin (the driver cannot reach one at all today).
- An application that reaches for its parent window or keeps a reference to the real store from before. The
  comparison finds a storage write made that way; a request made that way is not seen.

## Tests

Unit, with a stand-in window:

- Each way of writing, kept or refused and recorded: `setItem`, `removeItem`, `clear`, a key set as a property of
  the store, `sessionStorage`; `fetch` and `XMLHttpRequest` with every method, in odd case, with `keepalive`;
  `sendBeacon`; a form with each method; `document.cookie`; `indexedDB.open`; `caches.open`; `WebSocket`;
  `window.open`. Each read, passed.
- The application reads back what it wrote, and another frame's overlay does not hold it.
- The record holds kinds, methods, routes without identifiers and key names, and no value: write marked values and
  search the record for the marks.
- Break each rule in a copy outside the repository and add a check for every rule nothing caught.

Browser:

- The hazard page (`verify/fixtures/hazard.html`) gains controls that act at once under names no list knows (a
  menu item "Rotate key" that writes to storage, a button "Zap" that posts, a switch that saves). Discovery tries
  what it tries; afterwards the page's own counter of activations in the real store is what it was, the map says
  for each what it did, and a run asks before each of them.
- Discovery of the five practice applications behind the shield gives the recorded states it gave before (compare
  with `verify/fixtures/discovered/`), and each application's stored records and interface version are unchanged
  byte for byte.
- A page that writes to storage while it loads: the comparison puts it back and reports the key.
- After discovery in Mission Control the frame is loaded again and a run of the default objective completes and
  stores its record: the shield is off.

## Must not change

- What discovery tries, and the states it finds on the five practice applications.
- A run: it writes for real, behind the approval, as today. The shield is never on in a run.
