<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import {
	allToolItems,
	findToolItem,
	findToolSection,
	neighborToolItems,
	toolSections,
} from '@/data/tools'
import TheSidebar from '@/components/TheSidebar.vue'
import TheTopbar from '@/components/TheTopbar.vue'
import ExampleBlock from '@/components/ExampleBlock.vue'

const props = defineProps<{ section: string }>()

// 方法详页优先；`overview`（$xq 字段速查）走旧 guide 结构
const methodKey = computed(() =>
	allToolItems.some((i) => i.key === props.section) ? props.section : '',
)
const overviewKey = computed(() =>
	toolSections.some((s) => s.key === props.section) ? props.section : '',
)

const validKeys = [...allToolItems.map((i) => i.key), ...toolSections.map((s) => s.key)]

// 非法 / 缺省 key 落到第一个方法页
watch(
	() => props.section,
	(key) => {
		if (!key || !validKeys.includes(key)) window.location.hash = '#/tools/' + allToolItems[0].key
	},
	{ immediate: true },
)

const item = computed(() => (methodKey.value ? findToolItem(methodKey.value) : undefined))
const neighbors = computed(() =>
	methodKey.value ? neighborToolItems(methodKey.value) : { prev: undefined, next: undefined },
)
const overview = computed(() =>
	overviewKey.value ? findToolSection(overviewKey.value) : undefined,
)

// 行内 `code` 与 **bold** 转义后高亮（与 GuideLayout 同规则，不引入 markdown 依赖）
function inline(text: string): string {
	const esc = text.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
	return esc
		.replace(/`([^`]+)`/g, '<code class="g-inline-code">$1</code>')
		.replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>')
}

const mainEl = ref<HTMLElement | null>(null)
watch(
	() => props.section,
	() => {
		mainEl.value?.scrollTo({ top: 0 })
	},
)

// 右侧本页目录：详页固定段落 + 可选注意事项
const contents = computed(() => {
	if (overview.value) {
		return [{ id: 't-intro', label: overview.value.title }]
	}
	if (!item.value) return []
	const list: { id: string; label: string }[] = [{ id: 't-intro', label: '简介' }]
	if (item.value.params?.length) list.push({ id: 't-params', label: '参数' })
	if (item.value.returns) list.push({ id: 't-returns', label: '返回值' })
	list.push({ id: 't-example', label: '示例' })
	if (item.value.notes?.length) list.push({ id: 't-notes', label: '注意事项' })
	return list
})

const activeAnchor = ref('t-intro')
function scrollTo(id: string) {
	activeAnchor.value = id
	document.getElementById(id)?.scrollIntoView({ behavior: 'smooth', block: 'start' })
}
</script>

<template>
	<div class="layout">
		<TheTopbar />
		<TheSidebar />
		<main ref="mainEl" class="main">
			<!-- 方法详页 -->
			<div v-if="item" class="content">
				<h1 id="t-intro" class="content__title">{{ item.title }}</h1>
				<p class="content__summary" v-html="inline(item.summary)" />

				<!-- 函数签名 -->
				<pre class="tool-signature"><code>{{ item.signature }}</code></pre>
				<p class="tool-source">
					源码位置：<code class="g-inline-code">{{ item.source }}</code>
				</p>

				<!-- 参数表 -->
				<template v-if="item.params?.length">
					<h2 id="t-params" class="content__h2">参数</h2>
					<div class="g-table-wrap">
						<table class="g-table">
							<thead>
								<tr>
									<th>参数</th>
									<th>类型</th>
									<th>默认值</th>
									<th>说明</th>
								</tr>
							</thead>
							<tbody>
								<tr v-for="p in item.params" :key="p.name">
									<td v-html="inline('`' + p.name + '`')" />
									<td class="tool-type" v-html="inline('`' + p.type + '`')" />
									<td v-html="inline(p.defaultValue ? '`' + p.defaultValue + '`' : '—')" />
									<td v-html="inline(p.desc)" />
								</tr>
							</tbody>
						</table>
					</div>
					<p v-if="item.xqOnly" class="content__text">
						该方法仅挂在 <code>uni.$xq</code> 上，不从包根导出。
					</p>
				</template>

				<!-- 返回值 -->
				<template v-if="item.returns">
					<h2 id="t-returns" class="content__h2">返回值</h2>
					<p class="content__text" v-html="inline(item.returns)" />
				</template>

				<!-- 示例 -->
				<h2 id="t-example" class="content__h2">示例</h2>
				<ExampleBlock
					:title="item.example.title || '用法示例'"
					:description="item.example.description"
					:code="item.example.code"
					default-expanded
				/>

				<!-- 注意事项 -->
				<template v-if="item.notes?.length">
					<h2 id="t-notes" class="content__h2">注意事项</h2>
					<ul class="g-list">
						<li v-for="(n, j) in item.notes" :key="j" v-html="inline(n)" />
					</ul>
				</template>

				<!-- 上一篇 / 下一篇 -->
				<nav class="tool-pager">
					<RouterLink
						v-if="neighbors.prev"
						class="tool-pager__link tool-pager__link--prev"
						:to="'/tools/' + neighbors.prev.key"
					>
						<span class="tool-pager__label">上一篇</span>
						<span class="tool-pager__title">{{ neighbors.prev.title }}</span>
					</RouterLink>
					<span v-else class="tool-pager__link tool-pager__link--ghost" />
					<RouterLink
						v-if="neighbors.next"
						class="tool-pager__link tool-pager__link--next"
						:to="'/tools/' + neighbors.next.key"
					>
						<span class="tool-pager__label">下一篇</span>
						<span class="tool-pager__title">{{ neighbors.next.title }}</span>
					</RouterLink>
					<span v-else class="tool-pager__link tool-pager__link--ghost" />
				</nav>
			</div>

			<!-- $xq 字段速查汇总页（overview） -->
			<div v-else-if="overview" class="content">
				<h1 id="t-intro" class="content__title">{{ overview.title }}</h1>
				<p class="content__summary" v-html="inline(overview.summary)" />
				<template v-for="(b, i) in overview.blocks" :key="i">
					<h2 v-if="b.heading" :id="'t-b' + i" class="content__h2">{{ b.heading }}</h2>
					<div v-if="b.table" class="g-table-wrap">
						<table class="g-table">
							<thead>
								<tr>
									<th v-for="h in b.table.headers" :key="h" v-html="inline(h)" />
								</tr>
							</thead>
							<tbody>
								<tr v-for="(row, r) in b.table.rows" :key="r">
									<td v-for="(cell, c) in row" :key="c" v-html="inline(cell)" />
								</tr>
							</tbody>
						</table>
					</div>
				</template>
			</div>
		</main>

		<!-- 右侧本页目录 -->
		<aside v-if="contents.length > 1" class="toc">
			<div class="toc__title">本页目录</div>
			<a
				v-for="c in contents"
				:key="c.id"
				class="toc__item"
				:class="{ 'toc__item--active': activeAnchor === c.id }"
				@click.prevent="scrollTo(c.id)"
			>
				{{ c.label }}
			</a>
		</aside>
	</div>
</template>

<style scoped>
@import '../styles/guide.scss';

/* 函数签名块 */
.tool-signature {
	margin: 0 0 10px;
	padding: 14px 16px;
	border-radius: 8px;
	background: var(--docs-bg-soft);
	border: 1px solid var(--docs-border);
	font-family: Menlo, Consolas, monospace;
	font-size: 13.5px;
	line-height: 1.7;
	overflow-x: auto;
}

.tool-source {
	font-size: 13px;
	color: var(--docs-text-2);
	margin: 0 0 8px;
}

.tool-type {
	font-family: Menlo, Consolas, monospace;
	font-size: 12.5px;
}

/* 上一篇 / 下一篇 */
.tool-pager {
	display: flex;
	gap: 12px;
	margin-top: 48px;
	padding-top: 20px;
	border-top: 1px solid var(--docs-border);
}

.tool-pager__link {
	flex: 1;
	display: flex;
	flex-direction: column;
	gap: 4px;
	padding: 12px 16px;
	border-radius: 8px;
	border: 1px solid var(--docs-border);
	background: var(--docs-bg-soft);
	text-decoration: none;
	transition:
		border-color 0.12s,
		color 0.12s;
}

.tool-pager__link--next {
	text-align: right;
	align-items: flex-end;
}

.tool-pager__link:hover {
	border-color: var(--docs-primary);
}

.tool-pager__link--ghost {
	visibility: hidden;
}

.tool-pager__label {
	font-size: 12px;
	color: var(--docs-text-2);
}

.tool-pager__title {
	font-size: 14px;
	font-weight: 600;
	color: var(--docs-primary);
}

@media (max-width: 900px) {
	.tool-pager {
		flex-direction: column;
	}
	.tool-pager__link--ghost {
		display: none;
	}
	.tool-pager__link--next {
		text-align: left;
		align-items: flex-start;
	}
}
</style>
