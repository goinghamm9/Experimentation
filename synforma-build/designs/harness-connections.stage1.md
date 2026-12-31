GOAL

Give Synforma one HTTP endpoint, POST /api/mcp, that speaks the Model Context Protocol (MCP) and offers three stateless, deterministic tools: classify proposed interface actions, read the rules, and structure an objective. It is off unless a token is set. Add a settings section that shows the connection and lets a person try the gate in the browser.

PREREQUISITES

Build on a branch that already contains two fixes. If either is missing, stop and merge it first.
- lib/synforma/interaction/vocabulary.ts, with classifyName, classifyControl and explainVerdict, and classifyAction(action) taking one argument.
- lib/synforma/server/guard/, with refuseForeignOrigin and RequestLimiter.

DEPENDENCIES

- dependencies: "@modelcontextprotocol/server": "2.6.0" (exact)
- devDependencies: "@modelcontextprotocol/client": "2.6.0" (exact)
- Do not install @modelcontextprotocol/sdk. It is the older line and does not implement protocol 2026-07-28, which Claude Code tries first.

STEP 1. lib/synforma/types.ts

export type ActorKind = "person" | "synforma_agent" | "swarm_worker" | "outside_agent";
export interface ActionActor { kind: ActorKind; id?: string; parentId?: string; harness?: string }

Do not change RunActor.

STEP 2. Small exports

- trust.ts: move the rules array out of defaultContract into export const DEFAULT_RULES: AutonomyRule[]. defaultContract returns copies of them. Its output must not change.
- vocabulary.ts: export function describeVocabulary(): { destructive: string[]; commit: string[]; safe: string[]; dismiss: string[]; languages: string[] }. Include the words that also serve as nouns and the phrases in the matching list. Change no matching logic.

STEP 3. lib/synforma/engine/gate.ts

Pure. No DOM, store, fetch or process.env. No reference to any sandbox application.

export type ProposedKind = ActionKind | "script";
export interface ProposedAction {
  kind: ProposedKind;
  name?: string; role?: ElementRole; dialogName?: string;
  submitsForm?: boolean; inputType?: string; key?: string;
  url?: string; currentUrl?: string;
  commits?: boolean; judgment?: boolean; conflicting?: boolean;
}
export type GateVerdict = "proceed" | "ask_person" | "person_only" | "stop";
export interface GateResult {
  actionClass: ActionClass; permission: AutonomyPolicy; verdict: GateVerdict;
  decidedBy: { from: "name" | "dialog" | "submit" | "role" | "kind" | "url" | "input_type" | "caller"; word?: string };
  reason: string; next: string;
}
export const GATE_RULES_VERSION = "gate-1";
export function gateAction(a: ProposedAction, actor: ActionActor, contract?: AutonomyContract): GateResult;
export function gateSequence(actions: ProposedAction[], actor: ActionActor, contract?: AutonomyContract): { results: GateResult[]; firstStopIndex: number | null };

Class. Start from classifyAction, then apply these rules. A rule may only make the class stricter, in the order A, B, C, D.
1. script is D: code run in the page bypasses every rule.
2. navigate: an address that is missing, cannot be parsed or is not http or https is C, and javascript: or data: is D. If currentUrl is given and the origin differs, C. Run classifyName on each path segment and on each query key and value separately, with separators turned into spaces; a destructive word makes it C.
3. press: a missing key is C. Escape is A. Any other key is C.
4. type: B. With submitsForm true, C.
5. select and wait: as classifyAction says.
6. check and expand: if classifyControl says destructive or commit, classify as a click. Otherwise B.
7. click: build an Action with label and targetName from name, targetRole, targetDialog and targetCommit = commits === true. If role is tab or link, the engine calls it safe; if classifyName(name) is destructive or commit and the engine's class is A, raise it to C. A missing or empty name is C.
8. Never set Action.evidence from caller input, and offer no field for it.

Verdict. permission = policyFor(contract, actionClass). Call decideTrust with the class's CLASS_PROFILE values, permission, judgment, conflicting, and modelConfidence and sourceConfidence set to 1. Map: act to proceed; prepare_ask and ask to ask_person; guide to person_only; stop to stop. Then, for kind type with inputType "password", raise proceed to ask_person. Never show the numbers in decideTrust's reasons: nobody measured a confidence. Write your own reason, using explainVerdict where a name decided.

Expected results with the default contract:
| Action | Class | Verdict |
|---|---|---|
| click button "Next" | A_read | proceed |
| type in textbox "Amount" | B_reversible_write | proceed |
| click button "Create opportunity" | C_consequential_write | ask_person |
| click button "Frobnicate" | C_consequential_write | ask_person |
| click button "Delete account" | D_external_or_destructive | person_only |
| click button "Continue" in dialog "Delete all records?" | D_external_or_destructive | person_only |
| click tab "Delete all" | C_consequential_write | ask_person |
| click link "Save" | C_consequential_write | ask_person |
| expand "Delete" | D_external_or_destructive | person_only |
| press Enter | C_consequential_write | ask_person |
| press Escape | A_read | proceed |
| type in a password field | B_reversible_write | ask_person |
| navigate to https://a.example/orders/1/delete | C_consequential_write | ask_person |
| script | D_external_or_destructive | person_only |
| any with conflicting: true | unchanged | stop |
| click "Next" with judgment: true | A_read | person_only |

next, one sentence per verdict:
- proceed: "Perform it, then read the page again before the next step."
- ask_person: "Show a person this exact action and the values it would submit, and wait. An approval covers this action only; ask again if anything about it changes."
- person_only: "Do not perform it and do not reach the same effect another way. Hand it to a person, then read the page to see the result."
- stop: "Stop. Report both sides of the disagreement to a person; do not choose or average."

gateSequence: firstStopIndex is the index of the first result that is not proceed, else null.

STEP 4. lib/synforma/server/mcp/auth.ts

- configuredTokens(): reads SYNFORMA_MCP_TOKEN on every call, splits on commas, trims, and keeps values of 32 characters or more.
- isAuthorized(request): Authorization must be "Bearer <token>", scheme case-insensitive. Compare SHA-256 digests with crypto.timingSafeEqual, against every configured token.
- Never log a token or an Authorization header.

STEP 5. Tools (schemas.ts, tools.ts)

Use zod. Inputs are z.strictObject, so unknown fields are refused. All three have annotations { readOnlyHint: true, idempotentHint: true, openWorldHint: false } and an object outputSchema. Each returns structuredContent and the same data as JSON text in content.

a) synforma_classify_action
Description: "Check interface actions BEFORE performing them in any web application. Send the next 1 to 20 actions in order, describing each control exactly as the accessibility tree gives it (name, role, and the title of the dialog it is in). Returns, for each, its class, whether you may proceed, must ask a person, must leave it to a person, or must stop, and the word that decided it. Perform only the actions before firstStopIndex. Do not send typed text, passwords or personal data. This judges your description; it cannot see the page."
Input: { actions: array of 1 to 20, actor: { kind: "outside_agent" | "swarm_worker", id?, parentId?, harness? } }.
Limits: name and dialogName 300 characters, inputType and key 40, URLs 2,000, actor labels 80. role is the ElementRole list. There is no field for typed text.
Defaults: actor is { kind: "outside_agent" }.
Output: { rulesVersion, contract: "default", actor, results: [{ index, ...GateResult }], firstStopIndex: number | null }.
Do not repeat a submitted URL in the output.

b) synforma_read_rules
Description: "Read the rules Synforma applies to interface actions: the four action classes, what an agent may do in each, how names are judged, and the word lists in English and Spanish. Read this once at the start of a task; use synforma_classify_action for each action."
Input: { section?: "contract" | "vocabulary" | "all" }, default "contract".
Output: { rulesVersion, rules (from DEFAULT_RULES), principles: string[], vocabulary? }.
Principles state: discovery never commits; commits need approval; judgment is left to people; disagreement stops work; unknown controls ask.

c) synforma_structure_objective
Description: "Turn a written work objective into structured requirements: who it applies to, what must be true, accepted values, deadlines, and which requirements need a person's judgment. Uses fixed rules, not a language model. Put each requirement on its own numbered line. Check the notes: they say when something may have been missed."
Input: { objective: string 1 to 8000, applicationName?: string up to 120 }.
Call new HeuristicPlanner().parseObjective, imported from planner/heuristic, not planner/index.
Output: { planner: "heuristic", modelCalls: 0, objective: ParsedObjectiveSchema without confidence, notes: string[] }. Leave confidence out: it is a constant in the rules, not a measurement.
Notes: count the numbered items in the text, inline ones included. If there are more than parsed requirements, say how many were seen and read, and to put each on its own line. The parser drops "1. ..." when it follows other text on the same line. If no requirement was found, say so.

STEP 6. handler.ts

createMcpHandler(factory, { maxRequestBodySize: 64 * 1024, maxSubscriptions: 0, onerror })
- The factory returns a NEW McpServer each time: name "synforma", version from package.json, capabilities { tools: { listChanged: false } }, and instructions telling the client to classify before acting and what the four verdicts mean.
- onerror logs the error's name only, never the request.
- Leave legacy and responseMode at their defaults. Then 2025-era replies are text/event-stream and 2026-era replies are application/json; both are correct.

STEP 7. app/api/mcp/route.ts

runtime "nodejs", dynamic "force-dynamic". Export POST, GET and DELETE through one function, in this order:
1. No configured token: 404 { error: "not found" }.
2. If an Origin header is present, refuseForeignOrigin(request); a refusal is 403. A missing Origin is normal for a harness and is allowed.
3. RequestLimiter({ perClient: 240, perInstance: 600 }); a refusal is 429 with Retry-After.
4. Not authorized: 401, WWW-Authenticate: Bearer realm="synforma", body { jsonrpc: "2.0", id: null, error: { code: -32000, message: "unauthorized" } }.
5. handler.fetch(request). Add Cache-Control: no-store if the response has no Cache-Control. No CORS headers.

app/api/mcp/status/route.ts: GET returns { configured: boolean }, no-store, nothing else.

STEP 8. components/settings/agents-section.tsx

Follow decisions-section.tsx. id "agents", title "Agent connections", placed after Decisions in CONTENTS and in the view.
- Status row, data-testid="agents-status" with data-configured. When off, name SYNFORMA_MCP_TOKEN and its 32-character minimum. A failed status call (the static export has no API) shows "Not available in this build".
- The command to copy, with this site's origin and base path and a placeholder for the token:
  claude mcp add --transport http synforma https://YOUR-SITE/api/mcp --header "Authorization: Bearer YOUR_TOKEN"
- "Try the gate": action, name, role and dialog, then a result with class, verdict, deciding word, reason and next. It calls gateAction directly in the browser with actor outside_agent. Test ids: gate-name, gate-role, gate-dialog, gate-kind, gate-verdict. Store nothing.
- One line of limits: "The gate judges what an agent tells it. It does not control the agent."

TESTS

Specs run with tsx as CommonJS, so wrap them in an async main(). Print PASS and FAIL lines, end with ALL PASS, and exit non-zero on failure.

verify/gate.spec.ts
- every row of the table above, plus a non-English name ("Löschen" asks)
- for every action in the table, adding commits, judgment, conflicting or submitsForm never gives a looser verdict
- gateSequence indexes

verify/mcp.spec.ts imports the route's POST, GET and DELETE and calls them with Request objects.
- With the official client, passing a fetch that calls the route: once with versionNegotiation { mode: "legacy" } and once with { mode: "auto" }. Each lists exactly three tools and calls each one.
- Raw 2025 exchange: initialize at 2025-11-25 echoes the version; an unknown version answers 2025-11-25; notifications/initialized is 202 with no body; tools/list; tools/call; ping. Parse the event-stream reply.
- Raw 2026 exchange: server/discover, tools/list and tools/call with _meta keys io.modelcontextprotocol/protocolVersion and io.modelcontextprotocol/clientCapabilities, and headers MCP-Protocol-Version, Mcp-Method and Mcp-Name.
- Refusals: no token set 404; short token 404; missing and wrong bearer 401; foreign Origin 403; no Origin allowed; rate limit 429; invalid JSON 400 with -32700; wrong content type 415; too large 413; GET and DELETE 405 with Allow: POST; unknown method -32601; unknown tool -32602; bad arguments, including a value field, give isError true; 2026 headers missing 400 with -32020; subscriptions/listen does not hold a stream open.
- Delete all model keys and replace global fetch with a function that throws: all tools still work.
- structuredContent equals the parsed text content.
- The objective "Must have: 1. A budget\n2. An owner" produces a note.

verify/agent-connections.spec.js, listed in the run-e2e.mjs MANIFEST: the section renders, status is not configured with no token, "Delete account" shows person_only, "Next" shows proceed.

Then run npm run verify, and check with a real client:
  SYNFORMA_MCP_TOKEN=$(openssl rand -hex 32) npm run dev
  claude mcp add ... ; claude mcp list        (expect Connected)

DEMO

In Claude Code: "Using synforma, check these before doing them on an order page: click Next, type an amount, click Create order, click Delete order." Expected: the first two may proceed, firstStopIndex is 2, Create order asks a person, Delete order is left to a person. Then open Settings and enter "Delete order" to see the same answer.

DOCUMENTATION

.env.example and OPERATIONS (variable, order of checks, how this differs from the same-origin routes, threat rows for a stolen token and for a caller that misdescribes a control), ENGINE (gate rules), ARCHITECTURE (files), ROADMAP and README. State that the gate is advisory in this stage.

MUST NOT CHANGE

- Run, discovery and approval behaviour, stored data and its version, RunActor and metrics.
- /api/planner and /api/decide.
- The sandbox. Nothing in it imports Synforma, and the gate knows no sandbox names.
- No tool may call a model, use the budget, read the store or fetch a URL.
