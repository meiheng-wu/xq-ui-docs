<script setup lang="ts">
import { nextTick, onMounted, ref, watch } from 'vue'
import { useRoute } from 'vue-router'
import { Menu, Search } from '@element-plus/icons-vue'
import { docGroups } from '@/data/components'
import { guideSections } from '@/data/guide'
import { toolGroups, toolSections } from '@/data/tools'

const route = useRoute()
const keyword = ref('')
const collapsed = ref(false)
const sidebarEl = ref<HTMLElement | null>(null)

watch(
	() => route.params.name,
	() => {
		// 移动端抽屉：路由变化后收起
		collapsed.value = false
	},
)

function matches(title: string, kw: string) {
	return title.toLowerCase().includes(kw.trim().toLowerCase())
}

/** 关键字过滤单个分组（标题或方法 key 命中即保留整组并过滤条目） */
function filterGroup(items: { key: string; title: string }[], kw: string) {
	if (!kw) return items
	return items.filter((i) => matches(i.title, kw) || matches(i.key, kw))
}

/** 工具组是否有条目命中关键字 */
function groupHit(items: { key: string; title: string }[], kw: string) {
	if (!kw) return true
	return items.some((i) => matches(i.title, kw) || matches(i.key, kw))
}

/** 高亮项滚入可视区：右侧内容切换（含上一篇/下一篇、直达链接）时左侧同步跟随 */
function scrollActiveIntoView() {
	nextTick(() => {
		const container = sidebarEl.value
		if (!container) return
		const el = container.querySelector('.sidebar__item--active') as HTMLElement | null
		if (!el) return
		// 用 getBoundingClientRect 计算项相对滚动容器的位置，不依赖 offsetParent
		const cRect = container.getBoundingClientRect()
		const top = el.getBoundingClientRect().top - cRect.top + container.scrollTop
		const bottom = top + el.offsetHeight
		const viewTop = container.scrollTop
		const viewBottom = viewTop + container.clientHeight
		// 已在可视区内（留 8px 余量）则不动，避免每次点击都跳动
		if (top >= viewTop + 8 && bottom <= viewBottom - 8) return
		container.scrollTo({
			top: top - container.clientHeight / 2 + el.offsetHeight / 2,
			behavior: 'smooth',
		})
	})
}

// 组件页 / 指南页路由变化 + 首次进入（深链直达）都要跟随
watch(() => [route.params.name, route.params.section], scrollActiveIntoView, { immediate: true })
onMounted(scrollActiveIntoView)
</script>

<template>
	<aside ref="sidebarEl" class="sidebar" :class="{ 'sidebar--collapsed': collapsed }">
		<div class="sidebar__search">
			<el-input v-model="keyword" placeholder="搜索文档" :prefix-icon="Search" clearable />
		</div>
		<nav class="sidebar__nav">
			<!-- 工具页：左侧按分组列出每个导出方法，一方法一条目一详页 -->
			<template v-if="route.name === 'tools'">
				<div class="sidebar__group">速查</div>
				<RouterLink
					v-for="s in toolSections.filter((i) => !keyword || matches(i.title, keyword))"
					:key="'tools-xq-' + s.key"
					class="sidebar__item"
					:class="{ 'sidebar__item--active': route.params.section === s.key }"
					:to="'/tools/' + s.key"
				>
					{{ s.title }}
				</RouterLink>
				<template v-for="group in toolGroups" :key="group.key">
					<template v-if="groupHit(group.items, keyword)">
						<div class="sidebar__group">{{ group.name }}</div>
						<RouterLink
							v-for="item in filterGroup(group.items, keyword)"
							:key="'tools-' + item.key"
							class="sidebar__item"
							:class="{ 'sidebar__item--active': route.params.section === item.key }"
							:to="'/tools/' + item.key"
						>
							{{ item.title }}
						</RouterLink>
					</template>
				</template>
			</template>
			<template v-else>
				<!-- 接入指南（安装 / 平台 / 类型 / 国际化 / 主题） -->
				<template v-if="!keyword || guideSections.some((s) => matches(s.title, keyword))">
					<div class="sidebar__group">接入指南</div>
					<RouterLink
						v-for="s in guideSections.filter((i) => !keyword || matches(i.title, keyword))"
						:key="'guide-' + s.key"
						class="sidebar__item"
						:class="{ 'sidebar__item--active': route.params.section === s.key && route.name === 'guide' }"
						:to="'/guide/' + s.key"
					>
						{{ s.title }}
					</RouterLink>
				</template>
				<template v-for="group in docGroups" :key="group.name">
					<template v-if="!keyword || group.items.some((i) => matches(i.title, keyword))">
						<div class="sidebar__group">{{ group.name }}</div>
						<RouterLink
							v-for="item in group.items.filter((i) => !keyword || matches(i.title, keyword))"
							:key="item.key"
							class="sidebar__item"
							:class="{ 'sidebar__item--active': route.params.name === item.key }"
							:to="'/components/' + item.key"
						>
							{{ item.title }}
						</RouterLink>
					</template>
				</template>
			</template>
		</nav>
	</aside>
	<el-button
		class="sidebar__toggle"
		circle
		:icon="Menu"
		aria-label="切换侧边栏"
		@click="collapsed = !collapsed"
	/>
</template>

<style scoped>
.sidebar {
	position: fixed;
	inset: 80px auto 0 0; /* banner 32 + topbar 48 */
	width: 232px;
	background: var(--docs-sidebar-bg);
	border-right: 1px solid var(--docs-border);
	overflow-y: auto;
	padding: 8px 12px 32px;
	transition: transform 0.25s;
	z-index: 30;
}

.sidebar--collapsed {
	transform: translateX(-100%);
}

.sidebar__search {
	margin-top: 4px;
}

.sidebar__nav {
	margin-top: 12px;
}

.sidebar__group {
	font-size: 12px;
	color: var(--docs-text);
	font-weight: 700;
	padding: 18px 8px 6px;
}

.sidebar__item {
	display: block;
	font-size: 13.5px;
	color: var(--docs-text-2);
	padding: 7px 12px;
	border-radius: 6px;
	margin: 1px 0;
	white-space: nowrap;
	overflow: hidden;
	text-overflow: ellipsis;
	transition:
		color 0.12s,
		background 0.12s;
}

.sidebar__item:hover {
	background: var(--docs-bg-soft);
	color: var(--docs-primary);
}

.sidebar__item--active,
.sidebar__item--active:hover {
	background: var(--docs-primary-weak);
	color: var(--docs-primary);
	font-weight: 600;
}

.sidebar__toggle {
	display: none;
	position: fixed;
	left: 12px;
	bottom: 16px;
	z-index: 31;
}

.sidebar__toggle :deep(.el-icon) {
	font-size: 16px;
}

@media (max-width: 900px) {
	.sidebar {
		inset: 80px auto 0 0;
	}
	.sidebar__toggle {
		display: block;
	}
}
</style>
