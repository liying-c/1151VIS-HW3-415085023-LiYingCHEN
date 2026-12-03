// 讀取 prepare_data.py 算好的 CSV。網頁端不做計算，只負責解析、格式化與交給 D3 繪圖。
// 不依賴 Vue / D3，tests/check_metrics.mjs 也直接使用。

export const QUARTERS = ['2025Q1', '2025Q2', '2025Q3', '2025Q4', '2026Q1', '2026Q2', '2026Q3']

// 保留原圖 R/C 為主指標；輔助費用占比 = 100 / 主指標。
export const METRICS = {
  orig: {
    key: 'orig',
    label: '每 1 美元費用的營收（原圖指標）',
    short: '營收 ÷ 費用（主指標）',
    unit: '倍',
    value: (r) => r.revenuePer1,
    diff: (p) => p.origDiff,
    fmt: (v) => `${v.toFixed(2)}x`,
    ref: 1,
    refLabel: '1x：營收等於此項費用',
    question: '每 1 美元算力與基礎設施費用對應多少營收？數值越高，營收相對於此項費用越多。',
    diffText: (d) => `每 1 美元費用對應的營收${d >= 0 ? '增加' : '減少'} ${Math.abs(d).toFixed(2)} 美元`,
  },
  cost: {
    key: 'cost',
    label: '每 100 美元營收的費用',
    short: '費用 ÷ 營收 × 100（輔助）',
    unit: '美元',
    value: (r) => r.costPer100,
    diff: (p) => p.costDiff,
    fmt: (v) => v.toFixed(1),
    ref: 100,
    refLabel: '100 美元：此項費用等於當季營收',
    question: '每 100 美元營收對應多少算力與基礎設施費用？數值越低，費用占比越低。',
    diffText: (d) => `${d >= 0 ? '增加' : '減少'} ${Math.abs(d).toFixed(1)} 美元（${Math.abs(d).toFixed(1)} 個百分點）`,
  },
}

function parseCsv(text, required) {
  const [header, ...lines] = text.trim().split(/\r?\n/)
  const cols = header.split(',')
  for (const c of required) if (!cols.includes(c)) throw new Error(`CSV 缺少欄位 ${c}`)
  return lines.map((line) => Object.fromEntries(line.split(',').map((v, i) => [cols[i], v])))
}

// data/calculated.csv → 每季一列
export function parseCalculated(text) {
  const rows = parseCsv(text, ['quarter', 'revenue_usd_millions', 'compute_infrastructure_usd_millions',
    'expense_per_100_revenue', 'revenue_per_1_expense']).map((d) => ({
    quarter: d.quarter,
    label: `${d.quarter.slice(0, 4)} ${d.quarter.slice(4)}`,
    revenue: Number(d.revenue_usd_millions),
    expense: Number(d.compute_infrastructure_usd_millions),
    costPer100: Number(d.expense_per_100_revenue),
    revenuePer1: Number(d.revenue_per_1_expense),
  }))
  if (rows.map((r) => r.quarter).join() !== QUARTERS.join()) throw new Error('七季資料必須完整且依時間排序')
  return rows
}

// data/pairs.csv → 以「from,to」為鍵的兩季比較
export function parsePairs(text) {
  const pairs = new Map()
  for (const d of parseCsv(text, ['from_quarter', 'to_quarter', 'revenue_growth_pct', 'expense_growth_pct',
    'expense_per_100_revenue_from', 'expense_per_100_revenue_to', 'expense_per_100_revenue_diff',
    'revenue_per_1_expense_diff', 'revenue_per_1_expense_factor', 'revenue_per_1_expense_growth_pct'])) {
    pairs.set(`${d.from_quarter},${d.to_quarter}`, {
      revenueGrowth: Number(d.revenue_growth_pct),
      expenseGrowth: Number(d.expense_growth_pct),
      costA: Number(d.expense_per_100_revenue_from),
      costB: Number(d.expense_per_100_revenue_to),
      costDiff: Number(d.expense_per_100_revenue_diff),
      origDiff: Number(d.revenue_per_1_expense_diff),
      origFactor: Number(d.revenue_per_1_expense_factor),
      origGrowth: Number(d.revenue_per_1_expense_growth_pct),
    })
  }
  return pairs
}

// 取出較早季 qa 與較晚季 qb 的比較結果（皆由 Python 預先算好）
export function compare(rows, pairs, qa, qb) {
  const p = pairs.get(`${qa},${qb}`)
  if (!p) throw new Error(`pairs.csv 沒有 ${qa} → ${qb}`)
  return { ...p, a: rows.find((r) => r.quarter === qa), b: rows.find((r) => r.quarter === qb) }
}
