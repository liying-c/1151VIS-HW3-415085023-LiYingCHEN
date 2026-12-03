<script setup>
import { ref, computed, watch } from 'vue'
import calculatedCsv from '../data/calculated.csv?raw'
import pairsCsv from '../data/pairs.csv?raw'
import originalChart from '../assets/original_anthropic_chart.jpg'
import { parseCalculated, parsePairs, METRICS, QUARTERS, compare } from './metrics.js'
import { tip, hideTip } from './tooltip.js'
import TrendChart from './components/TrendChart.vue'
import AmountChart from './components/AmountChart.vue'

// 所有數值由 prepare_data.py 預先算好，這裡只讀取
const rows = parseCalculated(calculatedCsv)
const pairs = parsePairs(pairsCsv)
const fullPeriod = compare(rows, pairs, QUARTERS[0], QUARTERS.at(-1))
const latest = compare(rows, pairs, QUARTERS.at(-2), QUARTERS.at(-1))
const fmt = (n) => n.toLocaleString('en-US')
const pct = (v) => `${v >= 0 ? '+' : ''}${v.toFixed(1)}%`

// ---------- 狀態（同步到網址） ----------
const params = new URLSearchParams(location.search)
const metricKey = ref(Object.hasOwn(METRICS, params.get('m')) ? params.get('m') : 'orig')
const initPair = (params.get('q') || '').split(',').filter((q) => QUARTERS.includes(q))
const pair = ref(initPair.length === 2 && initPair[0] !== initPair[1]
  ? [...initPair].sort() : [QUARTERS[0], QUARTERS.at(-1)])
const scale = ref(params.get('scale') === 'log' ? 'log' : 'linear')
const showOriginal = ref(params.get('orig') === '1')
const lastPicked = ref(pair.value[1])

const metric = computed(() => METRICS[metricKey.value])
const cmp = computed(() => compare(rows, pairs, pair.value[0], pair.value[1]))

watch([metricKey, pair, scale, showOriginal], () => {
  hideTip()
  const p = new URLSearchParams({ m: metricKey.value, q: pair.value.join(',') })
  if (scale.value === 'log') p.set('scale', 'log')
  if (showOriginal.value) p.set('orig', '1')
  history.replaceState(null, '', `?${p}`)
})

// 點選一季：與上一次點的季組成新的比較對
function pick(q) {
  if (q === lastPicked.value) return
  pair.value = [lastPicked.value, q].sort()
  lastPicked.value = q
}
function setPair(a, b) {
  pair.value = [a, b].sort()
  lastPicked.value = b
}
function setFrom(event) { setPair(event.target.value, pair.value[1]) }
function setTo(event) { setPair(pair.value[0], event.target.value) }

const label = (q) => rows.find((r) => r.quarter === q).label

// 比較結論句
const verdict = computed(() => {
  const c = cmp.value
  const relation = c.revenueGrowth > c.expenseGrowth ? '營收成長快於費用'
    : c.revenueGrowth < c.expenseGrowth ? '費用成長快於營收' : '兩者成長率相同'
  const amounts = `${c.a.label} → ${c.b.label}：營收 ${pct(c.revenueGrowth)}、費用 ${pct(c.expenseGrowth)}，${relation}。`
  return metricKey.value === 'orig'
    ? amounts + `每 1 美元費用對應的營收由 ${c.a.revenuePer1.toFixed(2)} 變為 ${c.b.revenuePer1.toFixed(2)} 美元，比值變化 ${pct(c.origGrowth)}。`
    : amounts + `換成輔助角度，每 100 美元營收對應的費用由 ${c.costA.toFixed(1)} 變為 ${c.costB.toFixed(1)} 美元，${METRICS.cost.diffText(c.costDiff)}。`
})
</script>

<template>
  <main>
    <header>
      <h1>每 1 美元算力費用，Anthropic 對應多少營收？</h1>
      <p>1151VIS HW3 · 新聞視覺化改圖 · 資料：Anthropic S-1/A（2026-11-02）第 161 頁，2025 Q1–2026 Q3，未經查核的季度數據</p>
      <p class="meta">沿用原圖的「營收 ÷ 算力與基礎設施費用」，同時看長期改善、近期回落，以及營收與費用各自的變化。</p>
      <dl class="story-summary" aria-label="全期與近期比較摘要">
        <div>
          <dt>首尾：{{ fullPeriod.a.label }} → {{ fullPeriod.b.label }}</dt>
          <dd>{{ METRICS.orig.fmt(fullPeriod.a.revenuePer1) }} → {{ METRICS.orig.fmt(fullPeriod.b.revenuePer1) }}</dd>
          <dd class="summary-detail">期末比值是期初的 {{ fullPeriod.origFactor.toFixed(1) }} 倍</dd>
        </div>
        <div>
          <dt>最新兩季：{{ latest.a.label }} → {{ latest.b.label }}</dt>
          <dd>{{ METRICS.orig.fmt(latest.a.revenuePer1) }} → {{ METRICS.orig.fmt(latest.b.revenuePer1) }}</dd>
          <dd class="summary-detail">比值變化 {{ pct(latest.origGrowth) }}</dd>
        </div>
      </dl>
    </header>

    <figure>
      <div class="view-tools">
        <button class="secondary" :aria-expanded="showOriginal" aria-controls="original-chart" @click="showOriginal = !showOriginal">
          {{ showOriginal ? '收起原圖' : '顯示新聞引用的原圖' }}
        </button>
        <span class="view-hint">TechCrunch 2026-11-03 引用的 Anthropic 招股書圖表</span>
      </div>
      <div v-if="showOriginal" id="original-chart">
        <img class="original" :src="originalChart"
             alt="Anthropic 招股書原圖：灰柱為營收、橘柱為算力與基礎設施費用、黑線為營收除以費用的倍數">
        <div class="original-caption">
          <p><strong>原圖已有金額與比值。</strong>但金額柱與倍數折線共用畫面，沒有各自的刻度軸，需要讀標籤才能確認單位與數值。</p>
          <p>「4.3x」強調首尾改善；原圖也畫出末季從 2.08x 降到 1.72x。本作業保留這兩個事實，補上各自的比較區間與成長率。</p>
        </div>
      </div>
    </figure>

    <section class="panel rationale" aria-labelledby="rationale-title">
      <h2 id="rationale-title">為什麼重畫這張圖？</h2>
      <p>原圖想傳達：<strong>每美元費用對應的營收，已升至期初約 4.3 倍。</strong>本作業保留這個核心問題與完整七季資料，補充指標意義、近期變化和金額對照，讓「改善了多少、如何變動」更容易核對。</p>
      <ol>
        <li><strong>說清楚「效率」量到的是什麼。</strong>原圖把比值改善稱為 compute efficiency gain；但營收／費用是財務比值，不能單獨證明每次運算更省。保留指標並列出營收、費用成長率，才能看出比值上升是營收成長較快，或費用減少。</li>
        <li><strong>把長期改善與近期回落一起呈現。</strong>原圖的 4.3 倍是首尾摘要，不代表每季持續上升。頁首先並列全期與最新兩季，圖表預設對照首尾，再讓讀者切換區間；不用記住上一個畫面，也能看見兩個結論同時成立。</li>
        <li><strong>把不同單位分開，保留連動對照。</strong>原圖已有金額與比值，但金額柱與倍數折線的高度不能直接互相比較。拆成各有尺度的兩圖，再用相同季度外框連動，讓讀者從比值變化追查營收與費用。</li>
      </ol>
      <p class="auxiliary-note">「費用 ÷ 營收 × 100」保留為輔助切換，供想看費用占比的讀者使用；預設分析仍以原圖指標為主。</p>
    </section>

    <!-- 控制列 -->
    <section class="controls" aria-label="控制列">
      <div class="control-group">
        <span class="control-label">指標</span>
        <div class="seg">
          <button v-for="m in METRICS" :key="m.key" :class="{ on: metricKey === m.key }"
                  :aria-pressed="metricKey === m.key" @click="metricKey = m.key">{{ m.short }}</button>
        </div>
      </div>
      <div class="control-group">
        <span class="control-label">比較</span>
        <select :value="pair[0]" @change="setFrom" aria-label="較早的季">
          <option v-for="q in QUARTERS" :key="q" :value="q" :disabled="q >= pair[1]">{{ label(q) }}</option>
        </select>
        <span class="control-readout">→</span>
        <select :value="pair[1]" @change="setTo" aria-label="較晚的季">
          <option v-for="q in QUARTERS" :key="q" :value="q" :disabled="q <= pair[0]">{{ label(q) }}</option>
        </select>
        <button class="secondary" @click="setPair('2026Q2', '2026Q3')">最新兩季</button>
        <button class="secondary" @click="setPair('2025Q1', '2026Q3')">首尾</button>
      </div>
      <p class="selection-hint">外框標示比較的兩季。下次點圖表或資料列，會與 {{ label(lastPicked) }} 比較；也可直接使用選單。</p>
    </section>

    <figure>
      <h2>圖 1　{{ metric.label }}<span class="hint">點資料點選擇比較的兩季；滑過看金額</span></h2>
      <p class="desc">{{ metric.question }}　<strong class="focus-text">{{ cmp.a.label }} → {{ cmp.b.label }}：{{ metric.diffText(metric.diff(cmp)) }}</strong></p>
      <TrendChart :rows="rows" :metric="metric" :pair="pair" @pick="pick" />
      <figcaption class="design-note">季度有先後順序，因此用折線看趨勢；保留零起點與「營收等於此項費用」的參考線，讓變化幅度有比較基準。兩圖用相同外框標示選取季度，方便對照；外框也讓營收與費用的顏色保持原意。</figcaption>
    </figure>

    <section class="panel compare" aria-live="polite">
      <h2>兩季比較</h2>
      <p class="verdict">{{ verdict }}</p>
      <div class="table-wrap"><table>
        <thead>
          <tr><th>指標</th><th class="num">{{ cmp.a.label }}</th><th class="num">{{ cmp.b.label }}</th><th class="num">變化</th></tr>
        </thead>
        <tbody>
          <tr><td>營收 ÷ 費用（倍，主指標）</td><td class="num">{{ METRICS.orig.fmt(cmp.a.revenuePer1) }}</td><td class="num">{{ METRICS.orig.fmt(cmp.b.revenuePer1) }}</td><td class="num">{{ cmp.origDiff >= 0 ? '+' : '' }}{{ cmp.origDiff.toFixed(2) }}x（{{ pct(cmp.origGrowth) }}）</td></tr>
          <tr><td>營收（百萬美元）</td><td class="num">{{ fmt(cmp.a.revenue) }}</td><td class="num">{{ fmt(cmp.b.revenue) }}</td><td class="num">{{ pct(cmp.revenueGrowth) }}</td></tr>
          <tr><td>算力與基礎設施費用（百萬美元）</td><td class="num">{{ fmt(cmp.a.expense) }}</td><td class="num">{{ fmt(cmp.b.expense) }}</td><td class="num">{{ pct(cmp.expenseGrowth) }}</td></tr>
          <tr v-if="metricKey === 'cost'"><td>費用占營收比（輔助）</td><td class="num">{{ cmp.costA.toFixed(1) }}%</td><td class="num">{{ cmp.costB.toFixed(1) }}%</td><td class="num">{{ cmp.costDiff >= 0 ? '+' : '' }}{{ cmp.costDiff.toFixed(1) }} 個百分點</td></tr>
        </tbody>
      </table></div>
    </section>

    <figure>
      <h2>圖 2　各季營收與算力費用<span class="hint">選取的兩季加上數值</span></h2>
      <div class="view-tools">
        <div class="seg">
          <button :class="{ on: scale === 'linear' }" :aria-pressed="scale === 'linear'" @click="scale = 'linear'">線性尺度</button>
          <button :class="{ on: scale === 'log' }" :aria-pressed="scale === 'log'" @click="scale = 'log'">對數尺度</button>
        </div>
        <span class="legend"><span class="swatch revenue"></span>營收</span>
        <span class="legend"><span class="swatch expense"></span>算力與基礎設施費用</span>
        <span class="view-hint">{{ scale === 'log'
          ? '對數點圖：以點的位置讀值，相同的垂直距離代表相同倍數；對數軸不含零。每季左點為營收、右點為費用。'
          : '線性長條圖：從零開始，以柱長比較金額。每季左柱為營收、右柱為費用。' }}</span>
      </div>
      <AmountChart :rows="rows" :pair="pair" :scale="scale" @pick="pick" />
      <figcaption class="design-note">{{ scale === 'log'
        ? '為什麼改用點？對數尺度能展開早期較小的金額，但沒有零起點，柱長也不再與金額成正比。因此只用點的位置表示數值，避免把兩倍高誤讀成兩倍金額；比較絕對金額時可切回線性尺度。'
        : '為什麼用並列柱？營收與費用不是同一總量的兩個組成部分；並列、共用零起點，才能直接比較兩者大小。早期金額被後期大值壓縮時，可切換對數點圖查看。' }}</figcaption>
    </figure>

    <details class="panel">
      <summary>資料表（百萬美元）</summary>
      <div class="table-wrap"><table>
        <thead>
          <tr><th>季度</th><th class="num">營收</th><th class="num">算力與基礎設施費用</th><th class="num">每 1 美元費用的營收</th><th class="num">每 100 美元營收的費用（輔助）</th></tr>
        </thead>
        <tbody>
          <tr v-for="r in rows" :key="r.quarter" :class="{ selected: pair.includes(r.quarter) }" @click="pick(r.quarter)">
            <td>{{ r.label }}</td>
            <td class="num">{{ fmt(r.revenue) }}</td>
            <td class="num">{{ fmt(r.expense) }}</td>
            <td class="num">{{ METRICS.orig.fmt(METRICS.orig.value(r)) }}</td>
            <td class="num">{{ METRICS.cost.fmt(METRICS.cost.value(r)) }}</td>
          </tr>
        </tbody>
      </table></div>
    </details>

    <section class="panel">
      <h2>解讀範圍</h2>
      <ul class="tips">
        <li>費用為公司層級的<strong>算力與基礎設施費用</strong>，涵蓋研發、模型開發、客戶服務、內部使用與相關折舊（招股書第 147–148 頁），不等於單次推論成本或現金支出。</li>
        <li>營收／費用同時受分子與分母影響；單看這個比值，無法區分技術效率、定價、業務組合等因素的影響。</li>
        <li>主指標的 1x 參考線（輔助指標為 100 美元）只比較此項費用與營收，不是公司整體損益兩平線。</li>
        <li>所有比值與成長率以未四捨五入的金額計算；主指標顯示兩位小數，費用占比與成長率顯示一位。</li>
      </ul>
    </section>

    <footer>
      資料來源：
      <a href="https://techcrunch.com/2026/11/03/anthropic-is-still-grappling-with-the-economics-of-compute/">TechCrunch, 2026-11-03</a> ·
      <a href="https://www.sec.gov/Archives/edgar/data/2130357/000162828026068676/anthropicpbc-sx1ax1.htm">Anthropic S-1/A, 2026-11-02</a>。
      原圖著作權屬 Anthropic，僅供本作業評論比較；重畫圖與分析為本作業製作。
    </footer>

    <div v-if="tip.show" class="tooltip" :style="{ left: tip.x + 'px', top: tip.y + 'px' }" v-html="tip.html"></div>
  </main>
</template>
