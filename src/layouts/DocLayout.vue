<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import type { ComponentDoc } from '@docs-data'
import docs from '@docs-data'
import { findItem, neighbors } from '@/data/components'
import TheSidebar from '@/components/TheSidebar.vue'
import TheTopbar from '@/components/TheTopbar.vue'
import DemoPhone from '@/components/DemoPhone.vue'
import ApiTable from '@/components/ApiTable.vue'

const props = defineProps<{ name: string }>()

const doc = computed<ComponentDoc | null>(() => (docs as Record<string, ComponentDoc>)[props.name] ?? null)
const item = computed(() => findItem(props.name))
const title = computed(() => item.value?.title ?? 'xq-' + props.name)
const { prev, next } = neighbors(props.name)

// 平台兼容性（全组件一致：五端编译通过）
const platforms = [
	{ name: 'App', ok: true },
	{ name: 'H5', ok: true },
	{ name: '微信小程序', ok: true },
	{ name: 'iOS', ok: true },
	{ name: '鸿蒙', ok: true },
]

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
</script>

<template>
	<div class="layout">
		<TheTopbar />
		<TheSidebar />
		<main class="main">
			<div v-if="doc" class="content">
				<h1>{{ title }}</h1>
				<p class="content__summary">{{ doc.summary }}</p>

				<h2>说明</h2>
				<p class="content__text">{{ doc.summary }}</p>

				<h2>兼容性</h2>
				<table class="compat">
					<thead>
						<tr>
							<th>平台</th>
							<th>支持情况</th>
						</tr>
					</thead>
					<tbody>
						<tr v-for="p in platforms" :key="p.name">
							<td>{{ p.name }}</td>
							<td><span class="compat__ok">✓ 支持</span></td>
						</tr>
					</tbody>
				</table>

				<template v-if="doc.props.length">
					<h2>基础用法</h2>
					<p class="content__text">
						参考右侧在线演示；完整示例代码见组件库演示页
						<code>components/demo-{{ props.name }}/</code>。
					</p>
				</template>

				<!-- alert-tips 参数桥演示面板（打样） -->
				<template v-if="isBridged">
					<h2>参数配置 <span class="content__badge">演示</span></h2>
					<div class="panel">
						<div class="panel__row">
							<span class="panel__label">主题 type</span>
							<button
								v-for="t in typeOptions"
								:key="t"
								class="panel__opt"
								:class="{ 'panel__opt--on': demoType === t }"
								@click="demoType = t"
							>
								{{ t }}
							</button>
						</div>
						<div class="panel__row">
							<span class="panel__label">外观 effect</span>
							<button
								v-for="e in effectOptions"
								:key="e"
								class="panel__opt"
								:class="{ 'panel__opt--on': demoEffect === e }"
								@click="demoEffect = e"
							>
								{{ e }}
							</button>
						</div>
						<div class="panel__row">
							<span class="panel__label">标题 title</span>
							<input v-model="demoTitle" class="panel__input" type="text" />
						</div>
						<div class="panel__row">
							<span class="panel__label">描述 description</span>
							<input v-model="demoDesc" class="panel__input" type="text" />
						</div>
						<div class="panel__row">
							<span class="panel__label">图标 showIcon</span>
							<button
								class="panel__opt"
								:class="{ 'panel__opt--on': demoShowIcon }"
								@click="demoShowIcon = !demoShowIcon"
							>
								{{ demoShowIcon ? '显示' : '隐藏' }}
							</button>
							<span class="panel__label panel__label--gap">关闭 closeable</span>
							<button
								class="panel__opt"
								:class="{ 'panel__opt--on': demoCloseable }"
								@click="demoCloseable = !demoCloseable"
							>
								{{ demoCloseable ? '是' : '否' }}
							</button>
						</div>
					</div>
				</template>

				<ApiTable label="Props" :rows="doc.props" show-default name-header="属性" />
				<ApiTable label="Events" :rows="doc.events" />
				<ApiTable label="Slots" :rows="doc.slots" />
				<ApiTable v-if="doc.expose?.length" label="Expose" :rows="doc.expose" />

				<div class="content__pager">
					<RouterLink v-if="prev" class="pager pager--prev" :to="'/components/' + prev.key">
						<span>上一篇</span><strong>{{ prev.title }}</strong>
					</RouterLink>
					<span v-else class="pager pager--ghost"></span>
					<RouterLink v-if="next" class="pager pager--next" :to="'/components/' + next.key">
						<span>下一篇</span><strong>{{ next.title }}</strong>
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
	padding: 28px 36px 60px;
	scroll-behavior: smooth;
}

.content {
	max-width: 760px;
}

.content h1 {
	font-size: 26px;
	margin: 0 0 12px;
}

.content h2 {
	font-size: 19px;
	margin: 34px 0 12px;
}

.content__summary {
	font-size: 14px;
	color: var(--docs-text-2);
	line-height: 1.8;
	margin: 0 0 8px;
}

.content__text {
	font-size: 14px;
	color: var(--docs-text-2);
	line-height: 1.8;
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

.compat {
	border-collapse: collapse;
	font-size: 13.5px;
	min-width: 320px;
}

.compat th,
.compat td {
	padding: 8px 20px;
	border: 1px solid var(--docs-border);
	text-align: center;
}

.compat th {
	background: var(--docs-bg-soft);
	color: var(--docs-text-2);
}

.compat__ok {
	color: #22b573;
	font-weight: 600;
}

/* 参数配置面板 */
.panel {
	border: 1px solid var(--docs-border);
	border-radius: 10px;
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

.panel__opt {
	border: 1px solid var(--docs-border);
	background: var(--docs-bg);
	color: var(--docs-text-2);
	font-size: 12.5px;
	padding: 5px 14px;
	border-radius: 6px;
	cursor: pointer;
}

.panel__opt:hover {
	border-color: var(--docs-primary);
	color: var(--docs-primary);
}

.panel__opt--on {
	background: var(--docs-primary);
	border-color: var(--docs-primary);
	color: #fff;
	font-weight: 600;
}

.panel__input {
	flex: 1;
	min-width: 200px;
	height: 30px;
	border: 1px solid var(--docs-border);
	border-radius: 6px;
	padding: 0 10px;
	font-size: 13px;
	background: var(--docs-bg);
	color: var(--docs-text);
	outline: none;
}

.panel__input:focus {
	border-color: var(--docs-primary);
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
	border-radius: 10px;
	padding: 12px 18px;
	min-width: 180px;
	font-size: 12px;
	color: var(--docs-text-3);
	transition: border-color 0.15s;
}

.pager:hover {
	border-color: var(--docs-primary);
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

.rightbar {
	width: 340px;
	flex-shrink: 0;
	display: flex;
	align-items: flex-start;
	justify-content: center;
	padding: 24px 16px;
}

@media (max-width: 900px) {
	.rightbar {
		display: none;
	}
	.layout {
		padding-left: 0;
	}
}
</style>
