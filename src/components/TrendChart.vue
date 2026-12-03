<script setup>
// 圖 1：七季比值折線。點選資料點即可指定要比較的兩季。
import { ref, watch, onMounted } from 'vue'
import * as d3 from 'd3'
import { showTip, moveTip, hideTip } from '../tooltip.js'

const props = defineProps({
  rows: Array,
  metric: Object,
  pair: Array,          // [較早的季, 較晚的季]
})
const emit = defineEmits(['pick'])
const el = ref(null)

const W = 900, H = 420
const M = { top: 28, right: 30, bottom: 48, left: 56 }

function draw() {
  const { rows, metric, pair } = props
  const values = rows.map(metric.value)
  const svg = d3.select(el.value).selectAll('svg').data([0]).join('svg')
    .attr('viewBox', `0 0 ${W} ${H}`)
    .attr('role', 'img')
    .attr('aria-label', `${metric.label}，2025 Q1 到 2026 Q3`)
  svg.selectAll('*').remove()

  // 與金額圖對齊季度；選取用外框，保留資料本身的編碼。
  const band = d3.scaleBand(rows.map((r) => r.quarter), [M.left, W - M.right]).padding(0.28)
  const x = (q) => band(q) + band.bandwidth() / 2
  const yMax = metric.key === 'cost' ? 280 : Math.ceil(d3.max(values) * 1.15 * 2) / 2
  const y = d3.scaleLinear([0, yMax], [H - M.bottom, M.top]).nice()

  svg.append('g').attr('class', 'grid')
    .attr('transform', `translate(${M.left},0)`)
    .call(d3.axisLeft(y).ticks(6).tickSize(-(W - M.left - M.right)).tickFormat(''))
  svg.append('g').attr('class', 'axis')
    .attr('transform', `translate(${M.left},0)`)
    .call(d3.axisLeft(y).ticks(6).tickFormat(metric.key === 'cost' ? d3.format('d') : (d) => `${d}x`))
  svg.append('g').attr('class', 'axis')
    .attr('transform', `translate(0,${H - M.bottom})`)
    .call(d3.axisBottom(band).tickFormat((q) => rows.find((r) => r.quarter === q).label))
  svg.append('text').attr('class', 'axis-label').attr('x', M.left).attr('y', M.top - 12)
    .text(metric.unit === '美元' ? '美元（每 100 美元營收）' : '倍（每 1 美元費用）')

  // 參考線
  svg.append('line').attr('class', 'ref-line')
    .attr('x1', M.left).attr('x2', W - M.right).attr('y1', y(metric.ref)).attr('y2', y(metric.ref))
  svg.append('text').attr('class', 'axis-label').attr('x', W - M.right).attr('y', y(metric.ref) - 6)
    .attr('text-anchor', 'end').text(metric.refLabel)

  // 折線
  const line = d3.line().x((r) => x(r.quarter)).y((r) => y(metric.value(r)))
  svg.append('path').attr('class', 'trend-line').attr('d', line(rows))

  // 只標示選取的兩季；首尾比較時不把中間各季也標成選取。
  svg.append('g').selectAll('rect').data(pair).join('rect')
    .attr('class', 'selection-band')
    .attr('x', (q) => band(q) - 6).attr('width', band.bandwidth() + 12)
    .attr('y', M.top).attr('height', H - M.bottom - M.top)
  svg.selectAll('.axis .tick text').classed('selected-label', (q) => pair.includes(q))

  // 資料點與標值
  const pts = svg.append('g').selectAll('g').data(rows).join('g')
    .attr('transform', (r) => `translate(${x(r.quarter)},${y(metric.value(r))})`)
    .attr('class', (r) => `pt${pair.includes(r.quarter) ? ' on' : ''}`)
    .style('cursor', 'pointer')
    .on('click', (_, r) => emit('pick', r.quarter))
    .on('mouseenter', (event, r) => showTip(event,
      `<strong>${r.label}</strong><br>` +
      `營收 ${d3.format(',')(r.revenue)} 百萬美元<br>` +
      `算力與基礎設施費用 ${d3.format(',')(r.expense)} 百萬美元<br>` +
      `每 100 美元營收的費用 ${r.costPer100.toFixed(1)} 美元<br>` +
      `每 1 美元費用的營收 ${r.revenuePer1.toFixed(2)}x<br>` +
      `<span class="tip-muted">點一下設為比較季</span>`))
    .on('mousemove', moveTip)
    .on('mouseleave', hideTip)
  pts.append('circle').attr('r', 14).attr('fill', 'transparent')
  pts.filter((r) => pair.includes(r.quarter)).append('circle')
    .attr('class', 'selection-ring').attr('r', 10)
  pts.append('circle').attr('class', 'dot').attr('r', (r) => (pair.includes(r.quarter) ? 7 : 5.5))
  pts.append('text').attr('class', 'pt-label').attr('text-anchor', 'middle')
    .attr('y', (r, i) => {
      // 標值放在離折線較遠的一側
      const prev = values[i - 1] ?? values[i], next = values[i + 1] ?? values[i]
      return values[i] < Math.min(prev, next) ? 22 : -13
    })
    .text((r) => metric.fmt(metric.value(r)))
}

onMounted(draw)
watch(() => [props.metric, props.pair, props.rows], draw, { deep: true })
</script>

<template>
  <div class="chart" ref="el"></div>
</template>
