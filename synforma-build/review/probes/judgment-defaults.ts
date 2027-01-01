const root = process.argv[2];
(async () => {
  const { HeuristicPlanner } = await import(`${root}/lib/synforma/planner/heuristic`);
  const { TARGET_APPS } = await import(`${root}/lib/synforma/targets`);
  const h = new HeuristicPlanner();
  // The same vocabulary with stems that match their inflections, to see what a repair would flag in addition.
  const WIDER = /\b(decision[- ]?makers?|economic buyers?|buyers?|stakeholders?|champions?|sponsor\w*|budget\w*|fund(?:ed|ing)?|verif\w*|review\w*|judg\w*|assess\w*|approv\w*|accura\w*|appropriate\w*|confirm\w*|authori[sz]\w*|sign(?:ed)?[- ]off|validat\w*|certif\w*|endors\w*)\b/i;
  for (const t of TARGET_APPS as any[]) {
    const p = await h.parseObjective({ objectiveText: t.objective, appName: t.name });
    console.log(`\n${t.id}:`);
    for (const r of p.requirements) console.log(`  ${r.id} ${r.judgment ? "JUDGMENT" : "routine "} ${WIDER.test(`${r.text} ${r.expectation?.fieldHint ?? ""}`) && !r.judgment ? "-> would be flagged" : "                   "} ${r.kind} | ${r.text}`);
  }
})();
