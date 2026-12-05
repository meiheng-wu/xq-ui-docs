import { createRouter, createWebHashHistory } from 'vue-router'
import DocLayout from '@/layouts/DocLayout.vue'
import GuideLayout from '@/layouts/GuideLayout.vue'
import ToolsLayout from '@/layouts/ToolsLayout.vue'
import ExamplesLayout from '@/layouts/ExamplesLayout.vue'

export default createRouter({
	history: createWebHashHistory(),
	routes: [
		{ path: '/', redirect: '/components/alert-tips' },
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
			redirect: '/tools/global',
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
