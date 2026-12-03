import { createRouter, createWebHashHistory } from 'vue-router'
import DocLayout from '@/layouts/DocLayout.vue'
import GuideLayout from '@/layouts/GuideLayout.vue'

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
			path: '/components/:name',
			name: 'component',
			component: DocLayout,
			props: true,
		},
	],
})
