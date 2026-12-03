<script setup>
// 圖 2：線性尺度以零起點柱長比較金額；對數尺度以點的位置比較倍數。
import { ref, watch, onMounted } from 'vue'
import * as d3 from 'd3'
import { showTip, moveTip, hideTip } from '../tooltip.js'

const props = defineProps({
  rows: Array,
  pair: Array,
  scale: String,        // 'linear' | 'log'
})
const emit = defineEmits(['pick'])
const el = ref(null)

const W = 900, H = 380
const M = { top: 28, right: 30, bottom: 48, left: 56 }
const SERIES = [
  { key: 'revenue', name: '營收', cls: 'bar-revenue' },
  { key: 'expense', name: '算力與基礎設施費用', cls: 'bar-expense' },
]

function draw() {
  const { rows, pair, scale } = props
  const svg = d3.select(el.value).selectAll('svg').data([0]).join('svg')
    .attr('viewBox', `0 0 ${W} ${H}`)
    .attr('role', 'img')
    .attr('aria-label', `各季營收與算力費用金額，${scale === 'log' ? '對數點圖' : '線性長條圖'}`)
  svg.selectAll('*').remove()

  const x0 = d3.scaleBand(rows.map((r) => r.quarter), [M.left, W - M.right]).padding(0.28)
  const x1 = d3.scaleBand(SERIES.map((s) => s.key), [0, x0.bandwidth()]).padding(0.08)
  const max = d3.max(rows, (r) => Math.max(r.revenue, r.expense)) / 1000
  const y = scale === 'log'
    ? d3.scaleLog([0.3, 20], [H - M.bottom, M.top])
    : d3.scaleLinear([0, Math.max(20, max)], [H - M.bottom, M.top]).nice()
  const base = y.range()[0]

  const ticks = scale === 'log' ? [0.3, 1, 3, 10, 20] : y.ticks(5)
  svg.append('g').attr('class', 'grid').attr('transform', `translate(${M.left},0)`)
    .call(d3.axisLeft(y).tickValues(ticks).tickSize(-(W - M.left - M.right)).tickFormat(''))
  svg.append('g').attr('class', 'axis').attr('transform', `translate(${M.left},0)`)
    .call(d3.axisLeft(y).tickValues(ticks).tickFormat(d3.format('~g')))
  svg.append('g').attr('class', 'axis').attr('transform', `translate(0,${H - M.bottom})`)
    .call(d3.axisBottom(x0).tickFormat((q) => rows.find((r) => r.quarter === q).label))
  svg.append('text').attr('class', 'axis-label').attr('x', M.left).attr('y', M.top - 12)
    .text(scale === 'log' ? '十億美元（對數尺度）' : '十億美元')

  svg.selectAll('.axis .tick text').classed('selected-label', (q) => pair.includes(q))

  const groups = svg.append('g').selectAll('g').data(rows).join('g')
    .attr('transform', (r) => `translate(${x0(r.quarter)},0)`)
    .attr('class', (r) => `bar-group${pair.includes(r.quarter) ? ' on' : ''}`)
    .style('cursor', 'pointer')
    .on('click', (_, r) => emit('pick', r.quarter))
  groups.append('rect').attr('class', (r) => pair.includes(r.quarter) ? 'selection-band' : 'row-bg')
    .attr('x', -6).attr('width', x0.bandwidth() + 12).attr('y', M.top).attr('height', H - M.bottom - M.top)
  const values = (r) => SERIES.map((s) => ({ r, s, v: r[s.key] / 1000 }))
  const marks = scale === 'log'
    ? groups.selectAll('circle.amount-mark').data(values).join('circle')
      .attr('cx', (d) => x1(d.s.key) + x1.bandwidth() / 2)
      .attr('cy', (d) => y(d.v)).attr('r', 6)
    : groups.selectAll('rect.amount-mark').data(values).join('rect')
      .attr('x', (d) => x1(d.s.key)).attr('width', x1.bandwidth())
      .attr('y', (d) => y(d.v)).attr('height', (d) => base - y(d.v))
      .attr('rx', 2)
  marks.attr('class', (d) => `amount-mark ${d.s.cls}`)
    .on('mouseenter', (event, d) => showTip(event,
      `<strong>${d.r.label} · ${d.s.name}</strong><br>${d3.format(',')(d.r[d.s.key])} 百萬美元` +
      `<br><span class="tip-muted">點一下設為比較季</span>`))
    .on('mousemove', moveTip)
    .on('mouseleave', hideTip)
  groups.filter((r) => pair.includes(r.quarter))
    .selectAll('text.bar-value').data((r) => SERIES.map((s) => ({ s, v: r[s.key] / 1000 }))).join('text')
    .attr('class', 'bar-value').attr('text-anchor', 'middle')
    .attr('x', (d) => x1(d.s.key) + x1.bandwidth() / 2)
    .attr('y', (d) => y(d.v) - (scale === 'log' ? 12 : 5))
    .text((d) => d.v.toFixed(1))
}

onMounted(draw)
watch(() => [props.pair, props.scale, props.rows], draw, { deep: true })
</script>

<template>
  <div class="chart" ref="el"></div>
</template>
