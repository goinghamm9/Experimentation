// Runs a stage script with stub agents, with and without stopAfterAttack, and compares the calls before the stop.
import { readFileSync } from 'node:fs'
import { createHash } from 'node:crypto'
const src = readFileSync(process.argv[2], 'utf8').replace(/^export const meta/m, 'const meta')
const stub = (label) => {
  if (label.startsWith('build') || label.startsWith('record')) return { summary: 's', pushed: true, files: [], per_section: [], decisions: ['d'], brief_problems: [], behaviour_changes: ['b'], measurements: ['m'], specs_changed_by_design: [], checks_run: [], not_done: [], risks: [], notes_for_next_stage: 'n' }
  if (label.startsWith('prepare')) return { clean: true, build_exit: 0, note: '' }
  if (label.startsWith('attack')) return { lens: 'x', findings: [{ id: 'f1', title: 't', severity: 'critical', demonstrated: true, cause: 'c', where: 'w', evidence: 'e', suggested_fix: 'f' }], too_strict: [], checked_and_sound: [], spec_gaps: ['g'], brief_unclear: ['u'] }
  if (label.startsWith('fix')) return { summary: 'fixed', pushed: true, causes: [], per_finding: [], gaps_closed: [], brief_changes_needed: [], behaviour_changes: [], checks_run: [], not_done: [] }
  throw new Error('no stub for ' + label)
}
async function run(args) {
  const calls = []
  const agent = async (prompt, opts) => { calls.push({ label: opts.label, hash: createHash('sha256').update(prompt + JSON.stringify(opts)).digest('hex').slice(0, 10), bad: /\[object Object\]|\bundefined\b|\bNaN\b/.test(prompt), stopWord: /stopAfterAttack|STOP_AFTER_ATTACK/.test(prompt) }); return stub(opts.label) }
  const parallel = async (thunks) => Promise.all(thunks.map((t) => t().catch((e) => { console.log('THUNK ERROR', e.message); return null })))
  const fn = new Function('agent', 'parallel', 'log', 'phase', 'args', 'return (async () => {' + src + '\n})()')
  const out = await fn(agent, parallel, () => {}, () => {}, args)
  return { calls, out }
}
const full = await run({ notes: 'N' }), stopped = await run({ notes: 'N', stopAfterAttack: true })
const last = stopped.out.rounds.at(-1)
console.log(process.argv[2].split('/').pop().padEnd(26), '| full', full.calls.length, 'calls | stopped', stopped.calls.length, '| same prompts before the stop:', stopped.calls.every((c, i) => c.hash === full.calls[i].hash), '| stopped after:', stopped.calls.at(-1).label, '| note:', Boolean(last && last.note), '| unclear kept:', JSON.stringify(last?.found?.brief_unclear), '| bad text:', full.calls.filter((c) => c.bad).map((c) => c.label).join(',') || 'none', '| flag in a prompt:', full.calls.some((c) => c.stopWord))
