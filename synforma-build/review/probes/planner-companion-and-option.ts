// Probe: two gaps the ensemble's second review round showed, tried on the single-model planner's guard.
const root = process.argv[2];
(async () => {
  const { HeuristicPlanner, requirementFieldScore } = await import(`${root}/lib/synforma/planner/heuristic`);
  const { RemotePlanner } = await import(`${root}/lib/synforma/planner/remote`);
  const { createGraph } = await import(`${root}/lib/synforma/graph/work-graph`);
  const el = (key: string, name: string, role = "textbox", x = {}) => ({ key, name, role, visible: true, path: [], ...x });
  const st = (id: string, route: string, h: string, sec: string, fields: any[], actions: any[], depth = 1, parentId?: string) => ({ id, label: sec, route, url: `${route}?s=${id}`, page: { url: route, title: h, heading: h, headings: [h, sec], landmarks: [], elements: [...fields, ...actions], fields, actions, alerts: [], dialogs: [], tables: [], definitions: [], fingerprint: id, capturedAt: 0 }, path: [], depth, parentId, revealed: {}, screenNodeId: `screen:${id}` });
  const show = (w: any) => w.steps.map((s: any) => `${s.mode}${s.commit ? " COMMIT" : ""} [${s.actions.filter((a: any) => a.value !== undefined).map((a: any) => `${a.targetName}=${a.value}`).join(", ")}]`).join(" | ") || "(no steps)";
  const rules = new HeuristicPlanner();
  async function run(name: string, text: string, states: any[], maps: [string, string, string][]) {
    const base = await rules.parseObjective({ objectiveText: text, appName: "P" });
    const R = await rules.inferWorkflow({ parsed: base, states, graph: createGraph("r"), startUrl: "/" });
    (globalThis as any).fetch = async (_: any, i: any) => ({ ok: true, status: 200, json: async () => ({ result: JSON.parse(i.body).task === "parseObjective" ? base : { mappings: maps.map(([requirementId, stateId, fieldKey]) => ({ requirementId, stateId, fieldKey, confidence: 0.5, rationale: "x" })), stepModes: [] } }) });
    const rp = new RemotePlanner("claude", "/x", 9000);
    const parsed = await rp.parseObjective({ objectiveText: text, appName: "P" });
    const M = await rp.inferWorkflow({ parsed, states, graph: createGraph("m"), startUrl: "/" });
    console.log(`\n== ${name}`);
    console.log("  requirements: " + base.requirements.map((r: any) => `${r.id}${r.judgment ? "(J)" : ""} "${r.text}" days=${r.expectation?.withinDays ?? "-"} | ` + states.flatMap((s) => s.page.fields.map((f: any) => `${f.name}=${requirementFieldScore(r, f).toFixed(2)}`)).join(" ")).join("\n                "));
    console.log("  rules:      " + show(R));
    console.log("  with model: " + show(M));
    console.log("  same: " + (JSON.stringify(R.steps) === JSON.stringify(M.steps)));
  }
  // (a) A hint for a requirement with a date window lands on a field whose companion date field holds another requirement.
  const visit = st("v1", "/visits/new", "New visit", "Step 1 of 2 · Visit", [el("f:sup", "Supplier"), el("f:vdate", "Site visit date", "textbox", { inputType: "date" }), el("f:visit", "Site visit")], [el("a:next", "Next", "button")]);
  const visit2 = st("v2", "/visits/new", "New visit", "Step 2 of 2 · Review", [], [el("a:create", "Create visit", "button", { commit: true })], 2, "v1");
  await run("a. companion date", "I want buyers to book a supplier visit.\n1. An inspection arranged within 30 days\n2. Site visit date agreed with the budget owner", [visit, visit2], [["r1", "v1", "f:visit"]]);
  // (b) A hint onto a choice field removes the option the rules had entered there for another requirement.
  const goods = st("g1", "/goods/new", "New goods", "Step 1 of 2 · Goods", [el("f:item", "Item code"), el("f:paint", "Paint", "combobox", { options: ["Select", "Crimson", "Cobalt"] })], [el("a:next", "Next", "button")]);
  const goods2 = st("g2", "/goods/new", "New goods", "Step 2 of 2 · Storage", [el("f:wh", "Warehouse")], [el("a:create", "Create goods", "button", { commit: true })], 2, "g1");
  await run("b. literal removed", "I want clerks to record the goods.\n1. Item code\n2. Warehouse holding Crimson stock\n3. Zzz qqq", [goods, goods2], [["r3", "g1", "f:paint"]]);
})();
