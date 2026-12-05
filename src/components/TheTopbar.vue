<script setup lang="ts">
import { computed, ref } from 'vue'
import { useRoute } from 'vue-router'
import { Sunny, Moon } from '@element-plus/icons-vue'
import { lastVisitOf } from '@/utils/lastVisit'

const route = useRoute()
const dark = ref(document.documentElement.classList.contains('dark'))

function toggle() {
	dark.value = !dark.value
	document.documentElement.classList.toggle('dark', dark.value)
}

// 顶栏高亮跟随路由：/tools → 工具、/examples → 示例、其余（/、/components、/guide）→ 组件
const activeKey = computed(() => {
	const path = route.path
	if (path.startsWith('/tools')) return 'tools'
	if (path.startsWith('/examples')) return 'examples'
	return 'components'
})

// 顶栏入口按板块恢复最近访问条目；无记录时组件回落到指南「安装与接入」
const componentsHref = '#' + lastVisitOf('components')
const toolsHref = '#' + lastVisitOf('tools')
</script>

<template>
	<header class="topbar">
		<div class="topbar__banner">
			Xq UI X 支持 uni-app x TypeScript 蒸汽模式 🔥 90+ 组件开箱即用，多主题 / 暗黑模式 /
			国际化文档同步上线
		</div>
		<div class="topbar__main">
			<div class="topbar__brand" @click="$router?.push(lastVisitOf('components'))">
				<img src="/logo.svg" alt="logo" class="topbar__logo" />
				<span class="topbar__name">Xq UI X</span>
				<span class="topbar__version">0.1.1</span>
			</div>
			<nav class="topbar__nav">
				<a :href="componentsHref" class="topbar__link" :class="{ 'topbar__link--active': activeKey === 'components' }">组件</a>
				<a :href="toolsHref" class="topbar__link" :class="{ 'topbar__link--active': activeKey === 'tools' }">工具</a>
				<a href="#/examples" class="topbar__link" :class="{ 'topbar__link--active': activeKey === 'examples' }">示例</a>
			</nav>
			<div class="topbar__spacer"></div>
			<el-button
				class="topbar__theme"
				:icon="dark ? Moon : Sunny"
				circle
				:title="dark ? '切换亮色' : '切换暗色'"
				@click="toggle"
			/>
			<a
				class="topbar__repo"
				href="https://gitee.com/cjwdwumh/xq-ui-x-demo"
				target="_blank"
				rel="noopener"
			>
				<svg viewBox="0 0 1024 1024" width="18" height="18" fill="currentColor">
					<path
						d="M512 1024C229.2 1024 0 794.8 0 512S229.2 0 512 0s512 229.2 512 512-229.2 512-512 512z m257.4-640H448a32 32 0 0 0-32 32v64a32 32 0 0 0 32 32h192v64H416a32 32 0 0 0-32 32v192a32 32 0 0 0 32 32h64a32 32 0 0 0 32-32v-128h160a32 32 0 0 0 32-32V416a32 32 0 0 0-32-32z"
					/>
				</svg>
				Gitee
			</a>
		</div>
	</header>
</template>

<style scoped>
.topbar {
	position: fixed;
	top: 0;
	left: 0;
	right: 0;
	z-index: 40;
}

.topbar__banner {
	height: 32px;
	background: var(--docs-topbar-bg);
	color: var(--docs-topbar-text);
	font-size: 12.5px;
	display: flex;
	align-items: center;
	justify-content: center;
	padding: 0 16px;
	white-space: nowrap;
	overflow: hidden;
	text-overflow: ellipsis;
}

.topbar__main {
	height: 48px;
	background: var(--docs-bg);
	border-bottom: 1px solid var(--docs-border);
	display: flex;
	align-items: center;
	padding: 0 24px;
	gap: 24px;
}

.topbar__brand {
	display: flex;
	align-items: center;
	gap: 8px;
	cursor: pointer;
}

.topbar__logo {
	width: 24px;
	height: 24px;
}

.topbar__name {
	font-size: 16px;
	font-weight: 700;
}

.topbar__version {
	font-size: 11px;
	color: var(--docs-primary);
	background: var(--docs-primary-weak);
	border-radius: 999px;
	padding: 1px 8px;
	font-weight: 600;
}

.topbar__spacer {
	flex: 1;
}

.topbar__nav {
	display: flex;
	gap: 4px;
}

.topbar__link {
	font-size: 13.5px;
	color: var(--docs-text-2);
	padding: 6px 12px;
	border-radius: 6px;
}

.topbar__link:hover {
	color: var(--docs-primary);
}

.topbar__link--active {
	color: var(--docs-primary);
	font-weight: 600;
}

.topbar__theme {
	font-size: 16px;
}

.topbar__repo {
	display: flex;
	align-items: center;
	gap: 6px;
	font-size: 13px;
	color: var(--docs-text-2);
	padding: 6px 10px;
	border-radius: 6px;
}

.topbar__repo:hover {
	color: var(--docs-primary);
	background: var(--docs-primary-weak);
}

@media (max-width: 900px) {
	.topbar__nav,
	.topbar__repo {
		display: none;
	}
}
</style>
