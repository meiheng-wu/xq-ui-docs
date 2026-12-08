<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref, watch } from 'vue'
import type { ComponentDoc } from '@docs-data'
import docs from '@docs-data'
import { findItem, neighbors } from '@/data/components'
import { getExamples } from '@/data/examples'
import TheSidebar from '@/components/TheSidebar.vue'
import TheTopbar from '@/components/TheTopbar.vue'
import DemoPhone from '@/components/DemoPhone.vue'
import ApiTable from '@/components/ApiTable.vue'
import ExampleBlock from '@/components/ExampleBlock.vue'

const props = defineProps<{ name: string }>()

// docs.ts 键以 camelCase 为主（如 autoComplete），路由键为 kebab-case（auto-complete）：
// 先精确匹配，再 kebab→camel 归一兜底（与 getExamples 同策略）
function toCamel(s: string): string {
	return s.replace(/-([a-z])/g, (_, c: string) => c.toUpperCase())
}
const doc = computed<ComponentDoc | null>(
	() => (docs as Record<string, ComponentDoc>)[props.name] ?? (docs as Record<string, ComponentDoc>)[toCamel(props.name)] ?? null
)
const item = computed(() => findItem(props.name))
const title = computed(() => item.value?.title ?? 'xq-' + props.name)
// 上一篇 / 下一篇：computed 保证路由复用组件实例时跟随 props.name 更新
const nav = computed(() => neighbors(props.name))

// 用法示例：来自演示源码 demo-section 提取（构建期生成 examples.json）
const examples = computed(() => getExamples(props.name))

// 平台兼容性（全组件一致：全部支持平台编译通过，详见「接入指南 · 平台支持」）
const platforms = ['App-Android', 'H5', '微信小程序']

// ---- alert-tips 参数桥打样：面板状态 → postMessage 到 iframe ----
const bridge = ref<Record<string, unknown>>({})
const isBridged = computed(() => props.name === 'alert-tips')
const demoType = ref('warning')
const demoTitle = ref('警告提示')
const demoDesc = ref('通过 type 设置提示文字，默认 warning 主题，点击提示内容触发 click 事件。')
const demoEffect = ref('light')
const demoShowIcon = ref(true)
const demoCloseable = ref(false)

watch(
	[demoType, demoTitle, demoDesc, demoEffect, demoShowIcon, demoCloseable],
	() => {
		if (!isBridged.value) return
		bridge.value = {
			type: demoType.value,
			title: demoTitle.value,
			description: demoDesc.value,
			effect: demoEffect.value,
			showIcon: demoShowIcon.value,
			closeable: demoCloseable.value,
		}
	},
	{ immediate: true },
)

const typeOptions = ['primary', 'success', 'warning', 'error', 'info']
const effectOptions = ['light', 'plain', 'dark']

// ---- 右侧本页目录 ----
const contents = computed(() => {
	const list: { id: string; label: string; level: number }[] = [{ id: 'intro', label: '简介', level: 1 }]
	if (examples.value.length) list.push({ id: 'examples', label: '用法示例', level: 1 })
	examples.value.forEach((s) => list.push({ id: 'ex-' + s.id, label: s.title, level: 2 }))
	if (doc.value?.props.length) list.push({ id: 'api-属性', label: 'Props 属性', level: 1 })
	if (doc.value?.events.length) list.push({ id: 'api-Events', label: 'Events 事件', level: 1 })
	if (doc.value?.slots.length) list.push({ id: 'api-Slots', label: 'Slots 插槽', level: 1 })
	if (doc.value?.expose?.length) list.push({ id: 'api-Expose', label: 'Expose 方法', level: 1 })
	return list
})

const activeAnchor = ref('')
const mainEl = ref<HTMLElement | null>(null)

/** 点击目录：平滑滚动到锚点 */
function scrollTo(id: string) {
	// 程序滚动期间挂起 spy，避免滚动过程中高亮闪烁到中间区块
	spySuspended = true
	activeAnchor.value = id
	document.getElementById(id)?.scrollIntoView({ behavior: 'smooth', block: 'start' })
}

// ---- scroll-spy：滚动主内容时目录高亮跟随当前可视区块 ----
let spySuspended = false
let spyResumeTimer: ReturnType<typeof setTimeout> | null = null

function updateActiveAnchor() {
	if (spySuspended) return
	const main = mainEl.value
	if (!main) return
	// 触顶线：视口上沿再往下 100px（补偿 sticky 顶栏高度）
	const probe = main.scrollTop + 100
	let current = contents.value[0]?.id ?? ''
	for (const c of contents.value) {
		const el = document.getElementById(c.id)
		if (!el) continue
		// elTop 相对 main 内容区（scrollIntoView 目标位置 ≈ elTop，比 probe 小即已越过）
		const elTop = el.getBoundingClientRect().top - main.getBoundingClientRect().top + main.scrollTop
		if (elTop <= probe) current = c.id
		else break
	}
	// 滚到底部时强制点亮最后一项（末区块不足一屏时永远探不到）
	if (main.scrollTop + main.clientHeight >= main.scrollHeight - 2) {
		const last = contents.value[contents.value.length - 1]
		if (last) current = last.id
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

// 锚点元素位置随示例代码展开/收起变化，滚动或尺寸变化后重算
let resizeObserver: ResizeObserver | null = null

onMounted(() => {
	resizeObserver = new ResizeObserver(() => updateActiveAnchor())
	if (mainEl.value) resizeObserver.observe(mainEl.value)
})

onBeforeUnmount(() => {
	resizeObserver?.disconnect()
	if (spyResumeTimer) clearTimeout(spyResumeTimer)
})

// 切换组件页时滚动复位
watch(
	() => props.name,
	() => {
		spySuspended = false
		activeAnchor.value = 'intro'
		mainEl.value?.scrollTo({ top: 0 })
	},
	{ immediate: true },
)
</script>

<template>
	<div class="layout">
		<TheTopbar />
		<TheSidebar />
		<main ref="mainEl" class="main" @scroll.passive="onMainScroll">
			<div v-if="doc" class="content">
				<h1 id="intro" class="content__title">{{ title }}</h1>
				<p class="content__summary">{{ doc.summary }}</p>

				<!-- 平台兼容性：徽标行（EP 风格） -->
				<div class="platforms">
					<span v-for="p in platforms" :key="p" class="platforms__item">
						<svg viewBox="0 0 1024 1024" width="11" height="11" fill="currentColor">
							<path
								d="M912 190h-69.9a16 16 0 0 0-12.4 5.9L512 584.8 244.3 195.9A16 16 0 0 0 231.9 190H162a16 16 0 0 0-12.6 25.8l336 456.4a16 16 0 0 0 25.2 0l336-456.4A16 16 0 0 0 912 190z"
							/>
						</svg>
						{{ p }}
					</span>
				</div>

				<!-- 用法示例：每个功能 = 说明 + 在线演示 + 可折叠代码 -->
				<template v-if="examples.length">
					<h2 id="examples" class="content__h2">用法示例</h2>
					<p class="content__text">以下示例均来自演示工程源码，点击「显示代码」查看该功能的完整用法。</p>
					<ExampleBlock
						v-for="s in examples"
						:id="'ex-' + s.id"
						:key="s.id"
						:title="s.title"
						:description="s.description"
						:code="s.code"
					/>
				</template>

				<!-- alert-tips 参数桥演示面板（打样，Element Plus 控件） -->
				<template v-if="isBridged">
					<h2 class="content__h2">参数配置 <span class="content__badge">演示</span></h2>
					<div class="panel">
						<div class="panel__row">
							<span class="panel__label">主题 type</span>
							<el-radio-group v-model="demoType">
								<el-radio-button v-for="t in typeOptions" :key="t" :value="t">{{ t }}</el-radio-button>
							</el-radio-group>
						</div>
						<div class="panel__row">
							<span class="panel__label">外观 effect</span>
							<el-radio-group v-model="demoEffect">
								<el-radio-button v-for="e in effectOptions" :key="e" :value="e">{{ e }}</el-radio-button>
							</el-radio-group>
						</div>
						<div class="panel__row">
							<span class="panel__label">标题 title</span>
							<el-input v-model="demoTitle" placeholder="提示标题" class="panel__input" clearable />
						</div>
						<div class="panel__row">
							<span class="panel__label">描述 description</span>
							<el-input v-model="demoDesc" placeholder="提示描述" class="panel__input" clearable />
						</div>
						<div class="panel__row">
							<span class="panel__label">图标 showIcon</span>
							<el-switch v-model="demoShowIcon" />
							<span class="panel__label panel__label--gap">关闭 closeable</span>
							<el-switch v-model="demoCloseable" />
						</div>
					</div>
				</template>

				<ApiTable label="Props" :rows="doc.props" show-default name-header="属性" />
				<ApiTable label="Events" :rows="doc.events" />
				<ApiTable label="Slots" :rows="doc.slots" />
				<ApiTable v-if="doc.expose?.length" label="Expose" :rows="doc.expose" />

				<div class="content__pager">
					<RouterLink v-if="nav.prev" class="pager pager--prev" :to="'/components/' + nav.prev.key">
						<span>上一篇</span><strong>{{ nav.prev.title }}</strong>
					</RouterLink>
					<span v-else class="pager pager--ghost"></span>
					<RouterLink v-if="nav.next" class="pager pager--next" :to="'/components/' + nav.next.key">
						<span>下一篇</span><strong>{{ nav.next.title }}</strong>
					</RouterLink>
				</div>
			</div>
			<div v-else class="content content--missing">
				<h1>{{ title }}</h1>
				<p>
					暂无 API 文档数据，请检查 <code>Xq UI X/common/docs.ts</code> 是否维护了
					<code>{{ props.name }}</code> 条目。
				</p>
			</div>

			<footer class="footer">基于 uni-app x 蒸汽模式 · 零第三方依赖 · {{ item?.title ?? '' }}</footer>
		</main>
		<aside class="tocbar">
			<!-- 本页目录（EP 风格，独立列：内容区与手机演示之间） -->
			<nav class="toc">
				<div class="toc__title">本页目录</div>
				<a
					v-for="c in contents"
					:key="c.id"
					class="toc__item"
					:class="['toc__item--lv' + c.level, { 'toc__item--active': activeAnchor === c.id }]"
					:href="'javascript:;'"
					@click="scrollTo(c.id)"
				>
					{{ c.label }}
				</a>
			</nav>
		</aside>
		<aside class="rightbar">
			<DemoPhone :component-key="props.name" :bridge-props="isBridged ? bridge : undefined" />
		</aside>
	</div>
</template>

<style scoped>
.layout {
	height: 100%;
	padding-top: 80px; /* banner 32 + topbar 48 */
	padding-left: 232px;
	display: flex;
}

.main {
	flex: 1;
	min-width: 0;
	overflow-y: auto;
	height: calc(100vh - 80px);
	padding: 32px 44px 60px;
	scroll-behavior: smooth;
	scroll-margin-top: 90px;
}

.content {
	max-width: 860px;
}

.content__title {
	font-size: 26px;
	font-weight: 600;
	margin: 0 0 12px;
}

.content h2,
.content__h2 {
	font-size: 20px;
	font-weight: 600;
	margin: 40px 0 14px;
	scroll-margin-top: 90px;
}

.content__summary {
	font-size: 14px;
	color: var(--docs-text-2);
	line-height: 1.8;
	margin: 0 0 14px;
}

.content__text {
	font-size: 14px;
	color: var(--docs-text-2);
	line-height: 1.8;
	margin: 0 0 16px;
}

.content__badge {
	font-size: 11px;
	color: var(--docs-primary);
	background: var(--docs-primary-weak);
	border-radius: 999px;
	padding: 2px 10px;
	vertical-align: 3px;
	margin-left: 8px;
}

/* 平台兼容徽标行 */
.platforms {
	display: flex;
	flex-wrap: wrap;
	gap: 8px;
	margin: 0 0 8px;
}

.platforms__item {
	display: inline-flex;
	align-items: center;
	gap: 5px;
	font-size: 12px;
	color: var(--docs-success);
	background: var(--docs-success-weak);
	border: 1px solid var(--docs-success-border);
	border-radius: 999px;
	padding: 3px 12px;
	line-height: 1.6;
}

.platforms__item svg {
	margin-top: -1px;
}

/* 参数配置面板 */
.panel {
	border: 1px solid var(--docs-border);
	border-radius: 8px;
	padding: 14px 16px;
	display: flex;
	flex-direction: column;
	gap: 12px;
	background: var(--docs-bg-soft);
}

.panel__row {
	display: flex;
	align-items: center;
	gap: 8px;
	flex-wrap: wrap;
}

.panel__label {
	font-size: 13px;
	color: var(--docs-text-2);
	min-width: 110px;
}

.panel__label--gap {
	margin-left: 16px;
}

.panel__input {
	flex: 1;
	min-width: 200px;
	max-width: 420px;
}

/* 上一篇 / 下一篇 */
.content__pager {
	display: flex;
	justify-content: space-between;
	gap: 16px;
	margin-top: 48px;
}

.pager {
	display: flex;
	flex-direction: column;
	gap: 4px;
	border: 1px solid var(--docs-border);
	border-radius: 8px;
	padding: 12px 18px;
	min-width: 180px;
	font-size: 12px;
	color: var(--docs-text-3);
	transition:
		border-color 0.15s,
		box-shadow 0.15s;
}

.pager:hover {
	border-color: var(--docs-primary);
	box-shadow: 0 2px 10px var(--docs-primary-weak);
}

.pager strong {
	font-size: 14px;
	color: var(--docs-text);
}

.pager--next {
	text-align: right;
}

.pager--ghost {
	border: none;
}

.footer {
	margin-top: 64px;
	padding-top: 20px;
	border-top: 1px solid var(--docs-border);
	font-size: 12px;
	color: var(--docs-text-3);
}

.content--missing p {
	color: var(--docs-text-2);
	line-height: 1.8;
}

/* 本页目录列（内容区与手机演示之间的空白区） */
.tocbar {
	width: 190px;
	flex-shrink: 0;
	padding: 32px 16px 24px 8px;
	overflow-y: auto;
	height: calc(100vh - 80px);
}

/* 手机演示列 */
.rightbar {
	width: 500px;
	flex-shrink: 0;
	display: flex;
	justify-content: center;
	padding: 24px 16px;
	overflow-y: auto;
	height: calc(100vh - 80px);
}

/* EP 风格本页目录 */
.toc {
	align-self: stretch;
	border-left: 2px solid var(--docs-border);
	padding-left: 12px;
	display: flex;
	flex-direction: column;
	gap: 2px;
}

.toc__title {
	font-size: 12px;
	font-weight: 700;
	color: var(--docs-text);
	letter-spacing: 0.04em;
	padding: 2px 0 6px;
}

.toc__item {
	font-size: 12.5px;
	color: var(--docs-text-2);
	padding: 3px 10px;
	border-radius: 0 6px 6px 0;
	cursor: pointer;
	line-height: 1.6;
	white-space: nowrap;
	overflow: hidden;
	text-overflow: ellipsis;
	transition: color 0.12s;
}

.toc__item:hover {
	color: var(--docs-primary);
}

.toc__item--active {
	color: var(--docs-primary);
	font-weight: 600;
	background: var(--docs-primary-weak);
}

.toc__item--lv2 {
	padding-left: 24px;
	font-size: 12px;
	color: var(--docs-text-3);
}

.toc__item--lv2.toc__item--active {
	color: var(--docs-primary);
}

@media (max-width: 1350px) {
	.rightbar {
		display: none;
	}
}

@media (max-width: 900px) {
	.tocbar {
		display: none;
	}
	.layout {
		padding-left: 0;
	}
}
</style>
