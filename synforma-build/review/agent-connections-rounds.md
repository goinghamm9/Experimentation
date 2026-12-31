# Agent connections, stage 1: build and two review rounds

Branch `claude/agent-connections` of the product repository. Built on the open fixes branch at `d06e8a8`.
Workflow script: `../workflows/wf-agent-connections.js`. The complete result, with every reviewer's evidence, is in `agent-connections-result.json` next to this file.

Head after the second repair: `f91b525`. **The second repair has not been attacked.**

Checked by the coordinator at `f91b525` on 31 December, 22:13 to 22:33 UTC: typecheck, lint, all 12 unit specs
(gate 919 checks, mcp 254), the build, and the full browser run: 20 of 20 spec files, 641 checks, no retry.

## Gate and endpoint builder

Build steps 1 to 7 are done and pushed to claude/agent-connections (last commit d5d42eb). POST /api/mcp answers 404 until SYNFORMA_MCP_TOKEN holds a value of 32 characters or more. It then offers exactly three deterministic tools: synforma_classify_action, synforma_read_rules and synforma_structure_objective.

The gate (lib/synforma/engine/gate.ts) starts from the engine's own classifier and can only make its answer stricter. All 16 table rows I checked (the brief's individual actions plus "Löschen") got the brief's expected class and verdict, so no table change was needed. The "any with conflicting: true" row is tested separately on every action.

The official MCP client worked in both protocol generations, against the route handlers and against the production build under next start. Typecheck, lint, unit specs, build and the browser specs pass. The Settings section, its browser spec and the other documents are left for the next agent.

**Decisions**

- A click with submitsForm: true on a name the vocabulary knows as safe ("Search", "Next") stays A and may proceed, as in the engine. On an unknown name it is C, decided by submit. The brief did not say. Typing, selecting, checking or expanding with submitsForm is always at least C.
- commits: true raises any kind of action to C, not only clicks, and is reported as decided by the caller.
- Tabs, links and menu items are also read as if they were a button in their dialog: a link or menu item "Continue" inside "Delete all records?" asks a person. The merged classifier alone would let it proceed.
- Pressing a key other than Escape with a control's name or dialog given is also judged as a click, so Enter on "Delete account" is person_only.
- "select" or "type" on a button, link, tab or menu item is judged as a click, because the caller chooses the kind.
- An address given with a click is judged like a navigation. For a link, "#", an empty address or a javascript: address makes it a button judged by its name.
- Addresses: the part after # is read too, and a segment or query value is combined with the noun before it, so /subscriptions/42/cancel asks ("cancel" alone counts as safe). A relative address is resolved only when currentUrl is given; without it the answer is C.
- decidedBy names what decided the verdict: caller for a conflict or a judgment flag, input_type for a password field.
- The actor does not change the answer. A spec check holds that in place.
- synforma_read_rules always returns the rules and principles; "vocabulary" and "all" give the same result, because the brief's output marks only vocabulary as optional.
- synforma_structure_objective has two notes beyond the brief: an item read as a measure of success, and an objective with no list.
- The two earlier commits are marked work in progress. They were already pushed and force-push was not allowed, so the feature spans three commits; squash when merging.

**Brief corrections**

- The package names, the 2.6.0 versions and the options of createMcpHandler are correct. maxSubscriptions: 0 is accepted and refuses subscriptions/listen with -32603 in a normal JSON reply.
- An unknown method in the 2026 protocol is answered with HTTP 404 and a JSON-RPC body with -32601 (the 2025 protocol gives 200). A 404 therefore does not always mean the endpoint is off; the body tells them apart. Documented in OPERATIONS.
- 2025-era replies carry the package's own Cache-Control: no-cache, no-transform, so they do not get no-store. 2026-era replies do get no-store.
- A 2025-era POST must accept both application/json and text/event-stream, or the answer is 406. The brief does not mention this.
- For most rejected requests error.name is just "Error", so logging only the name, as the brief asks, says that something was rejected but not what.
- Classifying an address by path segment alone misses /orders/1/cancel, because the merged vocabulary reads a bare "cancel" as a dismissal. The gate adds a rule for it.

**Behaviour changes**

- New routes: POST /api/mcp (GET and DELETE answer 405 with a valid token) and GET /api/mcp/status. Without a token of 32 characters or more the first answers 404.
- Nothing else in the application was changed: runs, discovery, approvals, stored data, the planner and decision routes and the sandbox are as before.

**Not done**

- Step 8 (Settings section), verify/agent-connections.spec.js and its run-e2e.mjs entry: left to the next agent as instructed.
- ENGINE, ARCHITECTURE, ROADMAP and README: left to the next agent. ENGINE should get the gate rules and the verdict table.
- The check with the real Claude Code client (claude mcp add) was not run, because the task forbids it here. The official client library was used instead.
- npm run build:static was not run; guard.spec.ts covers only that the script moves app/api aside and puts it back.
- npm reported audit findings during install. I did not check whether they predate these packages.

**Risks**

- The gate is advisory and judges a description: a wrong name, role or kind gets the answer for that wrong description. Documented in the threat table.
- A link or tab whose name is unknown or in another language ("Löschen" as a link) may proceed, because the engine trusts those roles and the brief keeps that. As a button it asks.
- A password field described without inputType: "password" is treated as an ordinary field.
- Addresses such as /archive or /transfers may ask a person although they only open a list.
- A checkbox inside a dialog whose title is a commit ("Create opportunity") asks each time, which follows the brief literally and may feel strict.
- Next answers OPTIONS on the route itself, so the path can be seen to exist while the endpoint is off. I did not test this.

## Settings builder

Step 8, the browser spec and the remaining documents are done and pushed to claude/agent-connections (last commit 0d88e1a). All required checks pass.

Settings now has an "Agent connections" section after Decisions. It shows the status, the command to copy, "Try the gate", and the line that the gate does not control the agent.

The endpoint was proved with a real exchange. The built app ran on port 3105 with a random token passed only through the environment. A separate node script used the official client 2.6.0 over HTTP. Both protocol versions (2026-07-28 and 2025-11-25) listed the three tools and gave the same answers:
- click Next: A_read, proceed
- type Amount: B_reversible_write, proceed
- click Create order: C_consequential_write, ask_person
- click Delete order: D_external_or_destructive, person_only
- firstStopIndex: 2

A request without the token got 401, and the token did not appear in the server log. The screenshot with "Delete order" entered is at /home/user/synforma-wt/shots/agent-connections.png. It shows person_only, the same answer as the endpoint.

I fixed one small fault in the previous agent's gate: the reason given for a click without a name. No verdict changed.

**Decisions**

- "Try the gate" offers click, type, select, check, expand and run a script. Navigate and press are left out because the form has no address or key field, so they would nearly always ask for the wrong reason. Wait is left out because its answer never varies. The endpoint judges all of them.
- The form starts with the button "Create order", so an answer is visible at once. Clearing the name shows that a missing name asks a person.
- The result shows a plain label and the exact value an agent receives (for example person_only). The colours follow the existing trust tones, so "Left to a person" is grey, not red.
- The command to connect is hidden when the status cannot be read, because no endpoint is known to exist there. When the endpoint is off, the command stays visible with a note that it works once the token is set.
- The small heading above the title says "Agents", so that "Agent connections" is not printed twice.
- The work was pushed as a work-in-progress commit first (e41d2a9), as instructed. The last commit is therefore small, and its body says that the one before it holds most of the change. The branch has five commits; squash when merging.
- Beyond the brief, I also ran the static export build, because the section must work there.

**Brief corrections**

- No new corrections on the protocol packages. The client is 2.6.0 as named, and versionNegotiation with auto and legacy works over real HTTP as the brief says.
- The merged classifier gives the class and verdict in the brief's table for every row, so the table in ENGINE is the brief's, with "Löschen" added.

**Behaviour changes**

- Settings has a new section, "Agent connections". Opening Settings makes one more request, GET /api/mcp/status.
- For a click without a name, the gate's reason is now "The control has no name, so nothing says what it does." Before, it said "Nothing in its name says what it does." When a word decided (in the dialog, or a submit), that word is still given.

**Not done**

- The check with the real Claude Code client (claude mcp add, claude mcp list) was not run, because the task forbids it on this machine. The official client library was used instead.
- The other browser specs were not run; only the three named ones were. CI runs them all.
- The npm audit findings that the previous agent mentioned were not looked into.

**Risks**

- The gate is advisory: an agent that does not ask, describes a control wrongly or ignores the answer is not stopped. The Settings section, README, ENGINE, ARCHITECTURE, ROADMAP and OPERATIONS all say so.
- The branch with the judgment rule and other open branches may also edit docs/ENGINE.md section 11 and docs/ARCHITECTURE.md, so text conflicts are likely when merging.
- The copied command uses the address the page was opened with. On a plain http address other than localhost, an agent would send its token unencrypted.

## Review round 1

25 findings, all demonstrated; 38 rules that no test held.

| Id | Severity | Finding |
|---|---|---|
| verdicts-V1 | critical | A go-ahead button proceeds in any dialog whose title the vocabulary does not recognise |
| verdicts-V2 | major | submitsForm: true is ignored when the button has a safe name, and for press Escape, wait and navigate |
| verdicts-V3 | major | check and expand on a button, link, tab or menu item skip the click rules: unknown names, missing names and the address are not judged |
| verdicts-V4 | major | A javascript: address on a click is treated as 'no destination' and proceeds |
| verdicts-V5 | major | A commit dialog is ignored when the control is described as a link, tab or menu item |
| verdicts-V6 | major | Links and tabs with a name nobody recognises proceed, although read_rules says unknown names and other languages ask |
| verdicts-V7 | major | Destructive addresses that slip through the word reading |
| verdicts-V8 | minor | Commit words in an address proceed |
| verdicts-V9 | minor | type with key Enter, and file inputs, proceed |
| verdicts-V10 | minor | select and type ignore a destructive name on option, row, cell, unknown or missing roles |
| verdicts-V11 | minor | 'More options for ...' hides everything after it, even on a button |
| access-A1 | major | One 2025-era POST can hold an event stream open for as long as the caller likes: a batch with a request and its own cancellation |
| access-A2 | major | JSON-RPC batches multiply the rate limit by up to 100 |
| access-A3 | minor | The objective tool takes quadratic time on some 8,000-character texts and blocks the whole server process |
| access-A4 | minor | A caller without a token can lock every token holder out of the endpoint |
| access-A5 | minor | A token with a space inside switches the endpoint on, and Settings says On, but no client can ever use it |
| access-A6 | minor | OPTIONS, PUT and PATCH answer outside the route's checks, also when the endpoint is off |
| access-A7 | minor | A request with a foreign Origin passes when it also sends Sec-Fetch-Site: same-origin or a matching X-Forwarded-Host |
| access-A8 | minor | Refusals repeat parts of the request to the caller |
| purity-P1 | major | synforma_structure_objective drops requirements, a needed approval and accepted values with empty notes, although its description says the notes tell when something may have been missed |
| purity-P2 | minor | Settings page scrolls sideways when the dialog title holds one long word |
| purity-P3 | major | The purity check in mcp.spec.ts only watches fetch: a tool that charges the daily budget, writes a file, opens a socket or keeps its input passes |
| purity-P4 | minor | A file input and an undeclared password field get proceed |
| purity-P5 | minor | decidedBy.word and reason can repeat a word of the caller's dialog title, and an error repeats the name of an unknown field |
| purity-P6 | minor | applicationName is used as a replacement pattern, so $ sequences garble targetBehavior |

### Repair 1 (`ccfabd0`)

All 25 findings of round 1 were addressed: 23 are fixed, and A8 and V11 are partly fixed. Every requested check passes, and the work is committed and pushed (ccfabd0).

**Product decisions to confirm**
- **V6, option (a):** a link or tab whose name nobody recognises now asks, unless its name is only words for places ("Orders", "Payment history") or it comes with an address that reads as a harmless page. This needed a small list of place words in vocabulary.ts.
- **V2:** a submitted form always asks, except a click on search, find, filter, buscar or filtrar.
- **V8:** `confirm`, `accept`, `submit`, `save`, `activate`, `logout` and similar words in an address ask. `create`, `register` and `order` do not, because they usually open a form.

**Differences from what was asked or suggested**
- vocabulary.ts now has three more exports than the brief's one (`namesAPlace`, `isInterfaceTitle`, `endingAmong`), added at the end of the file. No existing matching logic changed.
- I did not touch lib/synforma/planner. A3 and P6 are handled in tools.ts, because that folder is changing on other branches.
- In place of the suggested response-stream deadline, `handleMcp` returns each answer complete within 10 seconds, or 408. The limit covers slow request bodies too.
- `GATE_RULES_VERSION` stays "gate-1", as the brief names it. Raise it if you want this rule change to be visible to clients.

**Shared root cause, not changed:** Synforma's own classifier (`classifyControl`) still treats "OK" in "Are you sure?" as safe. Only the gate has the new rule, because changing the classifier would alter runner behaviour.

**Not done**

- The shared classifier (classifyControl) still takes 'OK' in an unknown dialog as safe, and its MENU_OF_RECORD rule is unchanged, so Synforma's own runs have the V1 and V11 looseness. Fixing it changes runner behaviour and belongs in a separate change.
- No automated test runs Settings on a server that has a token, or compares the browser's verdict with the endpoint's: the spec runner's server has no token and only one port was allowed. I checked both by hand.
- Addresses are read for English and Spanish only: /supprimer, /loeschen and encoded values such as ?q=ZGVsZXRl proceed. Words in a user name or host name are not read. The language limit is documented; the last two are not.
- The quadratic bracket pattern and the $ replacement pattern remain in planner/heuristic.ts, for whoever owns that file.
- I did not repeat the check with a real Claude Code client, because changing its configuration here was not allowed; the official client library passes in both protocol versions.

**Checks run**

- `npm run typecheck`: passed
- `npm run lint`: passed
- `npm run test:unit`: all unit specs passed; gate.spec.ts 297 checks, mcp.spec.ts 174 checks
- `npm run build`: passed
- `CHROMIUM_PATH=/opt/pw-browsers/chromium PORT=3105 node scripts/ci/run-e2e.mjs --only agent-connections,demo-simple,demo-trust,hazard`: 5 of 5 spec files passed, 175 checks, no retry needed (the runner's name match also ran demo-trust-extra)
- `new gate.spec.ts against the gate as it was before this round`: 147 checks failed, as intended
- `33 single-rule changes to a copy, running gate.spec.ts and mcp.spec.ts each time`: 32 caught. The 33rd replaced nothing by mistake; the endpoint's deadline now has its own test, but I did not repeat that change.
- `reviewers' scripts a.ts, b.ts, g.ts, obj.ts and cpu.ts`: a.ts and b.ts: 0 of 83 consequential names proceed as button, menu item, tab or link, or as check or expand on a button. What still proceeds is listed as limits in ENGINE.md, or is an ordinary draft or page.
- `production server on port 3105 with a token: curl and a browser page`: batch 400 in 8 ms, ping 200, five other methods 405 with Allow: POST, stalled body 408 at 10 s, bracket objective 200 in 23 ms. The token was in none of 49 responses, the page or the log. Browser and endpoint gave the same verdict for five actions. Server stopped by PID.
- `git push origin HEAD:refs/heads/claude/agent-connections`: pushed, ccfabd0

## Review round 2

26 findings, all demonstrated; 30 rules that no test held.

| Id | Severity | Finding |
|---|---|---|
| verdicts-R2-V1 | critical | "Cancel PO-1042" and "Close INC-2207" proceed: the record's identifier is removed before the name is read, so ending a record looks like a bare dismissal |
| verdicts-R2-V2 | critical | "Cancelar orden", "Cancelar la orden" and "Cerrar orden" proceed |
| verdicts-R2-V3 | major | In an address, cancel, close, stop and end only count next to an object from a fixed list: /requests/7/cancel and /issues/42/close proceed, also as the address of a link named "Cancel request" |
| verdicts-R2-V4 | major | An address makes an unknown link or tab name known, even when the address is only a fragment, an empty query, the current page or (without currentUrl) another site |
| verdicts-R2-V5 | major | Amounts and symbols in a safe name are ignored: "Continue - $49.99" and "Proceed ($49.99)" proceed |
| verdicts-R2-V6 | major | Lower-case joined verbs in addresses are read only for the delete family: /cancelorder, /sendemail.php, /payinvoice, /approverequest.do, /submitorder proceed |
| verdicts-R2-V7 | major | Destructive verbs followed by a plural list noun proceed in addresses, and "Transfer orders" proceeds as a link or tab |
| verdicts-R2-V8 | major | Switches proceed on names nobody recognises, although the engine's own discovery refuses to flip them |
| verdicts-R2-V9 | minor | select, check and expand on menu, row, cell, heading, alert, dialog and option with an unknown or missing name proceed, while the same call without a role asks |
| verdicts-R2-V10 | minor | "No" and "Cancel" count as a safe way out in dialogs where they are the consequential answer |
| verdicts-R2-V11 | minor | Commit words the vocabulary itself lists still proceed in an address |
| verdicts-R2-V12 | minor | "More options for ..." still hides instructions when no punctuation separates them |
| verdicts-R2-V13 | minor | Links and tabs whose name starts with a verb that is also a place noun proceed: Report, Log, List, Page, Lease, Plan |
| verdicts-R2-V14 | minor | Plural and common secret field names proceed |
| access-access2-B1 | major | A caller without a token can still lock a token holder out: both share the per-client window (fix of A4 is incomplete) |
| access-access2-B2 | major | The A4 fix left an unbounded window: every request from a new address adds a timestamp and re-filters all of the last minute's |
| access-access2-B3 | minor | The objective tool still takes quadratic time on a long run of digits, above the limit its own spec sets |
| purity-purity2-Q1 | major | The gate answers proceed for flipping a switch or checkbox whose name is not in the word lists, although such a toggle can take effect at once and Synforma's own discovery refuses to flip it |
| purity-purity2-Q2 | major | synforma_structure_objective returns invented accepted values with empty notes: "(Major or Minor)" becomes "Maj" and "Min" |
| purity-purity2-Q3 | major | The P1 fix does not hold for every input: requirements and a needed approval are still dropped or merged with empty notes |
| purity-purity2-Q4 | minor | Deadlines and judgment that the parser does not recognise are left out without a note, although the tool description promises both |
| purity-purity2-Q5 | minor | targetBehavior is "1." and the population is "Employees" when the text names neither |
| purity-purity2-Q6 | minor | A published principle is not true of the gate: "What a caller adds to a description can only make the answer stricter." |
| purity-purity2-Q7 | minor | Typed text sent as a top-level __proto__ argument is dropped without a refusal |
| purity-purity2-Q8 | minor | The objective tool still takes quadratic time on a run of digits |
| purity-purity2-Q9 | minor | Fields for secrets that are named in another language or in common English proceed without a question |

### Repair 2 (`f91b525`)

All 26 findings reproduced. 25 are fixed; purity Q1 is partly fixed. All checks pass and everything is pushed (last commit f91b525).

THE RUNNER HAS THE SAME HOLE. "Cancel PO-1042", "Cancelar orden" and "Continue - $49.99" still count as safe (class A) in classifyControl and classifyAction, which Synforma's own runner uses. I ran those two functions, not the runner. The brief forbids changing the matching logic and run behaviour, so I put the rules in the gate and in the gate-only section at the end of vocabulary.ts. Somebody has to decide on the same fix for the engine.

What changed:
- Gate: it now reads what the word lists skip (record numbers, "orden", amounts, symbols, verbs run together in addresses). Switches always ask.
- Endpoint: requests with and without a token have separate windows per client as well as per instance, all of bounded size.
- Objective tool: population, targetBehavior and successDefinition are now optional in the output and absent when the text does not state them. This changes the tool's output schema.

Existing checks I edited because the correct answer changed:
- The per-client limit check required the lockout bug, so it now expects 200 for the token holder.
- The PAY-3020 link row and one principle claim now pass currentUrl, because an address alone no longer vouches for a name.
- The objective-note helper ignores the new note about who and what; that note has its own checks.
- One date example moved: "by 3.12.2026" is now reported as an unread deadline.

**Not done**

- Synforma's own classifier still takes 'Cancel PO-1042', 'Cancelar orden' and 'Continue - $49.99' as safe, so the runner can click them without approval. The brief excluded changing it; this needs a decision and a fix on the branch that owns the engine.
- The bugs in lib/synforma/planner/heuristic.ts (splitting at 'or' inside words, apostrophes as quotes, slow digit patterns, default population) remain for Synforma's own objective parsing. Only the tool works around them, because that file is being changed on another branch.
- Checkboxes and radio buttons with unknown names still proceed (Q1), as the brief says. Making them ask would be a change to the brief.
- initialize still accepts protocol 2025-03-26 although batches are refused; left as a decision for the brief.
- The browser spec does not run against a server with a token or against a real static export. I checked the token case by hand only.
- No screenshots were taken this round; the component did not change.

**Checks run**

- `npm run typecheck`: pass
- `npm run lint`: pass, no warnings
- `npm run test:unit`: pass, all unit specs
- `npm run build`: pass
- `CHROMIUM_PATH=/opt/pw-browsers/chromium PORT=3105 node scripts/ci/run-e2e.mjs --only agent-connections,demo-simple,demo-trust,hazard`: 4 of 5 spec files passed (the name also matches demo-trust-extra). agent-connections failed one check: a pattern I had just added expected the text in the wrong order.
- `the same runner with --only agent-connections, after correcting that pattern`: pass, 44 checks
- `next start on port 3105 with a real token, plus a script of requests; server stopped afterwards`: The holder was not locked out by 300 anonymous requests. The token was not in the settings page HTML, the status answer or the server log. Four rounds of 5,000 requests from new addresses took 4.6, 3.4, 2.9 and 2.9 s, so the cost no longer grows.
- `the reviewers' tgt, sys, mono, more, slow and obj scripts, run again on copies`: The reported cases no longer proceed, except unknown names on checkboxes and radio buttons, /cart/checkout, and addresses in unsupported languages such as /supprimer/42. All three are documented.

