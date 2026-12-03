<script setup lang="ts">
import { computed } from 'vue'
import type { ApiRow } from '@docs-data'

const props = defineProps<{
	label: string
	rows: ApiRow[]
	showDefault?: boolean
	nameHeader?: string
}>()

/** 锚点 id：与 DocLayout 目录的 api-<label> 对齐 */
const anchor = computed(() => 'api-' + (props.nameHeader || props.label))

interface TableRow extends ApiRow {
	[key: string]: string
}
const tableData = computed<TableRow[]>(() => props.rows.map((r) => ({ ...r })))
</script>

<template>
	<section :id="anchor" class="api-table">
		<h3>{{ label }}</h3>
		<el-table :data="tableData" border row-key="name" size="small">
			<el-table-column :label="nameHeader || label" prop="name" min-width="160">
				<template #default="{ row }">
					<code class="api-table__name">{{ row.name }}</code>
				</template>
			</el-table-column>
			<el-table-column label="类型" prop="type" min-width="200">
				<template #default="{ row }">
					<code class="api-table__type">{{ row.type }}</code>
				</template>
			</el-table-column>
			<el-table-column v-if="showDefault" label="默认值" prop="defaultValue" min-width="110">
				<template #default="{ row }">
					<code>{{ row.defaultValue }}</code>
				</template>
			</el-table-column>
			<el-table-column label="说明" prop="desc" min-width="260" class-name="api-table__desc-col" />
		</el-table>
	</section>
</template>

<style scoped>
.api-table h3 {
	font-size: 17px;
	font-weight: 600;
	margin: 36px 0 14px;
	padding-top: 24px;
	border-top: 1px solid var(--docs-border);
	scroll-margin-top: 96px;
}

.api-table:first-of-type h3 {
	border-top: none;
}

td code {
	white-space: normal;
	word-break: break-all;
	font-size: 12.5px;
}

.api-table__name {
	color: var(--docs-primary);
	background: var(--docs-primary-weak);
	font-weight: 600;
}

.api-table__type {
	color: var(--docs-type);
	background: transparent;
	padding: 0;
}
</style>

<style>
/* el-table 内容着色（非 scoped：列模板动态渲染） */
.api-table .el-table__row td.el-table__cell {
	vertical-align: top;
}

.api-table .api-table__desc-col .cell {
	color: var(--docs-text-2);
}
</style>
