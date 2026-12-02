/// <reference types="vite/client" />

declare module '*.vue' {
	import type { DefineComponent } from 'vue'
	const component: DefineComponent<{}, {}, any>
	export default component
}

declare module '@docs-data' {
	export interface ApiRow {
		name: string
		type: string
		defaultValue: string
		desc: string
	}
	export interface ComponentDoc {
		summary: string
		props: ApiRow[]
		events: ApiRow[]
		slots: ApiRow[]
		expose?: ApiRow[]
	}
	const docs: Record<string, ComponentDoc>
	export default docs
}

declare module '@components-config' {
	export interface ComponentItem {
		path: string
		key: string
		icon: string
		title: string
		titleEn: string
		desc: string
		descEn: string
	}
	export interface ComponentGroup {
		groupName: string
		groupNameEn: string
		icon: string
		list: ComponentItem[]
	}
	const list: ComponentGroup[]
	export default list
}
