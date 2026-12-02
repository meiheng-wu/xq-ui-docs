<script setup lang="ts">
import type { ApiRow } from '@docs-data'

defineProps<{
	label: string
	rows: ApiRow[]
	showDefault?: boolean
	nameHeader?: string
}>()
</script>

<template>
	<section v-if="rows.length" class="api-table">
		<h3>{{ label }}</h3>
		<table>
			<thead>
				<tr>
					<th>{{ nameHeader || label }}</th>
					<th>类型</th>
					<th v-if="showDefault">默认值</th>
					<th>说明</th>
				</tr>
			</thead>
			<tbody>
				<tr v-for="row in rows" :key="row.name">
					<td><code>{{ row.name }}</code></td>
					<td><code>{{ row.type }}</code></td>
					<td v-if="showDefault"><code>{{ row.defaultValue }}</code></td>
					<td>{{ row.desc }}</td>
				</tr>
			</tbody>
		</table>
	</section>
</template>

<style scoped>
.api-table h3 {
	font-size: 17px;
	margin: 36px 0 14px;
	padding-top: 24px;
	border-top: 1px solid var(--docs-border);
}

.api-table:first-of-type h3 {
	border-top: none;
}

table {
	width: 100%;
	border-collapse: collapse;
	font-size: 13.5px;
}

th,
td {
	text-align: left;
	padding: 9px 12px;
	border-bottom: 1px solid var(--docs-border);
	vertical-align: top;
	line-height: 1.6;
}

th {
	color: var(--docs-text-2);
	font-weight: 600;
	background: var(--docs-bg-soft);
}

td code {
	white-space: normal;
	word-break: break-all;
	font-size: 12.5px;
}
</style>
