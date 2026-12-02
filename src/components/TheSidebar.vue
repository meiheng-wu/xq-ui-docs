<script setup lang="ts">
import { ref, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { docGroups } from '@/data/components'

const route = useRoute()
const router = useRouter()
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
		<div class="sidebar__brand" @click="router.push('/')">
			<img src="/logo.svg" alt="logo" class="sidebar__logo" />
			<span class="sidebar__name">Xq UI X</span>
			<span class="sidebar__version">v0.1.0</span>
		</div>
		<div class="sidebar__search">
			<input v-model="keyword" type="text" placeholder="搜索文档" />
		</div>
		<nav class="sidebar__nav">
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
	<button class="sidebar__toggle" @click="collapsed = !collapsed">☰</button>
</template>

<style scoped>
.sidebar {
	position: fixed;
	inset: 48px auto 0 0;
	width: 232px;
	background: var(--docs-sidebar-bg);
	border-right: 1px solid var(--docs-border);
	overflow-y: auto;
	padding: 16px 12px 32px;
	transition: transform 0.25s;
	z-index: 30;
}

.sidebar--collapsed {
	transform: translateX(-100%);
}

.sidebar__brand {
	display: flex;
	align-items: center;
	gap: 8px;
	padding: 4px 8px 14px;
	cursor: pointer;
}

.sidebar__logo {
	width: 22px;
	height: 22px;
}

.sidebar__name {
	font-size: 16px;
	font-weight: 700;
}

.sidebar__version {
	font-size: 11px;
	color: var(--docs-text-3);
	border: 1px solid var(--docs-border);
	border-radius: 999px;
	padding: 1px 7px;
}

.sidebar__search input {
	width: 100%;
	height: 32px;
	border: 1px solid var(--docs-border);
	border-radius: 6px;
	padding: 0 10px;
	font-size: 13px;
	background: var(--docs-bg);
	color: var(--docs-text);
	outline: none;
}

.sidebar__search input:focus {
	border-color: var(--docs-primary);
}

.sidebar__nav {
	margin-top: 12px;
}

.sidebar__group {
	font-size: 12px;
	color: var(--docs-text-3);
	padding: 16px 8px 6px;
}

.sidebar__item {
	display: block;
	font-size: 13.5px;
	color: var(--docs-text-2);
	padding: 7px 10px;
	border-radius: 6px;
	margin: 1px 0;
	white-space: nowrap;
	overflow: hidden;
	text-overflow: ellipsis;
}

.sidebar__item:hover {
	background: var(--docs-bg-soft);
	color: var(--docs-text);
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
	width: 40px;
	height: 40px;
	border-radius: 50%;
	border: 1px solid var(--docs-border);
	background: var(--docs-bg);
	color: var(--docs-text);
	font-size: 16px;
	z-index: 31;
	box-shadow: 0 2px 8px rgba(0, 0, 0, 0.15);
}

@media (max-width: 900px) {
	.sidebar {
		inset: 48px auto 0 0;
	}
	.sidebar__toggle {
		display: block;
	}
}
</style>
