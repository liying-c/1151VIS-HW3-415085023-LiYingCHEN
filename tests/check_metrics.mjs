// 驗證網頁讀到的 CSV（由 prepare_data.py 產生）與預期數值一致。執行：npm run check
import { readFileSync } from 'node:fs'
import { parseCalculated, parsePairs, METRICS, compare, QUARTERS } from '../src/metrics.js'

const read = (name) => readFileSync(new URL(`../data/${name}`, import.meta.url), 'utf8')
const rows = parseCalculated(read('calculated.csv'))
const pairs = parsePairs(read('pairs.csv'))
let failed = 0
function check(name, actual, expected) {
  const ok = actual === expected
  if (!ok) failed++
  console.log(`${ok ? 'ok  ' : 'FAIL'} ${name}: ${actual}${ok ? '' : ` (expected ${expected})`}`)
}

check('七季費用占比', rows.map((r) => METRICS.cost.value(r).toFixed(1)).join(' '),
  '251.1 176.6 148.1 144.4 71.6 48.1 58.2')
check('七季主指標', rows.map((r) => METRICS.orig.value(r).toFixed(2)).join(' '),
  '0.40 0.57 0.68 0.69 1.40 2.08 1.72')
check('七季兩指標乘積為 100', rows.every((r) => Math.abs(r.costPer100 * r.revenuePer1 - 100) < 1e-9), true)
check('比值與原始金額一致', rows.every((r) => Math.abs(r.costPer100 - r.expense / r.revenue * 100) < 1e-9), true)
check('兩季比較共 21 對', pairs.size, (QUARTERS.length * (QUARTERS.length - 1)) / 2)

const c = compare(rows, pairs, '2026Q2', '2026Q3')
check('Q2→Q3 費用占比差', c.costDiff.toFixed(1), '10.1')
check('Q2→Q3 營收季增率', c.revenueGrowth.toFixed(1), '46.7')
check('Q2→Q3 費用季增率', c.expenseGrowth.toFixed(1), '77.5')
check('Q2→Q3 主指標差', c.origDiff.toFixed(2), '-0.36')
check('Q2→Q3 主指標成長率', c.origGrowth.toFixed(1), '-17.3')
check('首尾主指標變為幾倍', compare(rows, pairs, '2025Q1', '2026Q3').origFactor.toFixed(1), '4.3')
check('各比較對：比值變化倍數由營收與費用成長共同決定', [...pairs.values()].every((p) =>
  Math.abs(p.origFactor - (1 + p.revenueGrowth / 100) / (1 + p.expenseGrowth / 100)) < 1e-9), true)
check('各比較對：比值成長率與倍數一致', [...pairs.values()].every((p) =>
  Math.abs(p.origGrowth - (p.origFactor - 1) * 100) < 1e-9), true)
check('首尾費用占比差', compare(rows, pairs, '2025Q1', '2026Q3').costDiff.toFixed(1), '-192.9')

if (failed) { console.error(`${failed} check(s) failed`); process.exit(1) }
console.log('All checks passed.')
