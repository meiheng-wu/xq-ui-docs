<script setup lang="ts">
import { ref, watch } from 'vue'
import { useRoute } from 'vue-router'
import { Menu, Search } from '@element-plus/icons-vue'
import { docGroups } from '@/data/components'
import { guideSections } from '@/data/guide'

const route = useRoute()
const keyword = ref('')
const collapsed = ref(false)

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
</script>

<template>
	<aside class="sidebar" :class="{ 'sidebar--collapsed': collapsed }">
		<div class="sidebar__search">
			<el-input v-model="keyword" placeholder="搜索文档" :prefix-icon="Search" clearable />
		</div>
		<nav class="sidebar__nav">
			<!-- 接入指南（安装 / 平台 / 类型 / 国际化 / 主题） -->
			<template v-if="!keyword || guideSections.some((s) => matches(s.title, keyword))">
				<div class="sidebar__group">接入指南</div>
				<RouterLink
					v-for="s in guideSections.filter((i) => !keyword || matches(i.title, keyword))"
					:key="'guide-' + s.key"
					class="sidebar__item"
					:class="{ 'sidebar__item--active': route.params.section === s.key }"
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
