<script setup lang="ts">
import { computed, watch, ref, onMounted, onBeforeUnmount } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { guideSections, findSection } from '@/data/guide'
import TheSidebar from '@/components/TheSidebar.vue'
import TheTopbar from '@/components/TheTopbar.vue'
import ExampleBlock from '@/components/ExampleBlock.vue'

const props = defineProps<{ section: string }>()

const route = useRoute()
const router = useRouter()

const validKeys = guideSections.map((s) => s.key)
const section = computed(() => findSection(props.section))

// 非法 / 缺省 section 落到第一章
watch(
	() => props.section,
	(key) => {
		if (!key || !validKeys.includes(key)) router.replace('/guide/' + validKeys[0])
	},
	{ immediate: true },
)

// 行内 `code` 与 **bold** 转义后高亮（不引入 markdown 依赖）
function inline(text: string): string {
	const esc = text.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
	return esc
		.replace(/`([^`]+)`/g, '<code class="g-inline-code">$1</code>')
		.replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>')
}

const mainEl = ref<HTMLElement | null>(null)
watch(
	() => props.section,
	() => {
		mainEl.value?.scrollTo({ top: 0 })
	},
)

// 右侧本页目录（按 heading 聚合）
const contents = computed(() => {
	const list: { id: string; label: string }[] = [{ id: 'g-intro', label: '简介' }]
	;(section.value?.blocks ?? []).forEach((b, i) => {
		if (b.heading) list.push({ id: 'g-b' + i, label: b.heading })
	})
	return list
})

const activeAnchor = ref('g-intro')
let spySuspended = false
let spyResumeTimer: ReturnType<typeof setTimeout> | null = null
function scrollTo(id: string) {
	spySuspended = true
	activeAnchor.value = id
	document.getElementById(id)?.scrollIntoView({ behavior: 'smooth', block: 'start' })
}
function updateActiveAnchor() {
	if (spySuspended) return
	const main = mainEl.value
	if (!main) return
	const probe = main.scrollTop + 100
	let current = contents.value[0]?.id ?? ''
	for (const c of contents.value) {
		const el = document.getElementById(c.id)
		if (!el) continue
		const elTop = el.getBoundingClientRect().top - main.getBoundingClientRect().top + main.scrollTop
		if (elTop <= probe) current = c.id
		else break
	}
	if (main.scrollTop + main.clientHeight >= main.scrollHeight - 2) {
		current = contents.value[contents.value.length - 1]?.id ?? current
	}
	activeAnchor.value = current
}
function onMainScroll() {
	updateActiveAnchor()
	if (spyResumeTimer) clearTimeout(spyResumeTimer)
	spyResumeTimer = setTimeout(() => {
		spySuspended = false
		spyResumeTimer = null
	}, 700)
}
let resizeObserver: ResizeObserver | null = null
onMounted(() => {
	resizeObserver = new ResizeObserver(() => updateActiveAnchor())
	if (mainEl.value) resizeObserver.observe(mainEl.value)
})
onBeforeUnmount(() => {
	resizeObserver?.disconnect()
	if (spyResumeTimer) clearTimeout(spyResumeTimer)
})
</script>

<template>
	<div class="layout">
		<TheTopbar />
		<TheSidebar />
		<main ref="mainEl" class="main" @scroll.passive="onMainScroll">
			<div v-if="section" class="content">
				<h1 id="g-intro" class="content__title">{{ section.title }}</h1>
				<p class="content__summary">{{ section.summary }}</p>

				<!-- 章节切换 -->
				<nav class="g-tabs">
					<RouterLink
						v-for="s in guideSections"
						:key="s.key"
						class="g-tabs__item"
						:class="{ 'g-tabs__item--active': s.key === section!.key }"
						:to="'/guide/' + s.key"
					>
						{{ s.title }}
					</RouterLink>
				</nav>

				<template v-for="(b, i) in section.blocks" :key="i">
					<h2 v-if="b.heading" :id="'g-b' + i" class="content__h2">{{ b.heading }}</h2>
					<p v-for="(p, j) in b.paragraphs" :key="'p' + j" class="content__text" v-html="inline(p)" />
					<ol v-if="b.ordered" class="g-list g-list--ordered">
						<li v-for="(item, j) in b.ordered" :key="'o' + j" v-html="inline(item)" />
					</ol>
					<ul v-if="b.list" class="g-list">
						<li v-for="(item, j) in b.list" :key="'l' + j" v-html="inline(item)" />
					</ul>
					<div v-if="b.table" class="g-table-wrap">
						<table class="g-table">
							<thead>
								<tr>
									<th v-for="h in b.table.headers" :key="h" v-html="inline(h)" />
								</tr>
							</thead>
							<tbody>
								<tr v-for="(row, r) in b.table.rows" :key="r">
									<td v-for="(cell, c) in row" :key="c" v-html="inline(cell)" />
								</tr>
							</tbody>
						</table>
					</div>
					<ExampleBlock
						v-if="b.code"
						:id="'g-b' + i"
						:title="b.code.title || b.heading || '示例'"
						:description="b.code.description"
						:code="b.code.code"
						default-expanded
					/>
				</template>
			</div>
		</main>

		<!-- 右侧本页目录 -->
		<aside v-if="contents.length > 1" class="toc">
			<div class="toc__title">本页目录</div>
			<a
				v-for="c in contents"
				:key="c.id"
				class="toc__item"
				:class="{ 'toc__item--active': activeAnchor === c.id }"
				@click.prevent="scrollTo(c.id)"
			>
				{{ c.label }}
			</a>
		</aside>
	</div>
</template>

<style scoped>
@import '../styles/guide.scss';
</style>
