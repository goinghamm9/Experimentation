// Probe: can one model's reading of the objective change where the single-model planner's plan ends?
// Run from a working copy: npx tsx <this file> <path to working copy>
const root = process.argv[2];
(async () => {
  const { HeuristicPlanner } = await import(`${root}/lib/synforma/planner/heuristic`);
  const { RemotePlanner } = await import(`${root}/lib/synforma/planner/remote`);
  const { createGraph } = await import(`${root}/lib/synforma/graph/work-graph`);

  const el = (key: string, name: string, role: string, extra: Record<string, unknown> = {}) => ({ key, name, role, visible: true, path: [], ...extra });
  const page = (url: string, heading: string, fields: unknown[], actions: unknown[]) => ({ url, title: heading, heading, headings: [heading], landmarks: [], elements: [...fields, ...actions], fields, actions, alerts: [], dialogs: [], tables: [], definitions: [], fingerprint: heading, capturedAt: 0 });
  const state = (id: string, route: string, heading: string, fields: unknown[], actions: unknown[]) => ({ id, label: heading, route, url: route, page: page(route, heading, fields, actions), path: [], depth: 1, revealed: {}, screenNodeId: `screen:${id}` });

  const mock = (reading: (base: Record<string, unknown>) => Record<string, unknown>, base: Record<string, unknown>) => {
    (globalThis as { fetch: unknown }).fetch = async (_url: unknown, init?: { body?: string }) => {
      const req = JSON.parse(init?.body ?? "{}");
      const result = req.task === "parseObjective" ? reading(base) : { mappings: [], stepModes: [] };
      return { ok: true, status: 200, json: async () => ({ result }) };
    };
  };
  const show = (wf: { steps: { mode: string; commit: boolean; route?: string; actions: { kind: string; targetName?: string; value?: string }[] }[] }) =>
    wf.steps.map((s) => `${s.mode}${s.commit ? " COMMIT" : ""} @${s.route ?? "-"} [${s.actions.map((a) => (a.kind === "click" ? `click ${a.targetName}` : a.kind === "navigate" ? "open" : `${a.targetName}=${a.value}`)).join(", ")}]`).join("\n    ");

  async function compare(name: string, objectiveText: string, states: unknown[], reading: (base: Record<string, unknown>) => Record<string, unknown>) {
    const rules = new HeuristicPlanner();
    const base = await rules.parseObjective({ objectiveText, appName: "Probe" });
    const rulesPlan = await rules.inferWorkflow({ parsed: base, states, graph: createGraph("a"), startUrl: "/" });
    mock(reading, base);
    const remote = new RemotePlanner("claude", "/api/planner", 2000);
    const parsed = await remote.parseObjective({ objectiveText, appName: "Probe" });
    const remotePlan = await remote.inferWorkflow({ parsed, states, graph: createGraph("b"), startUrl: "/" });
    console.log(`\n== ${name}`);
    console.log(`  rules' parse: objectHints ${JSON.stringify(base.objectHints)} targetBehavior ${JSON.stringify(base.targetBehavior)} judgment ${JSON.stringify(base.requirements.map((r: { judgment: boolean }) => r.judgment))}`);
    console.log(`  merged parse: objectHints ${JSON.stringify(parsed.objectHints)} targetBehavior ${JSON.stringify(parsed.targetBehavior)}`);
    console.log(`  rules alone:\n    ${show(rulesPlan)}`);
    console.log(`  with one model:\n    ${show(remotePlan)}`);
    console.log(`  kindFor(mapFields): ${remote.kindFor ? remote.kindFor("mapFields") : "n/a"} | same plan: ${JSON.stringify(rulesPlan.steps) === JSON.stringify(remotePlan.steps)}`);
  }

  // A. Object hints: two forms with the same field; the model names the other form.
  const invoices = state("i1", "/invoices/new", "New invoice", [el("f:bo", "Budget owner", "textbox")], [el("a:ci", "Create invoice", "button", { commit: true })]);
  const returns = state("r1", "/returns/new", "New return", [el("f:bo2", "Budget owner", "textbox")], [el("a:sr", "Submit return", "button", { commit: true })]);
  await compare("A. a model's object hint", "I want clerks to finish the form.\n1. Budget owner", [invoices, returns], (base) => ({ ...base, objectHints: ["return"] }));

  // B. Target behaviour: the only commit button is a destructive one.
  const order = state("o1", "/orders/7", "Order 7", [el("f:note", "Order note", "textbox")], [el("a:del", "Delete order", "button", { commit: true }), el("a:back", "Back", "button")]);
  await compare("B. a model's wording of the target behaviour", "I want reps to log an order note.\n1. Order note", [order], (base) => ({ ...base, targetBehavior: "Log an order note without having to cancel anything" }));

  // C. Constraints: the model leaves out the constraint the rules found.
  const rules = new HeuristicPlanner();
  const text = "I want reps to log an order note. Never share prices with the customer.\n1. Order note";
  const base = await rules.parseObjective({ objectiveText: text, appName: "Probe" });
  mock((b) => ({ ...b, policyConstraints: ["Be friendly"] }), base);
  const remote = new RemotePlanner("claude", "/api/planner", 2000);
  const parsed = await remote.parseObjective({ objectiveText: text, appName: "Probe" });
  console.log(`\n== C. constraints\n  rules: ${JSON.stringify(base.policyConstraints)}\n  with one model: ${JSON.stringify(parsed.policyConstraints)}`);
})();
