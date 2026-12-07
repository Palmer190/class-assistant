<template>
  <table class="ledger-table">
    <thead>
      <tr>
        <th class="ledger-table__seq">序号</th>
        <th>学号</th>
        <th>姓名</th>
        <th>班级</th>
        <th>状态</th>
        <th>提交时间</th>
        <th>文件</th>
        <th class="ledger-table__score">分数</th>
      </tr>
    </thead>
    <tbody>
      <tr v-for="(row, i) in rows" :key="keyOf(row, i)">
        <td class="ledger-table__seq">{{ String(i + 1).padStart(2, '0') }}</td>
        <td class="mono">{{ row.no }}</td>
        <td>{{ row.name }}</td>
        <td>{{ row.cls }}</td>
        <td><StatusBadge :state="row.state" /></td>
        <td class="mono">{{ row.at || '—' }}</td>
        <td class="ledger-table__files">{{ (row.files || []).join('、') || '—' }}</td>
        <td class="ledger-table__score" :class="{ 'is-negative': Number(row.score) < 0 }">{{ row.score }}</td>
      </tr>
      <tr v-if="!rows.length">
        <td class="ledger-table__empty" colspan="8">暂无名单</td>
      </tr>
    </tbody>
  </table>
</template>

<script setup>
import StatusBadge from './StatusBadge.vue'

const props = defineProps({
  rows: { type: Array, default: () => [] },
  // 默认按学号；汇总模式（TList）同一学生跨多份作业，需传复合 key 或函数。
  rowKey: { type: [String, Function], default: 'studentId' }
})

function keyOf(row, i) {
  const k = typeof props.rowKey === 'function' ? props.rowKey(row, i) : row?.[props.rowKey]
  return k === undefined || k === null || k === '' ? i : k
}
</script>

<style scoped>
.ledger-table {
  width: 100%;
  border-collapse: collapse;
  font-size: 13px;
}
.ledger-table th,
.ledger-table td {
  padding: 9px 10px;
  border-bottom: 1px solid var(--line);
  text-align: left;
}
.ledger-table th {
  border-bottom: 2px solid var(--ink);
  color: var(--muted);
  font-size: 12px;
  font-weight: 600;
}
.ledger-table tbody tr:hover { background: var(--surface); }
.ledger-table__seq { width: 56px; color: var(--muted); font-variant-numeric: tabular-nums; }
.ledger-table__score { text-align: right; font-variant-numeric: tabular-nums; font-weight: 600; }
.ledger-table__score.is-negative { color: var(--red); }
.ledger-table__files { max-width: 260px; color: var(--inkSoft); }
.ledger-table__empty { padding: 28px; color: var(--muted); text-align: center; }
.mono { font-family: "DM Mono", "JetBrains Mono", monospace; }
</style>
