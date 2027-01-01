const root = process.argv[2];
(async () => {
  const { HeuristicPlanner, requirementFieldScore } = await import(`${root}/lib/synforma/planner/heuristic`);
  const { RemotePlanner } = await import(`${root}/lib/synforma/planner/remote`);
  const { createGraph } = await import(`${root}/lib/synforma/graph/work-graph`);
  const el = (name: string, role = "textbox", x = {}) => ({ key: `${role}:${name}`, name, role, visible: true, path: [], ...x });
  const btn = (n: string, commit = false) => el(n, "button", commit ? { commit } : {});
  const st = (id: string, route: string, h: string, fields: any[], actions: any[], parentId?: string, depth = 1) => ({ id, label: h, route, url: route, page: { url: route, title: h, heading: h, headings: [h, id], landmarks: [], elements: [...fields, ...actions], fields, actions, alerts: [], dialogs: [], tables: [], definitions: [], fingerprint: id, capturedAt: 0 }, path: [], depth, parentId, revealed: {}, screenNodeId: `screen:${id}` });
  const show = (w: any) => w.steps.map((s: any) => `${s.mode}${s.commit ? " COMMIT" : ""} ${s.screenId}@${s.route} reqs[${s.requirementIds}] {${s.actions.map((a: any) => a.label).join("; ")}}`).join("\n      ") || "(no steps)";
  const rules = new HeuristicPlanner();
  async function run(name: string, text: string, states: any[], over: any, maps: [string, string, string][]) {
    const base = await rules.parseObjective({ objectiveText: text, appName: "P" }); const R = await rules.inferWorkflow({ parsed: base, states, graph: createGraph("r"), startUrl: "/" });
    (globalThis as any).fetch = async (_: any, i: any) => ({ ok: true, status: 200, json: async () => ({ result: JSON.parse(i.body).task === "parseObjective" ? { ...base, ...over } : { mappings: maps.map(([requirementId, stateId, fieldKey]) => ({ requirementId, stateId, fieldKey, confidence: 0.5, rationale: "" })), stepModes: [] } }) });
    const rp = new RemotePlanner("claude", "/x", 9000); const parsed = await rp.parseObjective({ objectiveText: text, appName: "P" }); const M = await rp.inferWorkflow({ parsed, states, graph: createGraph("m"), startUrl: "/" });
    console.log(`\n== ${name} (error ${rp.lastError})\n  scores ${base.requirements.map((r: any) => `${r.id} j=${r.judgment}: ` + states.flatMap((s) => s.page.fields.map((f: any) => `${s.id}/${f.name}=${requirementFieldScore(r, f).toFixed(2)}`)).join(" ")).join(" | ")}\n  rules:\n      ${show(R)}\n  model:\n      ${show(M)}\n  constraints: ${JSON.stringify(base.policyConstraints)} -> ${JSON.stringify(parsed.policyConstraints)}`);
  }
  const inv = st("i", "/invoices/new", "New invoice", [el("Order note")], [btn("Create invoice", true)]);
  const ret = st("t", "/returns/new", "New return", [el("Shelf"), el("Reason")], [btn("Submit return", true)]);
  const T = "I want clerks to finish the form.\n";
  await run("M1 confident requirement, form flips on two unmapped ones", T + "1. Order note\n2. Zebra\n3. Territory", [inv, ret], {}, [["r2", "t", "textbox:Shelf"], ["r3", "t", "textbox:Reason"]]);
  await run("M1b weak requirement, one mapping", T + "1. Note for the order clerk", [st("i", "/invoices/new", "New invoice", [el("Comment note")], [btn("Create invoice", true)]), ret], {}, [["r1", "t", "textbox:Shelf"]]);
  await run("M2 rules none", T + "1. Zebra", [ret], {}, [["r1", "t", "textbox:Shelf"]]);
  await run("M2b rules have a plan without a commit", T + "1. Order note\n2. Zebra\n3. Territory", [st("i", "/orders/new", "Order", [el("Order note")], [btn("Delete order", true)]), ret], {}, [["r2", "t", "textbox:Shelf"], ["r3", "t", "textbox:Reason"]]);
  const a = st("a", "/orders/new", "Order", [el("Comment note")], [btn("Next")]); const b = st("b", "/orders/new", "Order", [el("Remarks")], [btn("Create order", true)], "a", 2);
  await run("M3 same form, fill moves assist -> commit act", T + "1. Note for the order clerk", [a, b], {}, [["r1", "b", "textbox:Remarks"]]);
  await run("M4 unplaced judgment onto commit step", T + "1. Budget owner", [st("t", "/returns/new", "New return", [el("Shelf")], [btn("Submit return", true)])], {}, [["r1", "t", "textbox:Shelf"]]);
  await run("C1 near duplicate constraints", "I want reps to log an order note without sharing prices with the customer.\n1. Order note\n2. Never skip the review", [inv], { policyConstraints: ["Do not share prices with the customer", "Never skip the review", "“I want reps to log an order note without sharing prices with the customer.”"] }, []);
  await run("J1 reordered list", T + "1. Order note\n2. Shelf", [inv], { requirements: [{ id: "r2", text: "Shelf", kind: "field", keywords: [], judgment: true }, { id: "r1", text: "Order note", kind: "field", keywords: [], judgment: false }] }, []);
})();
