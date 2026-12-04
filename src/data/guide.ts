/**
 * 接入指南（/guide/:section）内容数据源。
 * 与 `Xq UI X/docs/COMPONENTS.md` 的对应章节保持一致。
 */
import { docGroups } from './components'

/** 组件总数从侧边栏数据源推导，避免文案与列表漂移 */
export const COMPONENT_COUNT = docGroups.reduce((n, g) => n + g.items.length, 0)

export interface GuideCode {
	/** 代码块标题；缺省时回退到所属 block 的 heading */
	title?: string
	description?: string
	code: string
	lang?: 'ts' | 'vue' | 'json' | 'css'
}

export interface GuideBlock {
	heading?: string
	/** 正文段落（支持行内 `code`） */
	paragraphs?: string[]
	/** 表格：headers + rows */
	table?: { headers: string[]; rows: string[][] }
	/** 无序列表 */
	list?: string[]
	/** 有序列表 */
	ordered?: string[]
	code?: GuideCode
}

export interface GuideSection {
	key: string
	title: string
	summary: string
	blocks: GuideBlock[]
}

export const guideSections: GuideSection[] = [
	{
		key: 'install',
		title: '安装与接入',
		summary: '三步接入：安装入口、引入主题样式、直接使用组件。',
		blocks: [
			{
				paragraphs: [
					'组件库本体位于 `uni_modules/xq-ui/`，符合 easycom 规范，可独立上架 DCloud 插件市场。组件按 easycom 自动注册，模板中直接使用，无需 import。',
					'环境要求：HBuilderX ≥ 5.25；uni-app x 蒸汽模式（`"uni-app-x": { "vapor": true }`）；仅 TS / JS。',
				],
			},
			{
				heading: '1. 安装入口（main.ts）',
				code: {
					title: 'app.use(xqUi, options)',
					lang: 'ts',
					code: `import App from './App.uvue'
import { createSSRApp } from 'vue'
// 必须使用命名导入
import { xqUi } from '@/uni_modules/xq-ui'
import themes from './xq-ui.theme'

export function createApp() {
	const app = createSSRApp(App)
	app.use(xqUi, {
		// 主题：三种形态见「主题系统」
		theme: {
			themes, // XqTheme[]；不传则只用内置主题
			defaultTheme: 'xq',
			defaultDarkMode: 'auto', // 'auto' | 'light' | 'dark'
			isForce: false, // true 时每次启动都使用上面的默认值
		},
		// 国际化：见「国际化」
		locale: {
			defaultLocale: 'zh-CN',
		},
		config: {
			unit: 'px', // 'px' | 'rpx'，数字尺寸默认补的单位
		},
		debugMode: false,
	})
	return { app }
}`,
				},
			},
			{
				heading: '2. 引入主题样式（App.uvue）',
				code: {
					lang: 'vue',
					code: `<script setup lang="ts">
	import { initTheme } from '@/uni_modules/xq-ui'

	onLaunch(() => {
		initTheme()
	})
</script>

<style lang="scss">
	@import '@/uni_modules/xq-ui/theme/index.scss';
</style>`,
				},
			},
			{
				heading: '3. 使用组件',
				code: {
					lang: 'vue',
					code: `<template>
	<view class="page">
		<xq-button type="primary" @click="onTap">主要按钮</xq-button>
		<xq-input v-model="name" placeholder="请输入姓名" clearable />
		<xq-switch v-model="enabled" />
	</view>
</template>`,
				},
			},
			{
				heading: '全局配置项（XqOptions）',
				table: {
					headers: ['字段', '类型', '默认值', '说明'],
					rows: [
						['config.unit', "'px' | 'rpx'", "'px'", '数字尺寸默认补的单位'],
						['theme', 'XqTheme[] | XqThemeOptions | 扁平单主题', '内置主题', '见「主题系统」'],
						['theme.defaultDarkMode', "'auto' | 'light' | 'dark'", "'auto'", '首次启动使用的主题模式'],
						['theme.isForce', 'boolean', 'false', 'true 时忽略用户已保存的主题选择'],
						['locale', 'string | XqLocale[] | XqLocaleOptions', '内置 zh-CN / en-US', '见「国际化」'],
						['debugMode', 'boolean | XqDebugLevel | XqDebugLevel[]', 'false', '打开组件库内部日志'],
					],
				},
			},
		],
	},
	{
		key: 'platforms',
		title: '平台支持',
		summary: `全部 ${COMPONENT_COUNT} 个组件按同一套约束编写，一次开发编译到全部平台；每个组件页顶部的平台标签与此一致。`,
		blocks: [
			{
				table: {
					headers: ['平台', '渲染模式', '编译', '实测', '暗黑跟随系统', '备注'],
					rows: [
						['App-Android', '蒸汽模式 · 字节码', '✅', '✅ 真机', '✅ setAppTheme + 媒体查询', '需项目开启 darkmode'],
						['App-iOS', '蒸汽模式 · 字节码', '✅', '编译通过', '✅ 同上', '—'],
						['App-Harmony', '蒸汽模式 · 字节码', '✅', '编译通过', '✅ 同上', '—'],
						['Web（H5）', 'VDOM', '✅', '✅ 浏览器', '✅ prefers-color-scheme', '—'],
						['微信小程序', 'VDOM', '✅', '开发者工具', '✅ getSystemInfoSync().theme', '需 mp-weixin.darkmode: true'],
						['支付宝小程序', 'VDOM', '✅', '编译通过', '✅ getSystemInfoSync().theme', '需 mp-alipay.darkmode: true'],
						['百度 / 抖音 / QQ 小程序', 'VDOM', '✅', '编译通过', '视宿主实现', '按微信同款约束编写'],
					],
				},
			},
			{
				heading: '支付宝小程序说明',
				ordered: [
					'支付宝**不支持** `uni.getAppBaseInfo`、`uni.onThemeChange`。组件库已适配：小程序端统一用 `uni.getSystemInfoSync().theme` 读系统主题，监听 API 不存在时静默跳过。',
					'要让 `theme` 字段有值，必须在 `manifest.json` 的 `mp-alipay` 节点下声明 `"darkmode": true`，并提供 `theme.json`（与微信一致）。',
					'组件库内所有依赖 DOM 的逻辑都在运行时以 `typeof document !== \'undefined\'` / `hasDom()` 守卫，支付宝端自动走非 DOM 分支。',
				],
			},
			{
				heading: 'manifest.json 配置暗黑',
				code: {
					lang: 'json',
					code: `{
	"mp-weixin": { "appid": "wx...", "usingComponents": true, "darkmode": true },
	"mp-alipay": { "usingComponents": true, "darkmode": true }
}`,
				},
			},
			{
				heading: 'theme.json（小程序原生导航栏 / 背景跟随暗黑）',
				code: {
					lang: 'json',
					code: `{
	"light": { "navBgColor": "#ffffff", "navTxtStyle": "black", "bgColor": "#f3f4f6" },
	"dark": { "navBgColor": "#1f2937", "navTxtStyle": "white", "bgColor": "#111827" }
}`,
				},
			},
			{
				paragraphs: [
					'**条件编译约定**：`#ifdef APP` 为蒸汽模式三端；`#ifdef WEB` 为 Web；`#ifdef MP` 覆盖全部小程序（含支付宝）。组件库不使用 `#ifdef MP-WEIXIN` 之类的单平台分支，保证新增小程序平台零改动。',
				],
			},
		],
	},
	{
		key: 'typescript',
		title: '类型导入',
		summary: '全部公共类型从统一出口导出，支持外部 import type，零运行时副作用。',
		blocks: [
			{
				paragraphs: [
					'组件库全面拥抱 TS。每个组件目录下都有 `types.ts`，全部公共类型通过 `uni_modules/xq-ui/types/index.ts` 统一导出，可从包根直接 `import type`。',
				],
			},
			{
				code: {
					title: '从包根导入（推荐）',
					lang: 'ts',
					code: `import type {
	// 安装选项
	XqOptions, XqTheme, XqThemeColor, XqThemeOptions, DarkMode,
	// 国际化
	XqLocale, XqLocaleSchema, XqLocaleKey, XqLocaleNamespace,
	// 组件 Props / 数据结构
	XqButtonType, XqPickerOption, XqTableColumn, XqFormRule, XqUploadFile,
	// 组件实例（模板 ref 的类型）
	XqFormInstance, XqTableBaseInstance, XqCalendarInstance, XqTooltipInstance,
	// Hooks 返回值
	XqUseToast, XqUseModal, XqNamespacedT,
	// 请求层
	RequestOptions, RequestConfig, RequestInterceptor,
} from '@/uni_modules/xq-ui'

// 也可以直接从 types 目录导入
import type { XqButtonType } from '@/uni_modules/xq-ui/types'`,
				},
			},
			{
				heading: '模板 ref 的类型',
				paragraphs: ['有 `defineExpose` 的组件都提供对应的 `Xq*Instance` 接口。'],
				code: {
					lang: 'vue',
					code: `<template>
	<xq-form ref="formRef">
		<xq-calendar ref="calendarRef" />
		<xq-tooltip ref="tooltipRef" content="提示" />
	</xq-form>
</template>

<script setup lang="ts">
	import { ref } from 'vue'
	import type { XqFormInstance, XqCalendarInstance, XqTooltipInstance } from '@/uni_modules/xq-ui'

	const formRef = ref<XqFormInstance | null>(null)
	const calendarRef = ref<XqCalendarInstance | null>(null)
	const tooltipRef = ref<XqTooltipInstance | null>(null)

	const submit = async () => {
		const valid = await formRef.value?.validate()
		if (valid !== true) return
		calendarRef.value?.open()
	}
</script>`,
				},
			},
			{
				heading: '类型分类速查',
				table: {
					headers: ['分类', '代表类型', '说明'],
					rows: [
						['安装 / 主题', 'XqOptions XqTheme XqThemeColor XqThemeOptions DarkMode RootPayload', 'app.use 入参与运行时主题 API'],
						['国际化', 'XqLocale XqLocaleSchema XqLocaleKey XqLocaleNamespace XqTReplacements', '语言包结构与强类型键名'],
						['运行时配置', 'XqConfig XqSize XqZIndexConfig XqDebugMode', 'setConfig / z-index'],
						['Hooks', 'XqUseToast XqUseModal XqFormInjectResult XqCountDownOptions XqRouterConfig', 'composable 返回值'],
						['请求', 'RequestOptions RequestConfig RequestInterceptor RequestMeta HttpPluginOptions', 'http / Request'],
						['组件', 'Xq*Props Xq*Instance Xq*Event 及各组件数据结构', '每个组件目录下的 types.ts'],
						['工具数据结构', 'XqFileSource ResolvedFile XqFileErrorCode MdNode CsvResult XlsxResult XqColorParsed', '工具函数的入参 / 返回'],
					],
				},
			},
			{
				heading: '有意设计的类型约束',
				list: [
					'`XqPickerOption.raw`、`XqUploadFile.response`、`XqFormValue` 为 `unknown`：组件只透传、不解析其结构，读取具体字段前请 `typeof` 收窄或断言，例如 `(item.response as { url: string }).url`。',
					'语言包键名是**强类型**的：`useLocale(\'xqModal\').t(\'confirmText\')` 拼错键名会在编辑器直接报红（由 zh-CN 语言包自动推导）。',
					'`XqTableRow` / `XqCardIndex` / `XqPathContainer` 有意保留 `Record<string, any>`：它们是业务数据的容器类型，表格的 sortMethod / formatter 等回调需要直接 `row.xxx` 取值。',
				],
			},
		],
	},
	{
		key: 'i18n',
		title: '国际化',
		summary: '组件库内置独立 i18n，zh-CN / en-US 严格对齐；所有组件内置文字都走 i18n，切换即时生效。',
		blocks: [
			{
				paragraphs: [
					'组件库内置一套独立的 i18n（与业务方的 vue-i18n 互不干扰）。两套内置文案键集合完全一致，由 `XqLocaleSchema` 类型约束保证。',
				],
			},
			{
				heading: '三种接入形态',
				code: {
					lang: 'ts',
					code: `// ① 只要默认语言
app.use(xqUi, { locale: 'en-US' })

// ② 部分覆盖内置文案（同名分组浅合并，嵌套对象再合并一层）
app.use(xqUi, {
	locale: [{ name: 'zh-CN', xqModal: { confirmText: '好的', cancelText: '算了' } }],
})

// ③ 完整配置：覆盖 + 默认语言 + 是否强制
app.use(xqUi, {
	locale: {
		locales: [{ name: 'zh-CN', xqModal: { confirmText: '好的' } }],
		defaultLocale: 'zh-CN',
		isForce: false,
	},
})`,
				},
			},
			{
				heading: '运行时 API',
				code: {
					lang: 'ts',
					code: `import { useLocale, setLocale, initLocales, t } from '@/uni_modules/xq-ui'

// 任意位置（非 setup 内也可）
setLocale('en-US')            // 切换并持久化（key: 'xq-ui-locale'）
t('xqModal.confirmText')      // → 'OK'；键名强类型，拼错报红

// setup 内：带命名空间，key 自动加前缀
const { t, currentLocale, locales } = useLocale('xqModal')
t('confirmText')              // → 'OK'
t('limitToastText', [3])      // 位置插值
t('required', { label: '姓名' }) // 命名插值`,
				},
			},
			{
				heading: '新增一门语言',
				code: {
					lang: 'ts',
					code: `import type { XqLocale, XqLocaleSchema } from '@/uni_modules/xq-ui'

// Partial：只翻译关心的分组，其余回退到内置 zh-CN
const jaJP: XqLocale<Partial<XqLocaleSchema>> = {
	name: 'ja-JP',
	label: '日本語',
	xqModal: { title: 'ヒント', content: '内容', confirmText: 'OK', cancelText: 'キャンセル' },
}
app.use(xqUi, { locale: { locales: [jaJP], defaultLocale: 'ja-JP' } })`,
				},
			},
			{
				list: [
					'未翻译的分组会按 zh-CN 兜底显示。语言包结构（`XqLocaleSchema`）由 `locale/lang/zh-CN.ts` 推导，**en-US 必须与 zh-CN 键集合一致**。',
					'绝大多数带文案的组件同时提供 props（如 `placeholder` / `confirmText`），**props 非空时优先于 i18n**；传空串即回退到当前语言的内置文案。',
				],
			},
		],
	},
	{
		key: 'theme',
		title: '主题系统',
		summary: 'SCSS 变量 + CSS 自定义属性双轨；主题只需给亮色主色族，暗色由库自动推导；useTheme 运行时切换并持久化。',
		blocks: [
			{
				heading: '三种形态',
				code: {
					lang: 'ts',
					code: `import type { XqTheme } from '@/uni_modules/xq-ui'

// ① 多主题数组
const themes: XqTheme[] = [
	{ name: 'xq', color: { primary: '#4080ff' } },
	{ name: 'purple', label: '紫色', color: { primary: '#7c3aed', primaryLight: '#f1e9fe', primaryDark: '#5b21b6', primaryDisabled: '#c4b0e8' } },
]
app.use(xqUi, { theme: { themes, defaultTheme: 'purple', defaultDarkMode: 'auto', isForce: false } })

// ② 扁平单主题：字段直接视为颜色 token
app.use(xqUi, { theme: { primary: '#7c3aed', primaryLight: '#f1e9fe' } })

// ③ 顶层共享变量：广播到全部主题
app.use(xqUi, { theme: { themes, css: { '--brand-radius': '12px' } } })`,
				},
			},
			{
				heading: '运行时 API',
				code: {
					lang: 'ts',
					code: `import { useTheme } from '@/uni_modules/xq-ui'
// setDarkMode / toggleDarkMode / initTheme 也可直接从包根导入
import { setDarkMode, toggleDarkMode } from '@/uni_modules/xq-ui'

const {
	currentTheme, // 当前主题（响应式）
	themes,       // 全部可用主题
	isDark,       // 当前是否暗黑态
	darkMode,     // 'auto' | 'light' | 'dark'
	cssVars,      // 运行期 --xq-* 变量表
	rootClass,    // 绑定到页面根节点的类名
	setTheme,     // 切换主题并持久化
	setThemeColor, // 运行时改色（不持久化）
} = useTheme()

setDarkMode('dark')
toggleDarkMode()`,
				},
			},
			{
				heading: '在样式中使用变量',
				paragraphs: ['组件内一律消费 `var(--xq-xxx, 回退值)`。**必须带回退值**——App 端要求 `var()` 第二参数兜底，且变量值里不能再套 `var()`。'],
				code: {
					lang: 'css',
					code: `.my-box {
	background-color: var(--xq-bg-color-white, #ffffff);
	color: var(--xq-text-color, #303133);
	border-radius: var(--xq-border-radius-base, 6px);
}`,
				},
			},
			{
				heading: '常用变量速查',
				table: {
					headers: ['分组', '变量'],
					rows: [
						['类型色', '--xq-color-primary / -success / -warning / -error / -info，各带 -dark、-disabled、-light 派生'],
						['文字', '--xq-text-color（标题）、-content（正文）、-tips（提示）、-light（占位）、-inverse（反色）'],
						['背景', '--xq-bg-color（页面底）、--xq-bg-color-white（卡片）、--xq-bg-color-gray-light'],
						['边框 / 分隔', '--xq-border-color、--xq-divider-color、--xq-mask-color'],
						['字号', '--xq-font-size-xs(10px) / -sm(12px) / -base(14px) / -md(15px) / -lg(16px) / -xl(18px)'],
						['圆角', '--xq-border-radius-sm(4px) / -base(6px) / -lg(10px) / -round(999px)'],
						['间距', '--xq-spacing-xs(4px) / -sm(8px) / -md(12px) / -lg(16px) / -xl(24px)'],
						['主题标记', '--xq-theme-mode（light / dark）'],
					],
				},
			},
			{
				list: [
					'暗色推导：主题只给了亮色时，暗色 = 亮色与基线暗色按比例混合，结构性 token（背景 / 文字 / 边框）直接取基线暗色；也可用 `darkColor` 显式指定。',
					'原生导航栏、tabBar、`pages.json` 页面背景色不受 CSS 变量控制，需项目提供 `theme.json` 并用 `@变量` 引用。',
				],
			},
		],
	},
]

export function findSection(key: string): GuideSection | undefined {
	return guideSections.find((s) => s.key === key)
}
