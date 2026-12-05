<script setup lang="ts">
import { computed, onBeforeUnmount, watch } from 'vue'
import type { ComponentPublicInstance } from 'vue'
import { useRouter } from 'vue-router'
import { demoUrl, keyByRoute } from '@/data/demo-routes'

const props = defineProps<{
	/** 组件 key，用于解析演示页路由 */
	componentKey: string
	/** 文档站 → H5 参数桥：传入即通过 postMessage 下发（空对象不发送） */
	bridgeProps?: Record<string, unknown>
}>()

const router = useRouter()
const url = computed(() => demoUrl(props.componentKey))

let frame: HTMLIFrameElement | null = null

/** iframe 内演示页导航（返回 / 进入另一组件）→ 反查组件 key → 文档站路由跟随 */
function onHashChange() {
	let raw = ''
	try {
		raw = frame?.contentWindow?.location.hash ?? ''
	} catch {
		return // 外链演示站跨域时不可读 location，静默跳过
	}
	const route = raw.replace(/^#\/?/, '').split('?')[0]
	if (!route) return
	const key = keyByRoute(route)
	if (key && key !== props.componentKey) router.push('/components/' + key)
}

function bindFrame() {
	try {
		frame?.contentWindow?.removeEventListener('hashchange', onHashChange)
		frame?.contentWindow?.addEventListener('hashchange', onHashChange)
	} catch {
		/* 跨域时无法注入监听，忽略 */
	}
}

function onFrame(el: Element | ComponentPublicInstance | null) {
	frame = el instanceof HTMLIFrameElement ? el : null
}

// 参数桥：bridgeProps 变化后转发给 iframe 内的演示页（同源 postMessage）
function sendBridge() {
	if (!frame || !props.bridgeProps) return
	try {
		frame.contentWindow?.postMessage(
			{ source: 'xq-ui-docs', type: 'setProps', props: props.bridgeProps },
			'*',
		)
	} catch {
		/* iframe 未就绪时忽略 */
	}
}

watch(
	() => props.bridgeProps,
	() => sendBridge(),
	{ deep: true },
)

function onLoad() {
	// 页面加载完成后立即下发一次当前参数
	sendBridge()
	// 监听 iframe 内 hash 路由变化：演示应用里返回 / 进别的组件时，文档站左侧同步跟随
	bindFrame()
}

onBeforeUnmount(() => {
	frame?.contentWindow?.removeEventListener('hashchange', onHashChange)
})
</script>

<template>
	<div class="phone">
		<div class="phone__notch"></div>
		<div class="phone__screen">
			<div class="phone__statusbar">
				<span>9:41</span>
				<span class="phone__status-icons">📶 🔋</span>
			</div>
			<div class="phone__body">
				<iframe
					v-if="url"
					:ref="onFrame"
					class="phone__frame"
					:src="url"
					frameborder="0"
					@load="onLoad"
				></iframe>
				<div v-else class="phone__empty">
					<p>该组件暂无在线演示</p>
					<p class="phone__empty-sub">可在 HBuilderX 中运行示例应用查看</p>
				</div>
			</div>
		</div>
	</div>
</template>

<style scoped>
.phone {
	width: 420px;
	height: min(840px, calc(100vh - 128px));
	background: var(--docs-phone-bezel);
	border-radius: 48px;
	padding: 14px;
	box-shadow:
		0 12px 40px rgba(0, 0, 0, 0.2),
		inset 0 0 0 2px rgba(255, 255, 255, 0.06);
	position: relative;
	flex-shrink: 0;
}

.phone__notch {
	position: absolute;
	top: 14px;
	left: 50%;
	transform: translateX(-50%);
	width: 150px;
	height: 30px;
	background: var(--docs-phone-bezel);
	border-radius: 0 0 18px 18px;
	z-index: 2;
	pointer-events: none;
}

.phone__screen {
	width: 100%;
	height: 100%;
	border-radius: 36px;
	background: var(--docs-bg-soft);
	overflow: hidden;
	display: flex;
	flex-direction: column;
}

.phone__statusbar {
	height: 40px;
	display: flex;
	align-items: center;
	justify-content: space-between;
	padding: 0 22px;
	font-size: 13px;
	font-weight: 600;
	color: var(--docs-text);
	flex-shrink: 0;
}

.phone__status-icons {
	font-size: 12px;
}

.phone__body {
	flex: 1;
	overflow: hidden;
	display: flex;
	flex-direction: column;
}

.phone__frame {
	flex: 1;
	width: 100%;
	border: none;
}

.phone__empty {
	flex: 1;
	display: flex;
	flex-direction: column;
	align-items: center;
	justify-content: center;
	gap: 6px;
	color: var(--docs-text-3);
	font-size: 15px;
	padding: 20px;
	text-align: center;
}

.phone__empty-sub {
	font-size: 14px;
	color: var(--docs-text-3);
	opacity: 0.8;
}


</style>
