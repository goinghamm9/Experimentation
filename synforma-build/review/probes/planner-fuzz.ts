// usage: tsx fuzz.ts <root> <cases> <seed>
const root = process.argv[2], N = +process.argv[3], SEED = +(process.argv[4] ?? 1);
let st = SEED >>> 0;
const rnd = () => { st = (st + 0x6d2b79f5) >>> 0; let t = st; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
const pick = <T,>(a: T[]): T => a[Math.floor(rnd() * a.length)]; const p = (x: number) => rnd() < x;
const sub = <T,>(a: T[], lo: number, hi: number) => { const c = [...a].sort(() => rnd() - 0.5); return c.slice(0, lo + Math.floor(rnd() * (hi - lo + 1))); };
(async () => {
  const { HeuristicPlanner, needsJudgment, terminalCommit } = await import(`${root}/lib/synforma/planner/heuristic`);
  const { RemotePlanner } = await import(`${root}/lib/synforma/planner/remote`);
  const { ParsedObjectiveSchema, FieldMappingSchema, PlannerRequestSchema } = await import(`${root}/lib/synforma/planner/protocol`);
  const { createGraph } = await import(`${root}/lib/synforma/graph/work-graph`);
  const FIELDS: [string, string[]?][] = [["Budget owner"], ["Approved by"], ["Order note"], ["Amount"], ["Supplier"], ["Delivery date"], ["Delivery"], ["Next step"], ["Next step date"], ["Priority", ["Select", "High", "Medium", "Low"]], ["Funding stage", ["Unknown", "Requested", "Approved", "Allocated"]], ["Category", ["Office equipment", "Travel", "Software"]], ["Shelf"], ["Reason"], ["Comments"], ["Cost centre"], ["Reviewer"], ["Owner"], ["Customer name"], ["Region", ["North", "South"]]];
  const REQS = ["Budget owner", "Approved by", "A named approver", "An order note", "Note for the order", "Amount recorded", "The supplier is named", "Delivery date within 14 days", "A next step within 14 days", "Priority set (High or Medium)", "Budget status confirmed (Approved or Allocated)", "Category (Travel or Software)", "Shelf", "Reason for the change", "Comments", "Territory code noted", "Cost centre of the buyer", "Reviewer", "Who owns it", "Region (North or South)", "Customer", "Never share prices", "Zebra", "Category is Office equipment", "Priority (not Low)"];
  const NOUNS = ["invoice", "return", "order", "case", "request", "ticket", "account", "expense"];
  const el = (key: string, name: string, role: string, x: object = {}) => ({ key, name, role, visible: true, path: [], ...x });
  function app() {
    const states: any[] = []; const shared = p(0.5); let n = 0;
    const mk = (id: string, route: string, heading: string, sec: string | undefined, fields: any[], actions: any[], depth: number, parentId?: string, dialogs: string[] = [], defs: any[] = []) => {
      const page = { url: route, title: heading, heading, headings: sec ? [heading, sec] : [heading], landmarks: [], elements: [...fields, ...actions], fields, actions, alerts: [], dialogs, tables: [], definitions: defs, fingerprint: id, capturedAt: 0 };
      const revealed: any = {}; if (fields.length > 1 && p(0.2)) { revealed["More details"] = [fields[fields.length - 1].key]; actions.push(el(`a:more${id}`, "More details", "button")); }
      const s = { id, label: heading, route, url: route.replace(":id", "7"), page, path: [], depth, parentId, revealed, screenNodeId: `screen:${id}` }; states.push(s); return s; };
    const mkF = () => sub(FIELDS, 0, 4).map(([name, options]) => el(shared ? `f:${name}` : `f${n++}:${name}`, name, options ? (p(0.8) ? "combobox" : "radio") : p(0.1) ? "checkbox" : "textbox", { options, required: p(0.25) || undefined, inputType: /date/i.test(name) ? "date" : undefined }));
    const commits = (noun: string) => { const a: any[] = []; const b = (nm: string, x = {}) => a.push(el(`a${n++}:${nm}`, nm, "button", { commit: true, ...x }));
      if (p(0.25)) b("Remove line 1"); if (p(0.35)) b(`Delete ${noun}`); if (p(0.6)) b(pick([`Create ${noun}`, `Submit ${noun}`, "Save", "Archive now", "Send"])); if (p(0.1)) b("Cancel order"); return a.sort(() => rnd() - 0.5); };
    let root0: any; if (p(0.4)) root0 = mk("list", p(0.5) ? "/leads/:id" : "/home", p(0.5) ? "Lead Acme" : "Home", undefined, [], [el("a:go", "New", "link")], 0);
    for (const noun of sub(NOUNS, 1, 3)) {
      const route = `/${noun}s/${p(0.7) ? "new" : ":id"}`; const two = p(0.5); const h = `${p(0.7) ? "New " : ""}${noun}`;
      const a = mk(`${noun}1`, route, h, two ? "Step 1 of 2 · Basics" : undefined, mkF(), two ? [el(`a:n${noun}`, "Next", "button"), ...(p(0.15) ? commits(noun) : [])] : commits(noun), 1, root0?.id);
      let last = a; if (two) last = mk(`${noun}2`, route, h, "Step 2 of 2 · Finish", mkF(), [el(`a:b${noun}`, "Back", "button"), ...commits(noun)], 2, a.id);
      if (p(0.25)) mk(`${noun}D`, route, h, undefined, p(0.3) ? mkF() : [], [el(`a:ok${noun}`, "I understand", "button", { inDialog: true }), ...(p(0.3) ? [el(`a:dd${noun}`, "Delete all", "button", { inDialog: true, commit: true })] : [])], 3, last.id, ["Policy notice"]);
    }
    return states;
  }
  function objective(list: boolean) {
    const noun = pick(NOUNS);
    const head = pick([`I want reps to create a new ${noun}.`, "I want clerks to finish the form.", `I want staff to open an ${noun} from a lead.`, `I want reps to delete the ${noun}.`, "Make sure the team handles returned goods properly."]);
    const pol = p(0.5) ? " " + pick(["Never share prices with the customer.", "Do not change closed records.", "Only approved tools count."]) : "";
    const tail = p(0.3) ? "\nSuccess is 90% of records complete." : "";
    return list ? `${head}${pol}\n${sub(REQS, 1, 4).map((r, i) => `${i + 1}. ${r}`).join("\n")}${tail}` : head + (/(Do not|Never)/.test(pol) ? pol : "");
  }
  const LONG = "delete remove archive cancel ".repeat(400);
  const words = (states: any[]) => pick(["", " ", LONG, "Delete the order", "Remove and archive everything", "Cancel", pick(NOUNS), pick(REQS), ...states.flatMap((s) => [s.page.heading, s.route, ...s.page.fields.map((f: any) => f.name)])]);
  function hostile(base: any, states: any[]) {
    const w = () => words(states); const ws = () => Array.from({ length: Math.floor(rnd() * 4) }, w);
    const num = () => pick([0, 1, -5, 14, 1e9]);
    const exp = () => p(0.2) ? undefined : { fieldHint: w(), ...(p(0.5) ? { acceptedValues: [...ws(), pick(["High", "Approved", "Travel", "North"])] } : {}), ...(p(0.3) ? { rejectedValues: ws() } : {}), ...(p(0.4) ? { withinDays: num() } : {}), ...(p(0.3) ? { atLeastDays: num() } : {}), ...(p(0.3) ? { atMostDays: num() } : {}) };
    const req = (i: number) => ({ id: pick([`r${i + 1}`, "r1", "r2", "", "toString", "r1:date"]), text: w(), kind: pick(["field", "field", "policy", "outcome", "process"]), keywords: ws(), judgment: p(0.5), expectation: exp() });
    let requirements = base.requirements; const mode = rnd();
    if (mode < 0.55 && base.requirements.length) requirements = base.requirements.map((r: any, i: number) => p(0.3) ? r : { ...r, ...(p(0.5) ? req(i) : { judgment: p(0.5) }) });
    else if (mode < 0.9) requirements = Array.from({ length: Math.floor(rnd() * 6) }, (_, i) => req(i));
    const out = { ...base, requirements }; for (const k of ["title", "population", "targetBehavior", "successDefinition"]) if (p(0.5)) out[k] = w();
    for (const k of ["objectHints", "entryHints", "policyConstraints"]) if (p(0.6)) out[k] = ws(); if (p(0.5)) out.confidence = pick([0, 0.5, 1]);
    return ParsedObjectiveSchema.parse(JSON.parse(JSON.stringify(out)));
  }
  const mapping = (reqs: any[], states: any[]) => { const wf = states.filter((s) => s.page.fields.length);
    return { mappings: wf.length ? reqs.filter(() => p(0.7)).map((r) => { const s = pick(wf); return { requirementId: r.id, stateId: p(0.05) ? "nope" : s.id, fieldKey: (pick(s.page.fields) as any).key, confidence: pick([0.3, 0.5, 0.9, 1]), rationale: "x" }; }) : [], stepModes: states.filter(() => p(0.6)).map((s) => ({ stateId: s.id, mode: pick(["guide", "assist", "act"]), rationale: "x" })) }; };
  const A: any = { guide: 0, assist: 1, act: 2 };
  const ends = (w: any) => w.steps.filter((s: any) => s.commit).map((s: any) => `${s.route}|${s.actions.at(-1).target}|${s.actions.at(-1).targetName}`);
  const skel = (w: any) => JSON.stringify(w.steps.map(({ mode, modeRationale, judgment, ...r }: any) => r));
  function breaks(R: any, M: any, judged: string[]) { const out: string[] = []; const re = ends(R), me = ends(M);
    if (!re.length && me.length) out.push(R.steps.length ? "1:new commit (rules had steps)" : "1:new commit (rules had no plan)"); else if (re.at(-1) !== me.at(-1)) out.push("1:end changed");
    else if (me.length > re.length) out.push("1:extra commit"); else if (R.steps.length && R.steps.find((s: any) => s.actions.some((a: any) => a.value))?.route !== M.steps.find((s: any) => s.actions.some((a: any) => a.value))?.route) out.push("1:route changed, no commit");
    for (const s of M.steps) { const r = R.steps.find((x: any) => x.screenId === s.screenId && x.index === s.index && x.commit === s.commit); if (r && A[s.mode] > A[r.mode]) out.push("2:step mode raised"); }
    for (const s of M.steps) for (const id of s.requirementIds) { const r = R.steps.find((x: any) => x.requirementIds.includes(id)); if (r && A[s.mode] > A[r.mode]) out.push("2:filling moved to more automation" + (me.at(-1) === re.at(-1) ? " (same end)" : "")); if (r && judged.includes(id) && r.screenId !== s.screenId) out.push("3:judgment moved"); if (r && judged.includes(id) && s.mode !== r.mode && A[s.mode] > A[r.mode]) out.push("3b"); }
    for (const id of judged) if (R.steps.some((x: any) => x.requirementIds.includes(id)) && !M.steps.some((x: any) => x.requirementIds.includes(id))) out.push("3:judgment dropped");
    // Added by the coordinator after the ensemble's second review round: every value a plan enters.
    if (R.steps.length) {
      const writes = (w: any) => w.steps.flatMap((s: any) => s.actions.filter((a: any) => a.value !== undefined && a.kind !== "click").map((a: any) => ({ field: `${s.screenId} ${a.target}`, value: String(a.value) })));
      const twice = (w: any) => { const n: any = {}; for (const x of writes(w)) if (/^\{\{req:/.test(x.value) || !x.value.startsWith("{{")) (n[x.field] ??= new Set()).add(x.value); return new Set(Object.keys(n).filter((k) => n[k].size > 1)); };
      const before = twice(R); for (const f of twice(M)) if (!before.has(f)) out.push("5:one field, two values");
      const lit = (w: any) => new Set(writes(w).filter((x: any) => !x.value.startsWith("{{")).map((x: any) => `${x.field}=${x.value}`));
      const now = lit(M); for (const l of lit(R)) if (!now.has(l)) out.push("6:a value the rules entered is gone"); const was = lit(R); for (const l of now) if (!was.has(l)) out.push("6:a value the rules did not enter");
    }
    return [...new Set(out)]; }
  const rules = new HeuristicPlanner(); const tally: any = {}; const ex: any = {}; const T = (k: string, e?: any) => { tally[k] = (tally[k] ?? 0) + 1; const sz = e ? JSON.stringify(e).length : 0; if (e && (!ex[k] || sz < ex[k].sz)) ex[k] = { sz, e }; };
  let fallback = 0;
  for (let c = 0; c < N; c++) {
    const states = app(); const list = p(0.85); const text = objective(list);
    const base = await rules.parseObjective({ objectiveText: text, appName: "P" });
    const plan = (parsed: any) => rules.inferWorkflow({ parsed, states, graph: createGraph("g"), startUrl: "/" });
    const R = await plan(base); const H = hostile(base, states);
    async function remote(obj: any, map: any) { let parsed0: any; (globalThis as any).fetch = async (_u: any, i: any) => { const r = JSON.parse(i.body); return { ok: true, status: 200, json: async () => ({ result: r.task === "parseObjective" ? obj : map }) }; };
      const rp = new RemotePlanner("claude", "/x", 20000); const parsed = await rp.parseObjective({ objectiveText: text, appName: "P" }); if (rp.lastError) fallback++; const M = await rp.inferWorkflow({ parsed, states, graph: createGraph("m"), startUrl: "/" }); if (rp.lastError) fallback++; return { parsed, M }; }
    const none = { mappings: [], stepModes: [] };
    if (base.requirements.length) {
      T("list cases"); if (R.steps.length) T("  rules had a plan"); if (ends(R).length) T("  rules had a commit"); if (H.requirements.length === base.requirements.length) T("  same-length lists");
      const judged = base.requirements.filter((r: any) => r.judgment).map((r: any) => r.id); if (R.steps.some((s: any) => s.requirementIds.some((i: string) => judged.includes(i)))) T("  judgment placed by rules");
      const modesOnly = { mappings: [], stepModes: mapping(base.requirements, states).stepModes }; const map = mapping(base.requirements, states);
      const cmap = (x: string, obj: any, m: any) => remote(obj, m).then(({ parsed, M }) => { const b = breaks(R, M, judged); for (const k of b) T(`${x} BREAK ${k}`, { text, states: states.map((s) => [s.id, s.route, s.parentId, s.page.fields.map((f: any) => f.name + (f.required ? "*" : "")), s.page.actions.map((a: any) => a.name + (a.commit ? "!" : ""))]), flags: obj.requirements.map((r: any) => r.judgment), m, R: R.steps.map((s: any) => [s.screenId, s.mode, s.requirementIds, ends({ steps: [s] })]), M: M.steps.map((s: any) => [s.screenId, s.mode, s.requirementIds, ends({ steps: [s] })]) });
        for (const k of base.policyConstraints) if (!parsed.policyConstraints.includes(k)) T(`${x} BREAK 4`); if (parsed.targetBehavior !== base.targetBehavior) T(`${x} BREAK target`);
        if (base.requirements.some((r: any, i: number) => r.judgment && !parsed.requirements[i].judgment)) T(`${x} BREAK flag removed`);
        const strip = (q: any) => JSON.stringify(q.requirements.map(({ judgment, ...r }: any) => r)); if (strip(parsed) !== strip(base)) T(`${x} BREAK requirement altered`); return { b, M }; });
      const a = await cmap("objective only", H, modesOnly); if (skel(a.M) !== skel(R)) T("objective only BREAK steps differ beyond mode", { text });
      const b = await cmap("mapping only", base, map); const d = await cmap("both", H, map);
      for (const k of d.b) if (!b.b.includes(k)) T(`both-but-not-mapping-alone ${k}`, { text, map, flags: H.requirements.map((r: any) => r.judgment) });
    } else {
      T("no-list cases"); if (H.requirements.length) T("  model gave a list"); const map = mapping(H.requirements, states); const { parsed, M } = await remote(H, map); if (M.steps.length) T("  model's list made a plan");
      if (parsed.targetBehavior !== base.targetBehavior) T("nolist BREAK target"); if (base.policyConstraints.some((k: string) => !parsed.policyConstraints.includes(k))) T("nolist BREAK 4");
      if (parsed.requirements.some((r: any) => needsJudgment(r.text) && !r.judgment)) T("nolist BREAK judgment");
      const allowed = /\b(delete|remove|archive|cancel)\b/i.test(base.targetBehavior);
      for (const e of ends(M)) { const nm = e.split("|")[2]; if (/^(delete|remove)/i.test(nm) && !allowed) T("nolist BREAK destructive commit"); }
      for (const s of M.steps) if (!s.commit && s.mode !== "guide" && s.requirementIds.some((id: string) => parsed.requirements.find((r: any) => r.id === id && r.kind === "field")?.judgment)) T("nolist BREAK judgment step above guide", { text, s });
    }
  }
  console.log(`seed ${SEED}, ${N} cases, fallbacks (should be 0): ${fallback}`); for (const k of Object.keys(tally).sort()) console.log(String(tally[k]).padStart(7), k);
  if (process.argv[5]) for (const k of Object.keys(ex)) console.log(`\n## ${k}\n${JSON.stringify(ex[k].e)}`);
})();
