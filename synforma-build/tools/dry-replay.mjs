// Replays a workflow's journal through two versions of its script and says which agent prompts differ.
import { readFileSync } from 'node:fs'
import { createHash } from 'node:crypto'
const [journal, before, after, argsFile] = process.argv.slice(2)
const rows = readFileSync(journal, 'utf8').split('\n').filter(Boolean).map((l) => JSON.parse(l))
const labelOf = new Map(rows.filter((r) => r.type === 'started').map((r) => [r.key, r.label]))
const results = new Map()
for (const r of rows) if (r.type === 'result') results.set(labelOf.get(r.key), typeof r.result === 'string' ? (() => { try { return JSON.parse(r.result) } catch { return r.result } })() : r.result)
const args = JSON.parse(readFileSync(argsFile, 'utf8'))
async function run(file) {
  const src = readFileSync(file, 'utf8').replace(/^export const meta/m, 'const meta')
  const calls = []
  const agent = async (prompt, opts) => {
    const have = results.has(opts.label)
    calls.push({ label: opts.label, hash: createHash('sha256').update(prompt + JSON.stringify(opts)).digest('hex').slice(0, 12), len: prompt.length, have })
    if (!have) throw new Error('STOP_AT ' + opts.label)
    return results.get(opts.label)
  }
  const parallel = async (thunks) => Promise.all(thunks.map((t) => t().catch((e) => { if (String(e.message).startsWith('STOP_AT')) throw e; return null })))
  const fn = new Function('agent', 'parallel', 'log', 'phase', 'args', 'return (async () => {' + src + '\n})()')
  try { await fn(agent, parallel, () => {}, () => {}, args) } catch (e) { if (!String(e.message).startsWith('STOP_AT')) throw e }
  return calls
}
const a = await run(before), b = await run(after)
console.log('calls before', a.length, 'after', b.length)
for (let i = 0; i < Math.max(a.length, b.length); i++) {
  const x = a[i], y = b[i]
  console.log(String(i).padStart(2), (y?.label ?? x?.label).padEnd(30), x?.hash, y?.hash, x && y && x.hash === y.hash && x.label === y.label ? 'same' : 'CHANGED', y?.have ? 'has a result' : 'NOT FINISHED', y ? y.len : '')
}
