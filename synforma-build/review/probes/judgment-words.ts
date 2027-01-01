const root = process.argv[2];
(async () => {
  const { needsJudgment, HeuristicPlanner } = await import(`${root}/lib/synforma/planner/heuristic`);
  const { TARGETS } = await import(`${root}/lib/synforma/targets`).catch(() => ({ TARGETS: null }));
  const words = ["Approved by", "Approved by a director", "A named approver", "Approver", "Approval recorded", "Approve the request", "Reviewed by legal", "A reviewer assigned", "Reviewer", "Review completed", "Manager's judgment", "Judgement of fit", "Assessment of risk", "Risk assessed", "Assess the risk", "Confirmed with the customer", "Confirm the address", "Confirmation number", "Verified by finance", "Verification done", "Authorised by", "Signed off by the lead", "Sign-off", "Decision maker", "Decision-makers named", "The decision owner", "Who decides", "Budget owner", "Budgeted amount", "Funded", "Funding stage", "Sponsored by", "Sponsor", "Accuracy checked", "Accurate figures", "Appropriately classified", "Validated by QA", "Certified by", "Endorsed by", "Owner", "Assigned to", "Priority", "Severity", "Reason for refund", "Business justification", "Justification", "Risk level", "Eligibility", "Exception granted", "Discount"];
  for (const w of words) console.log((needsJudgment(w) ? "JUDGMENT " : "routine  ") + w);
  const h = new HeuristicPlanner();
  if (TARGETS) for (const t of (Array.isArray(TARGETS) ? TARGETS : Object.values(TARGETS)) as any[]) {
    const text = t.defaultObjective ?? t.objective ?? t.objectiveText;
    if (!text) continue;
    const p = await h.parseObjective({ objectiveText: text, appName: t.name ?? "App" });
    console.log(`\n${t.id ?? t.name}: ` + p.requirements.map((r: any) => `${r.id}${r.judgment ? "(J)" : ""} ${r.text}`).join(" | "));
  }
})();
