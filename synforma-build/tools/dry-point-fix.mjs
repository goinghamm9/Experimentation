import { readFileSync } from 'node:fs'
const src = readFileSync(process.argv[2], 'utf8').replace(/^export const meta/m, 'const meta')
const base = { dir: '/home/user/synforma-wt/judgment', branch: 'claude/judgment-fix', title: 'the judgment rule', doc: '/d.md', section: 'X', subject: 'S', notes: 'N', port: 3102 }
const built = { summary: 's', pushed: true, per_point: [{ point: '1', status: 'built', how: 'h', check: 'c' }], expectations_changed: [], measurements: ['m'], document_problems: [], checks_run: [], not_done: [] }
async function run(mode, args) {
  const calls = []
  const agent = async (prompt, opts) => {
    if (opts.model !== 'opus') throw new Error('model')
    if (!opts.schema.required.every((k) => k in opts.schema.properties)) throw new Error('schema ' + opts.label)
    calls.push({ label: opts.label, len: prompt.length, bad: /\[object Object\]|\bundefined\b|\bNaN\b/.test(prompt), full: /FULL browser run/.test(prompt) })
    if (opts.label.startsWith('build') || opts.label.startsWith('repair')) return mode === 'nobuild' && opts.label.startsWith('build') ? null : built
    if (mode === 'noverdict') return null
    return { summary: 'v', points_checked: [{ point: '1', holds: mode !== 'nothold', how_checked: 'h' }], expectations_judged: [{ check: 'c', justified: mode !== 'unjust', why: 'w' }], findings: mode === 'finding' ? [{ id: 'f', title: 't', severity: 'critical', demonstrated: true, evidence: 'e', suggested_fix: 'x' }] : [], measurements: [], checked_and_sound: [], checks_run: [] }
  }
  const fn = new Function('agent', 'parallel', 'log', 'phase', 'args', 'return (async () => {' + src + '\n})()')
  const out = await fn(agent, async (t) => Promise.all(t.map((x) => x())), () => {}, () => {}, args)
  return { calls, out }
}
for (const mode of ['clean', 'finding', 'nothold', 'unjust', 'nobuild', 'noverdict']) {
  const { calls, out } = await run(mode, base)
  console.log(mode.padEnd(10), '| calls', calls.map((c) => c.label + ':' + c.len).join(' '), '| repaired:', Boolean(out.repaired), '| bad:', calls.filter((c) => c.bad).map((c) => c.label).join(',') || 'none', '| full run asked of the builder:', calls[0].full)
}
const nf = await run('clean', { ...base, fullBrowserRun: false }); console.log('fullBrowserRun false -> asked:', nf.calls[0].full)
try { await run('clean', { ...base, section: undefined }) } catch (e) { console.log('missing argument refused:', e.message) }
