import { createRouter, createWebHashHistory } from 'vue-router'
import DocLayout from '@/layouts/DocLayout.vue'
import GuideLayout from '@/layouts/GuideLayout.vue'
import ToolsLayout from '@/layouts/ToolsLayout.vue'
import ExamplesLayout from '@/layouts/ExamplesLayout.vue'
import { lastVisitOf, rememberVisit } from '@/utils/lastVisit'

const router = createRouter({
	history: createWebHashHistory(),
	routes: [
		// 根路径按板块恢复最近访问位置，无记录回落到指南「安装与接入」
		{ path: '/', redirect: () => lastVisitOf('components') },
		{
			path: '/guide/:section',
			name: 'guide',
			component: GuideLayout,
			props: true,
		},
		{
			path: '/tools/:section',
			name: 'tools',
			component: ToolsLayout,
			props: true,
		},
		{
			path: '/tools',
			redirect: () => lastVisitOf('tools'),
		},
		{
			path: '/examples',
			name: 'examples',
			component: ExamplesLayout,
			props: false,
		},
		{
			path: '/components/:name',
			name: 'component',
			component: DocLayout,
			props: true,
		},
	],
})

// 每次成功导航后记录路径，供顶栏「组件/工具」及 logo 回跳恢复最近访问条目
router.afterEach((to) => {
	rememberVisit(to.path)
})

export default router
