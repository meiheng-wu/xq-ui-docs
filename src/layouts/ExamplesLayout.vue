<script setup lang="ts">
import { computed, ref } from 'vue'
import { docGroups } from '@/data/components'
import { demoUrl } from '@/data/demo-routes'
import TheSidebar from '@/components/TheSidebar.vue'
import TheTopbar from '@/components/TheTopbar.vue'

const keyword = ref('')

/** 全部演示项（带分组名），供搜索与统计 */
const allExamples = computed(() =>
	docGroups.flatMap((g) => g.items.map((i) => ({ ...i, group: g.name }))),
)

const withDemoCount = computed(() => allExamples.value.filter((i) => demoUrl(i.key)).length)

const filteredGroups = computed(() => {
	const kw = keyword.value.trim().toLowerCase()
	return docGroups
		.map((g) => ({
			...g,
			items: g.items.filter(
				(i) => !kw || i.title.toLowerCase().includes(kw) || i.key.toLowerCase().includes(kw),
			),
		}))
		.filter((g) => g.items.length > 0)
})

/** 演示页地址（与组件文档页手机壳同源）；无映射返回 null */
function urlOf(key: string): string | null {
	return demoUrl(key)
}
</script>

<template>
	<div class="layout">
		<TheTopbar />
		<TheSidebar />
		<main class="main">
			<div class="content">
				<h1 class="content__title">示例</h1>
				<p class="content__summary">
					全部 {{ allExamples.length }} 个组件的在线演示，其中 {{ withDemoCount }} 个提供可交互的
					H5 实机演示。点击卡片在新窗口打开演示页；也可在各组件文档页右侧的手机壳内直接体验。
				</p>

				<div class="toolbar">
					<el-input
						v-model="keyword"
						placeholder="搜索组件名称或 key"
						clearable
						class="toolbar__search"
					/>
				</div>

				<section v-for="g in filteredGroups" :key="g.name" class="group">
					<h2 class="group__title">{{ g.name }}</h2>
					<div class="group__grid">
						<component
							:is="urlOf(item.key) ? 'a' : 'div'"
							v-for="item in g.items"
							:key="item.key"
							class="ex-card"
							:class="{ 'ex-card--link': !!urlOf(item.key) }"
							:href="urlOf(item.key) ? urlOf(item.key)! : undefined"
							target="_blank"
							rel="noopener"
						>
							<div class="ex-card__head">
								<span class="ex-card__name">{{ item.title }}</span>
								<span v-if="urlOf(item.key)" class="ex-card__badge">在线演示</span>
								<span v-else class="ex-card__badge ex-card__badge--none">本地查看</span>
							</div>
							<div class="ex-card__key">xq-{{ item.key }}</div>
						</component>
					</div>
				</section>

				<footer class="footer">
					演示工程即组件库示例应用，源码与仓库同步维护；本地运行请在 HBuilderX 中打开示例工程
					运行到浏览器或真机。
				</footer>
			</div>
		</main>
	</div>
</template>

<style scoped>
@import '../styles/guide.scss';

.layout {
	padding-right: 0;
}

.toolbar {
	margin: 4px 0 20px;
}

.toolbar__search {
	max-width: 320px;
}

.group {
	margin-bottom: 8px;
}

.group__title {
	font-size: 18px;
	font-weight: 600;
	color: var(--docs-text);
	margin: 28px 0 14px;
}

.group__grid {
	display: grid;
	grid-template-columns: repeat(auto-fill, minmax(220px, 1fr));
	gap: 12px;
}

.ex-card {
	display: block;
	border: 1px solid var(--docs-border);
	border-radius: 8px;
	padding: 12px 14px;
	background: var(--docs-bg);
	text-decoration: none;
	transition:
		border-color 0.15s,
		box-shadow 0.15s,
		transform 0.15s;
}

.ex-card--link:hover {
	border-color: var(--docs-primary);
	box-shadow: 0 2px 12px var(--docs-primary-weak);
	transform: translateY(-1px);
}

.ex-card__head {
	display: flex;
	align-items: center;
	gap: 8px;
	min-width: 0;
}

.ex-card__name {
	font-size: 13.5px;
	font-weight: 600;
	color: var(--docs-text);
	white-space: nowrap;
	overflow: hidden;
	text-overflow: ellipsis;
}

.ex-card__badge {
	font-size: 10.5px;
	line-height: 1;
	padding: 3px 8px;
	border-radius: 999px;
	background: var(--docs-success-weak);
	color: var(--docs-success);
	border: 1px solid var(--docs-success-border);
	white-space: nowrap;
	flex-shrink: 0;
}

.ex-card__badge--none {
	background: var(--docs-bg-soft);
	color: var(--docs-text-3);
	border-color: var(--docs-border);
}

.ex-card__key {
	margin-top: 6px;
	font-size: 12px;
	font-family: Menlo, Consolas, monospace;
	color: var(--docs-text-3);
}

.footer {
	margin-top: 48px;
	padding-top: 20px;
	border-top: 1px solid var(--docs-border);
	font-size: 12px;
	color: var(--docs-text-3);
}
</style>
