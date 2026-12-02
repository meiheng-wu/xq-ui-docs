import { createRouter, createWebHashHistory } from 'vue-router'
import DocLayout from '@/layouts/DocLayout.vue'

export default createRouter({
	history: createWebHashHistory(),
	routes: [
		{ path: '/', redirect: '/components/alert-tips' },
		{
			path: '/components/:name',
			name: 'component',
			component: DocLayout,
			props: true,
		},
	],
})
