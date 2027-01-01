// What the rules enter on each default objective, and where each value comes from.
import { readFileSync } from "node:fs";
const root = process.argv[2];
const fixtures = process.argv[3];
(async () => {
  const { HeuristicPlanner } = await import(`${root}/lib/synforma/planner/heuristic`);
  const { createGraph } = await import(`${root}/lib/synforma/graph/work-graph`);
  const h = new HeuristicPlanner();
  for (const t of ["crm", "billing", "data", "erp", "assistant"]) {
    const rec = JSON.parse(readFileSync(`${fixtures}/${t}.json`, "utf8"));
    const parsed = await h.parseObjective({ objectiveText: rec.objective, appName: rec.appName });
    const wf = await h.inferWorkflow({ parsed, states: rec.states, graph: createGraph(`g_${t}`), startUrl: rec.startUrl });
    const flagged = parsed.requirements.filter((r: any) => r.judgment).map((r: any) => r.id);
    console.log(`\n=== ${t}: ${parsed.requirements.length} requirements, flagged ${flagged.join(",") || "none"}`);
    for (const r of parsed.requirements) console.log(`   ${r.id} ${r.judgment ? "J" : " "} ${r.kind.padEnd(8)} ${r.text.slice(0, 90)}`);
    const roleOf = new Map<string, any>();
    for (const s of rec.states) for (const f of s.page?.fields ?? s.fields ?? []) roleOf.set(f.key, f);
    for (const s of wf.steps) {
      const fills = s.actions.filter((a: any) => ["type", "select", "check", "fill", "choose"].includes(a.kind) || a.value !== undefined);
      console.log(`  step ${s.id} mode=${s.mode} judgment=${s.judgment ? "yes" : "no"} commit=${s.actions.some((a: any) => a.commit) ? "yes" : "no"} "${(s.title ?? "").slice(0, 60)}"`);
      for (const a of fills) {
        const f = roleOf.get(a.target);
        const v = String(a.value ?? "");
        const m = /^\{\{req:(r\d+)/.exec(v);
        const cls = m ? (flagged.includes(m[1]) ? "PERSON (flagged requirement)" : f?.options || ["combobox", "listbox", "radio", "checkbox", "switch"].includes(a.targetRole ?? f?.role) ? "requirement's own, into a CHOICE" : "requirement's own, into text") : /^\{\{field:/.test(v) ? "MADE UP (default nobody asked for)" : v === "true" ? "MADE UP (box or switch set)" : "LITERAL";
        console.log(`      ${a.kind.padEnd(7)} ${String(a.targetName ?? a.target).slice(0, 34).padEnd(34)} ${(a.targetRole ?? f?.role ?? "").padEnd(9)} ${v.slice(0, 26).padEnd(26)} ${cls}`);
      }
    }
  }
})();
