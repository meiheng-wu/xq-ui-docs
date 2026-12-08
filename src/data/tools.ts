/**
 * 工具 API 详页数据源（/tools/:key，每个导出方法一页）。
 *
 * 结构：toolGroups（侧栏分组）→ toolItems（每方法一页：签名 / 参数 / 返回 / 示例 / 注意）。
 * 所有签名与行为均按 `uni_modules/xq-ui/libs/` 源码逐一核对；方法从包根
 * `@/uni_modules/xq-ui` 导入，或安装后经 `uni.$xq` / `this.$xq` 访问（以 $xq 速查页为准）。
 */
import type { GuideCode } from './guide'

/** 单个参数说明行 */
export interface ToolParam {
	/** 参数名 */
	name: string
	/** 类型签名 */
	type: string
	/** 默认值（无可省字段留空） */
	defaultValue: string
	/** 说明 */
	desc: string
}

export interface ToolItem {
	/** 路由 key（/tools/<key>） */
	key: string
	/** 侧栏与方法页标题 */
	title: string
	/** 一句话说明 */
	summary: string
	/** 函数签名（不含 import） */
	signature: string
	/** 所属库文件（定位源码用） */
	source: string
	/** 参数表 */
	params?: ToolParam[]
	/** 返回值说明 */
	returns?: string
	/** 用法示例 */
	example: GuideCode
	/** 注意事项 / 平台差异 */
	notes?: string[]
	/** 是否仅 $xq 上存在（不从包根导出） */
	xqOnly?: boolean
}

export interface ToolGroup {
	/** 分组 key（保留：汇总页路由用） */
	key: string
	/** 分组名（侧栏组标题） */
	name: string
	/** 分组简介 */
	summary: string
	items: ToolItem[]
}

export const toolGroups: ToolGroup[] = [
	{
		key: 'overview',
		name: '总览',
		summary: '全局对象与访问方式',
		items: [
			{
				key: 'global',
				title: '$xq 全局对象',
				summary: '安装后自动挂载 `uni.$xq` 与 `this.$xq`，任意位置零导入调用；也可从包根按需导入（Tree-shaking 更友好）。',
				signature: 'uni.$xq.<method>(...)',
				source: 'libs/index.ts（$xq 挂载对象）',
				example: {
					title: '三种等价访问方式',
					lang: 'ts',
					code: `import { timeFormat } from '@/uni_modules/xq-ui'   // ① 按需导入（推荐）

uni.$xq.timeFormat(Date.now(), 'yyyy-mm-dd')       // ② 全局对象

// ③ Options API 内
export default {
	methods: {
		format() {
			return this.$xq.timeFormat(new Date(), 'yyyy-mm-dd')
		},
	},
}`,
				},
				notes: [
					'$xq 字段全集见本组下方「$xq 字段速查」页；$xq 上另有 `date`（timeFormat 别名）、`type`（主题类型列表）等便捷字段。',
					'全局对象在 `app.use(xqUi)` 之后可用；未安装时请使用按需导入。',
				],
			},
		],
	},
	{
		key: 'datetime',
		name: '时间与日期',
		summary: '格式化与相对时间',
		items: [
			{
				key: 'timeFormat',
				title: 'timeFormat 时间格式化',
				summary: '任意时间输入格式化为字符串，不依赖 dayjs；自动识别两套占位符风格。',
				signature: 'timeFormat(date: Date | number | string | null | undefined, format?: string): string',
				source: 'libs/function/timeFormat.ts',
				params: [
					{ name: 'date', type: 'Date | number | string | null | undefined', defaultValue: '', desc: '时间输入：Date 对象、毫秒时间戳、可解析字符串；空值返回空串' },
					{ name: 'format', type: 'string', defaultValue: "'yyyy-mm-dd hh:MM:ss'", desc: '占位符模板，见下方两种风格' },
				],
				returns: "格式化后的时间字符串；输入为空或无法解析时返回空串 ''",
				example: {
					lang: 'ts',
					code: `import { timeFormat } from '@/uni_modules/xq-ui'

// 经典风格（模板含 yyyy）：mm=月、MM=分、hh=时
timeFormat(new Date(), 'yyyy-mm-dd hh:MM:ss')  // '2026-12-05 10:30:00'
timeFormat(1765000000000, 'yyyy/mm/dd')        // '2026/12/05'

// 常见风格（模板含 YYYY）：MM=月、mm=分、HH=时
timeFormat(new Date(), 'YYYY-MM-DD HH:mm:ss')  // '2026-12-05 10:30:00'`,
				},
				notes: [
					'两种风格按模板里是否出现 `YYYY` / `yyyy` 自动判别，同一次调用不要混用两套占位符。',
					'别名：`formatDate`（同函数）、`$xq.date`。',
				],
			},
			{
				key: 'timeFrom',
				title: 'timeFrom 相对时间',
				summary: '「多久之前」人性化文案：刚刚 / N分钟前 / 昨天 / N个月前…，文案随语言切换。',
				signature: 'timeFrom(dateTime: Date | number | string | null | undefined, format?: string, labels?: Partial<XqTimeFromLabels>): string',
				source: 'libs/function/timeFrom.ts',
				params: [
					{ name: 'dateTime', type: 'Date | number | string | null | undefined', defaultValue: '', desc: '过去的时间点；空值返回空串' },
					{ name: 'format', type: 'string', defaultValue: "'yyyy-mm-dd'", desc: '超过一年回退显示的绝对时间格式' },
					{ name: 'labels', type: 'Partial<XqTimeFromLabels>', defaultValue: '-', desc: '自定义文案：justNow / minutesAgo / hoursAgo / yesterday / daysAgo / monthsAgo / yearsAgo（模板用 {n} 占位）' },
				],
				returns: '相对时间文案，如 `刚刚` / `10分钟前` / `昨天` / `3个月前`；超一年回退 `format` 绝对时间',
				example: {
					lang: 'ts',
					code: `import { timeFrom } from '@/uni_modules/xq-ui'

timeFrom(new Date())                  // '刚刚'
timeFrom(Date.now() - 10 * 60 * 1000) // '10分钟前'
timeFrom('2026-01-01 09:00:00')       // 'N个月前'（按当前时间推算）
timeFrom('2019-01-01', 'yyyy-mm-dd')  // '7年前'；再久回退 '2019-01-01'

// 自定义文案
timeFrom(Date.now() - 600000, 'yyyy-mm-dd', { minutesAgo: '{n} min ago' })`,
				},
			},
		],
	},
	{
		key: 'format',
		name: '格式化',
		summary: '数字 / 文本 / 文件大小',
		items: [
			{
				key: 'formatPrice',
				title: 'formatPrice 金额格式化',
				summary: '千分位分隔 + 指定小数位，可自定义小数点与千分位符号。',
				signature: 'formatPrice(number: number | string, decimals?: number, decimalPoint?: string, thousandsSeparator?: string): string',
				source: 'libs/function/format.ts',
				params: [
					{ name: 'number', type: 'number | string', defaultValue: '', desc: '金额；无法解析出数字成分时返回空串' },
					{ name: 'decimals', type: 'number', defaultValue: '0', desc: '保留小数位（四舍五入，不足补 0）' },
					{ name: 'decimalPoint', type: 'string', defaultValue: "'.'", desc: '小数点符号' },
					{ name: 'thousandsSeparator', type: 'string', defaultValue: "','", desc: '千分位符号' },
				],
				returns: '格式化后的金额字符串',
				example: {
					lang: 'ts',
					code: `import { formatPrice } from '@/uni_modules/xq-ui'

formatPrice(1234.567, 2)        // '1,234.57'
formatPrice(1234567)            // '1,234,567'
formatPrice('abc')              // ''（无数字成分）
formatPrice(1234.5, 2, ',', ' ') // '1 234,50'（欧式风格）`,
				},
			},
			{
				key: 'formatName',
				title: 'formatName 姓名脱敏',
				summary: '两字名藏末字，三字及以上只留首尾。',
				signature: 'formatName(name: string): string',
				source: 'libs/function/format.ts',
				params: [{ name: 'name', type: 'string', defaultValue: '', desc: '姓名；空串返回空串' }],
				returns: '脱敏后的姓名',
				example: {
					lang: 'ts',
					code: `import { formatName } from '@/uni_modules/xq-ui'

formatName('张三')    // '张*'
formatName('张三丰')  // '张*丰'
formatName('欧阳文山') // '欧**山'
formatName('')        // ''`,
				},
			},
			{
				key: 'formatFileSize',
				title: 'formatFileSize 文件大小',
				summary: '字节数转人类可读单位（B / KB / MB / GB / TB），保留两位小数。',
				signature: 'formatFileSize(bytes: number): string',
				source: 'libs/function/format.ts',
				params: [{ name: 'bytes', type: 'number', defaultValue: '', desc: '字节数；负数 / NaN / Infinity 按 0 处理' }],
				returns: '如 `1.50 KB`、`2.00 MB`',
				example: {
					lang: 'ts',
					code: `import { formatFileSize } from '@/uni_modules/xq-ui'

formatFileSize(0)       // '0 B'
formatFileSize(1536)    // '1.50 KB'
formatFileSize(1048576) // '1.00 MB'`,
				},
			},
			{
				key: 'formatNumberShort',
				title: 'formatNumberShort 数字简写',
				summary: '大数缩写：≥1万 → N.Nw，≥1亿 → N.N亿；单位随语言切换，可覆盖。',
				signature: 'formatNumberShort(num: number, units?: Partial<XqNumberShortUnits>): string',
				source: 'libs/function/format.ts',
				params: [
					{ name: 'num', type: 'number', defaultValue: '', desc: '数字' },
					{ name: 'units', type: 'Partial<XqNumberShortUnits>', defaultValue: '-', desc: '覆盖单位文案：tenThousand（默认取内置 w）、hundredMillion（默认 亿 / e）' },
				],
				returns: '简写后的字符串；小于一万原样返回',
				example: {
					lang: 'ts',
					code: `import { formatNumberShort } from '@/uni_modules/xq-ui'

formatNumberShort(12345)               // '1.2w'（zh-CN）
formatNumberShort(123456789)           // '1.2亿'
formatNumberShort(12345, { tenThousand: 'k' }) // '1.2k'`,
				},
				notes: ['语言切换（`setLocale`）后单位自动跟随内置文案。'],
			},
		],
	},
	{
		key: 'validate',
		name: '校验与类型',
		summary: 'test 校验器与类型判断',
		items: [
			{
				key: 'test',
				title: 'test 格式校验器',
				summary: '20+ 常用格式正则校验，表单联动可与 `xq-form` 的 validator 配合。',
				signature: 'test.email(v: string): boolean 等（规则见示例）',
				source: 'libs/function/test.ts',
				params: [{ name: 'v', type: 'string', defaultValue: '', desc: '待校验字符串（类型判断方法为 unknown）' }],
				returns: 'boolean',
				example: {
					title: '格式校验（string 入参）',
					lang: 'ts',
					code: `import { test } from '@/uni_modules/xq-ui'

test.email('a@b.com')        // 邮箱
test.mobile('13800138000')   // 大陆手机号
test.url('https://x.cn')     // URL
test.date('2026-12-05')      // yyyy-mm-dd
test.dateTime('2026-12-05 10:30:00')
test.number('1.5')           // 数字（整数或小数）
test.integer('3')            // 整数
test.decimal('1.5')          // 小数
test.english('abc')          // 纯英文字母
test.chinese('中文')          // 纯中文
test.digits('123')           // 纯数字字符串
test.json('{"a":1}')         // JSON 字符串
test.idCard('110...')        // 18 位身份证（含校验位）
test.carNo('京A12345')       // 车牌（含新能源 8 位）
test.chineseName('张三')     // 中文姓名
test.englishName('Tom')      // 英文姓名
test.landline('010-1234567') // 固定电话
test.postcode('100000')      // 邮编
test.ip('192.168.1.1')       // IPv4
test.colorHex('#4080ff')     // 十六进制颜色
test.qq('12345')             // QQ 号
test.wechat('wx_abc')        // 微信号
test.strongPassword('Abc12345') // 强密码（8-32 位大小写+数字）
test.password('abc123')      // 弱密码（6-18 位字母数字下划线）`,
				},
				notes: ['全部规则同名挂载于 `uni.$xq.test`；`xq-form` 自定义 validator 中可直接引用。'],
			},
			{
				key: 'test-type',
				title: 'test 类型判断',
				summary: 'empty / string / array / object / func / boolean / number / promise / range 等运行时判断，类型谓词可直接收窄。',
				signature: 'test.empty(v: unknown): boolean 等（判断方法入参 unknown）',
				source: 'libs/function/test.ts',
				example: {
					title: '类型判断',
					lang: 'ts',
					code: `import { test, isEmpty, isPlainObject } from '@/uni_modules/xq-ui'

test.empty('')          // true：null / undefined / '' / 空数组 / 空对象
test.string('x')        // true，且收窄为 string
test.array([])          // true
test.object({})         // 普通对象（排除数组 / 类实例）
test.func(() => {})     // 函数
test.boolean(true)
test.number(1)          // 排除 NaN
test.promise(p)         // 有 then 方法
test.range(5, [1, 10])  // 区间判断（含边界）

isEmpty(0)              // false：0 不是空值
isPlainObject({})       // true（字面量对象）`,
				},
			},
		],
	},
	{
		key: 'color',
		name: '颜色处理',
		summary: '主题色读写与颜色换算',
		items: [
			{
				key: 'getColor',
				title: 'getColor 读取主题色',
				summary: '按色名读取当前主题色值（响应式，随 useTheme 切换自动变化）。',
				signature: 'getColor(name: ColorType | string): string',
				source: 'libs/function/color.ts',
				params: [{ name: 'name', type: 'ColorType | string', defaultValue: '', desc: '主题色名：primary / success / warning / error / info 等' }],
				returns: '当前色值；未知名返回空串',
				example: {
					lang: 'ts',
					code: `import { getColor } from '@/uni_modules/xq-ui'

getColor('primary')  // '#3a7afe'（切主题 / 暗黑后自动变化）`,
				},
			},
			{
				key: 'setColor',
				title: 'setColor 运行时改色',
				summary: '直接写入当前主题的色板（仅内存，不持久化）。',
				signature: 'setColor(name: ColorType, value: string): void',
				source: 'libs/function/color.ts',
				params: [
					{ name: 'name', type: 'ColorType', defaultValue: '', desc: '主题色名' },
					{ name: 'value', type: 'string', defaultValue: '', desc: '任意 CSS 颜色值' },
				],
				example: {
					lang: 'ts',
					code: `import { setColor } from '@/uni_modules/xq-ui'

setColor('primary', '#4080ff') // 即刻生效，刷新 / 重启后还原`,
				},
				notes: ['需要持久化请用 `useTheme().setThemeColor`（会写入 storage）。'],
			},
			{
				key: 'resolveThemeColor',
				title: 'resolveThemeColor 色名转 CSS',
				summary: '主题色名转 CSS 变量引用（带回退值）；任意颜色值原样返回。',
				signature: 'resolveThemeColor(name: string): string',
				source: 'libs/function/color.ts',
				params: [{ name: 'name', type: 'string', defaultValue: '', desc: '主题色名或任意 CSS 颜色' }],
				returns: '`var(--xq-color-xxx, <fallback>)` 形式的 CSS 颜色',
				example: {
					lang: 'ts',
					code: `import { resolveThemeColor } from '@/uni_modules/xq-ui'

resolveThemeColor('warning') // 'var(--xq-color-warning, #f7b500)'
resolveThemeColor('#f00')    // '#f00'（原样返回）`,
				},
			},
			{
				key: 'hexToRgb',
				title: 'hexToRgb 颜色换算族',
				summary: 'hex / rgb / rgba 互转与渐变生成：hexToRgb、rgbToHex、colorToRgba、colorGradient、mix。',
				signature: 'hexToRgb(hex: string): { r, g, b } | null 等',
				source: 'libs/function/colorGradient.ts',
				example: {
					title: '颜色换算与渐变',
					lang: 'ts',
					code: `import { hexToRgb, rgbToHex, colorToRgba, colorGradient, mix } from '@/uni_modules/xq-ui'

hexToRgb('#4080ff')             // { r: 64, g: 128, b: 255 }（非法输入 null）
rgbToHex(64, 128, 255)          // '#4080ff'
colorToRgba('#4080ff', 0.5)     // 'rgba(64,128,255,0.5)'
colorGradient('primary', '#fff') // 'linear-gradient(to right, #3a7afe 0%, #ffffff 100%)'
mix('#000000', '#ffffff', 0.5)  // '#808080'（ratio 为 to 的占比）`,
				},
				notes: ['入参可为主题色名（内部先解析成色值）；`colorGradient` 返回 CSS 渐变串，供 slider / progress 渐变条使用。'],
			},
		],
	},
	{
		key: 'data',
		name: '数据结构',
		summary: '深拷贝 / 深合并 / 随机',
		items: [
			{
				key: 'deepClone',
				title: 'deepClone 深拷贝',
				summary: '处理普通对象、数组、Date 与基础类型；其它值（类实例等）原样返回。',
				signature: 'deepClone<T>(value: T): T',
				source: 'libs/function/deepClone.ts',
				params: [{ name: 'value', type: 'T', defaultValue: '', desc: '任意值' }],
				returns: '深拷贝结果（不共享引用）',
				example: {
					lang: 'ts',
					code: `import { deepClone } from '@/uni_modules/xq-ui'

const copy = deepClone({ a: { b: [1, 2], d: new Date() } })
copy.a.b.push(3)  // 原对象不受影响`,
				},
			},
			{
				key: 'deepMerge',
				title: 'deepMerge 深合并',
				summary: '把 source 深合并进 target 并返回 target；嵌套对象递归合并，数组整体替换。',
				signature: 'deepMerge<T extends object>(target: T, source: Record<string, unknown> | null | undefined): T',
				source: 'libs/function/deepMerge.ts',
				params: [
					{ name: 'target', type: 'T', defaultValue: '', desc: '目标对象（会被修改并返回）' },
					{ name: 'source', type: 'Record<string, unknown> | null | undefined', defaultValue: '-', desc: '来源对象；非普通对象直接跳过；值为 undefined 的字段不覆盖' },
				],
				returns: '合并后的 target（同一引用）',
				example: {
					lang: 'ts',
					code: `import { deepMerge } from '@/uni_modules/xq-ui'

deepMerge({ a: { b: 1 } }, { a: { c: 2 } })      // { a: { b: 1, c: 2 } }
deepMerge({ list: [1, 2] }, { list: [3] })       // { list: [3] }（数组整体替换）
deepMerge({ a: 1 }, { a: undefined })            // { a: 1 }（undefined 不覆盖）`,
				},
			},
			{
				key: 'randomArray',
				title: 'randomArray 打乱数组',
				summary: '洗牌算法返回新数组，不修改原数组。',
				signature: 'randomArray<T>(arr: T[]): T[]',
				source: 'libs/function/randomArray.ts',
				params: [{ name: 'arr', type: 'T[]', defaultValue: '', desc: '源数组' }],
				returns: '乱序新数组',
				example: {
					lang: 'ts',
					code: `import { randomArray } from '@/uni_modules/xq-ui'

randomArray([1, 2, 3, 4, 5])  // 如 [3, 1, 5, 2, 4]`,
				},
			},
			{
				key: 'random-guid',
				title: 'random / guid 随机与 ID',
				summary: '区间随机整数与全局唯一 id 生成。',
				signature: 'random(min: number, max: number): number；guid(len?: number, firstU?: boolean, radix?: number): string',
				source: 'libs/function/random.ts · guid.ts',
				params: [
					{ name: 'min / max', type: 'number', defaultValue: '-', desc: 'random：闭区间随机整数；参数非法返回 0' },
					{ name: 'len', type: 'number', defaultValue: '32', desc: 'guid：长度；0 / 缺省生成标准 36 位 uuid 形态（含 - 分隔）' },
					{ name: 'firstU', type: 'boolean', defaultValue: 'true', desc: 'guid：首字符固定为字母 u（规避以数字开头的场景）' },
					{ name: 'radix', type: 'number', defaultValue: '0（=62 进制字符集）', desc: 'guid：进制字符集上限，如 16 / 10' },
				],
				example: {
					lang: 'ts',
					code: `import { random, guid } from '@/uni_modules/xq-ui'

random(1, 10)          // [1, 10] 内随机整数
guid()                 // 32 位唯一串，u 开头
guid(16, true, 16)     // 16 位、十六进制字符集
guid(0, false)         // 标准 36 位 uuid 形态`,
				},
			},
			{
				key: 'trim',
				title: 'trim 去空格',
				summary: '按位置去除空格：两端 / 左 / 右 / 全部。',
				signature: "trim(str: string, pos?: 'both' | 'left' | 'right' | 'all'): string",
				source: 'libs/function/trim.ts',
				params: [
					{ name: 'str', type: 'string', defaultValue: '', desc: '输入字符串；空值返回空串' },
					{ name: 'pos', type: "'both' | 'left' | 'right' | 'all'", defaultValue: "'both'", desc: '去空格位置' },
				],
				example: {
					lang: 'ts',
					code: `import { trim } from '@/uni_modules/xq-ui'

trim('  x  ')          // 'x'（两端）
trim('  x  ', 'left')  // 'x  '
trim(' a b ', 'all')   // 'ab'`,
				},
			},
			{
				key: 'sleep',
				title: 'sleep 延时',
				summary: 'Promise 化延时，用于 async/await 节奏控制。',
				signature: 'sleep(value?: number): Promise<boolean>',
				source: 'libs/function/sleep.ts',
				params: [{ name: 'value', type: 'number', defaultValue: '30', desc: '延时毫秒' }],
				returns: '到时 resolve(true)',
				example: {
					lang: 'ts',
					code: `import { sleep } from '@/uni_modules/xq-ui'

await sleep(300) // 暂停 300ms`,
				},
			},
		],
	},
	{
		key: 'control',
		name: '异步控制',
		summary: '防抖 / 节流',
		items: [
			{
				key: 'debounce',
				title: 'debounce 防抖',
				summary: '停止调用 delay 毫秒后才执行一次；immediate 为 true 时首次立即执行。返回值带 cancel()。',
				signature: 'debounce<T extends (...args: any[]) => any>(fn: T, delay?: number, immediate?: boolean): T & { cancel(): void }',
				source: 'libs/function/debounce.ts',
				params: [
					{ name: 'fn', type: 'T', defaultValue: '', desc: '要防抖的函数（参数 / 返回值类型完整保留推断）' },
					{ name: 'delay', type: 'number', defaultValue: '300', desc: '防抖间隔毫秒' },
					{ name: 'immediate', type: 'boolean', defaultValue: 'false', desc: 'true 时首次调用立即执行，后续等待静默期' },
				],
				returns: '包装后的函数，附带 `cancel()` 立即取消待执行任务',
				example: {
					lang: 'ts',
					code: `import { debounce } from '@/uni_modules/xq-ui'

const onSearch = debounce((kw: string) => doSearch(kw), 300)
onSearch('a'); onSearch('ab') // 只有 'ab' 会在 300ms 静默后执行

const onEnter = debounce(() => submit(), 500, true) // 首次立即执行
onEnter.cancel() // 取消尚未执行的调用`,
				},
			},
			{
				key: 'throttle',
				title: 'throttle 节流',
				summary: '首触立即执行，间隔内的后续调用合并为一次尾部触发（取最后一次参数）。返回值带 cancel()。',
				signature: 'throttle<T extends (...args: any[]) => any>(fn: T, delay?: number): T & { cancel(): void }',
				source: 'libs/function/throttle.ts',
				params: [
					{ name: 'fn', type: 'T', defaultValue: '', desc: '要节流的函数' },
					{ name: 'delay', type: 'number', defaultValue: '300', desc: '节流间隔毫秒' },
				],
				returns: '包装后的函数，附带 `cancel()`（取消尾部触发并重置时间窗，下次调用立即执行）',
				example: {
					lang: 'ts',
					code: `import { throttle } from '@/uni_modules/xq-ui'

const onScroll = throttle(() => updatePosition(), 100)
onScroll(); onScroll(); onScroll() // 首次立即执行 + 100ms 后用最后一次参数补一次`,
				},
			},
			{
				key: 'useDebounce',
				title: 'useDebounce / useThrottle',
				summary: '组合式封装：组件卸载自动 cancel()，Setup 写法无需手动清理。',
				signature: 'useDebounce<T>(fn: T, delay?: number, immediate?: boolean): T & { cancel(): void }；useThrottle<T>(fn: T, delay?: number)',
				source: 'libs/hooks/useDebounce.ts',
				params: [{ name: 'fn / delay / immediate', type: '同 debounce / throttle', defaultValue: '-', desc: '语义与对应工具函数一致' }],
				example: {
					lang: 'ts',
					code: `import { useDebounce, useThrottle } from '@/uni_modules/xq-ui'

const onSearch = useDebounce((kw: string) => doSearch(kw), 300)
const onScroll = useThrottle(() => updatePosition(), 100)
// 组件卸载时自动 cancel，无需手动清理`,
				},
			},
		],
	},
	{
		key: 'platform',
		name: '平台与单位',
		summary: '平台信息 / 单位 / 样式',
		items: [
			{
				key: 'sys-os',
				title: 'sys / os 平台信息',
				summary: '系统信息（带缓存）与操作系统名判定。',
				signature: 'sys(): GetSystemInfoResult；os(): string',
				source: 'libs/function/sys.ts',
				example: {
					lang: 'ts',
					code: `import { sys, os, getPlatform, isApp, isH5, isMp } from '@/uni_modules/xq-ui'

sys()            // uni.getSystemInfoSync() 结果（首次调用后缓存）
os()             // 'ios' | 'android' | 'harmony' | 'windows' | 'mac' | 'other'
getPlatform()    // 'app' | 'web' | 'mp'
isApp() / isH5() / isMp()  // boolean 快捷判断`,
				},
				notes: ['`sys()` 结果缓存于函数属性上，重复调用零开销；配套快捷判断 `isApp()` / `isH5()` / `isMp()` / `getPlatform()`。'],
			},
			{
				key: 'addUnit',
				title: 'addUnit 单位补齐',
				summary: '数值补默认单位（取全局 config.unit）；已带单位或非数字字符串原样返回。',
				signature: 'addUnit(value: string | number | null | undefined, unit?: string): string',
				source: 'libs/function/addUnit.ts',
				params: [
					{ name: 'value', type: 'string | number | null | undefined', defaultValue: '-', desc: '尺寸值；null / undefined 返回空串' },
					{ name: 'unit', type: 'string', defaultValue: 'getUnit()（全局 config.unit）', desc: '自定义单位，如 rpx' },
				],
				example: {
					lang: 'ts',
					code: `import { addUnit } from '@/uni_modules/xq-ui'

addUnit(20)        // '20px'
addUnit('50%')     // '50%'（已带单位原样）
addUnit(null)      // ''`,
				},
			},
			{
				key: 'style-utils',
				title: 'addStyle / toStyle / kebabCase',
				summary: '样式对象与字符串互转、BEM 命名辅助。',
				signature: "addStyle(style: Record<string, string> | string, target?: 'object' | 'string'): Record<string, string> | string；toStyle(...styles): string；kebabCase(word: string): string",
				source: 'libs/function/styleUtils.ts · createNamespace.ts',
				params: [
					{ name: 'style / target', type: '-', defaultValue: '-', desc: 'addStyle：字符串↔对象互转，target 指定输出形态' },
					{ name: 'styles', type: "Array<Record<string, unknown> | string | null | undefined>", defaultValue: '-', desc: 'toStyle：多来源样式合并为内联样式串' },
				],
				example: {
					lang: 'ts',
					code: `import { addStyle, toStyle, kebabCase, createNamespace } from '@/uni_modules/xq-ui'

addStyle('color:red;', 'object')       // { color: 'red' }
addStyle({ color: 'red' }, 'string')   // 'color:red;'
toStyle({ color: 'red' }, 'margin:0')  // 'color:red;margin:0'
kebabCase('borderRadius')              // 'border-radius'

const ns = createNamespace('button')   // BEM 命名（App 端无关系选择器场景必备）
ns.block                    // 'xq-button'
ns.element('text')          // 'xq-button__text'
ns.modifier('primary')      // 'xq-button--primary'`,
				},
			},
		],
	},
	{
		key: 'dom',
		name: '节点与滚动',
		summary: '节点查询 / 父组件 / 回顶',
		items: [
			{
				key: 'getRect',
				title: 'getRect 节点尺寸',
				summary: '查询节点几何信息（width / height / top / left / right / bottom），Promise 返回。',
				signature: 'getRect(selector: string, instance?: unknown, all?: boolean): Promise<XqRect | XqRect[] | null>',
				source: 'libs/function/getRect.ts',
				params: [
					{ name: 'selector', type: 'string', defaultValue: '', desc: '选择器，如 #id / .class' },
					{ name: 'instance', type: 'unknown', defaultValue: '-', desc: '组件实例（自定义组件内查询必须传，内部自动取 .proxy 并 .in()）' },
					{ name: 'all', type: 'boolean', defaultValue: 'false', desc: 'true 查全部匹配节点，返回数组' },
				],
				returns: '单个 `XqRect`（all 时为数组）；环境不支持查询时 resolve(null)',
				example: {
					lang: 'ts',
					code: `import { getRect, getCurrentInstance } from '@/uni_modules/xq-ui'

const rect = await getRect('#target')                    // 页面级节点
const { proxy } = getCurrentInstance()!                  // 组件内：
const item = await getRect('.cell', proxy)               // 需传实例
const all = await getRect('.item', proxy, true)          // 全部节点`,
				},
				notes: ['微信小程序自定义组件内不传 instance 会查不到节点（SelectorQuery 不进组件作用域）。'],
			},
			{
				key: 'getParent',
				title: 'getParent / $parent 父组件',
				summary: '沿父链查找指定 name 的父组件实例或其属性。',
				signature: 'getParent(parentName: string, propName?: string): unknown；$parent(parentName?: string): ComponentInternalInstance | null',
				source: 'libs/function/getParent.ts',
				params: [
					{ name: 'parentName', type: 'string', defaultValue: '', desc: '父组件 defineOptions.name' },
					{ name: 'propName', type: 'string', defaultValue: '-', desc: 'getParent：可选，直接取父组件 expose / props 上的该属性值' },
				],
				returns: 'getParent 返回属性值或父组件代理；`$parent` 返回组件内部实例（未找到 null）',
				example: {
					lang: 'ts',
					code: `import { getParent, $parent } from '@/uni_modules/xq-ui'

getParent('xq-form')                 // 父组件代理
getParent('xq-form', 'modelValue')   // 直接拿父组件的 modelValue
$parent('xq-form-item')              // 内部实例（用于 .in(instance) 查询等）`,
				},
			},
			{
				key: 'scroll-top',
				title: 'pageScrollToTop / scrollViewToTop',
				summary: '页面或指定 scroll-view 容器滚回顶部。',
				signature: 'pageScrollToTop(duration?: number): void；scrollViewToTop(parentId: string, duration?: number, fallback?: () => void): boolean',
				source: 'libs/function/scroll.ts',
				params: [
					{ name: 'duration', type: 'number', defaultValue: '300', desc: '滚动动画时长毫秒；0 为瞬移' },
					{ name: 'parentId', type: 'string', defaultValue: '', desc: 'scroll-view 的 id（不带 #）；空串返回 false' },
					{ name: 'fallback', type: '() => void', defaultValue: '-', desc: '当前环境无法查节点时的兜底回调' },
				],
				returns: 'scrollViewToTop 返回是否已交给查询流程处理（false 时调用方自行兜底）',
				example: {
					lang: 'ts',
					code: `import { pageScrollToTop, scrollViewToTop } from '@/uni_modules/xq-ui'

pageScrollToTop(300)               // 页面滚回顶部
scrollViewToTop('scroll-view-id')  // 指定容器回顶（App 容器滚动场景）`,
				},
			},
			{
				key: 'clipboard',
				title: 'clipboard 剪贴板',
				summary: '跨端统一的写入 / 读取封装，写入默认带成功提示。',
				signature: 'setClipboardData(data: string, showToast?: boolean): Promise<void>；getClipboardData(): Promise<string>',
				source: 'libs/function/clipboard.ts',
				params: [
					{ name: 'data', type: 'string', defaultValue: '', desc: '要写入的文本' },
					{ name: 'showToast', type: 'boolean', defaultValue: 'true', desc: '是否弹「已复制」提示；业务自定义提示时传 false' },
				],
				returns: 'getClipboardData 返回剪贴板文本',
				example: {
					lang: 'ts',
					code: `import { setClipboardData, getClipboardData } from '@/uni_modules/xq-ui'

await setClipboardData('xq-ui')       // 默认带成功 toast
await setClipboardData('xq-ui', false) // 静默复制
const text = await getClipboardData()`,
				},
				notes: ['`uni.$xq.clipboard` 为聚合对象：`clipboard.set(v)` / `clipboard.get()`。'],
			},
		],
	},
	{
		key: 'album',
		name: '相册授权',
		summary: '微信小程序保存三态处理',
		items: [
			{
				key: 'album-authorize',
				title: 'saveImageToAlbum / saveVideoToAlbum',
				summary: '处理微信 `scope.writePhotosAlbum` 三态授权（已授权 / 未询问 / 已拒绝）：拒绝态自动弹窗引导去设置页，并把保存动作维持在用户点击链路内。',
				signature: 'saveImageToAlbum(options: SaveImageToAlbumOptions): Promise<SaveImageToAlbumResult>；saveVideoToAlbum(options): Promise<SaveImageToAlbumResult>',
				source: 'libs/function/album-authorize.ts',
				params: [
					{ name: 'options.filePath', type: 'string', defaultValue: '', desc: '本地临时文件路径（拍照 / 录制 / 下载产物）' },
					{ name: 'options.denyText', type: 'string', defaultValue: '内置文案', desc: '拒绝后引导去设置页的弹窗文案' },
				],
				returns: '`{ ok: boolean, reason?: \'saved\' | \'denied\' | \'cancel\' | \'unsupported\' | ..., errMsg? }`',
				example: {
					lang: 'ts',
					code: `import { saveImageToAlbum, getAlbumAuthState, hasAlbumPermission, openAlbumPermission } from '@/uni_modules/xq-ui'

const res = await saveImageToAlbum({ filePath: tempFilePath })
if (!res.ok) uni.showToast({ title: '保存失败：' + res.reason, icon: 'none' })

await getAlbumAuthState()      // 'granted' | 'denied' | 'undefined'
await hasAlbumPermission()     // boolean
await saveVideoToAlbum({ filePath: videoPath })  // 视频同规则`,
				},
				notes: [
					'非微信小程序平台直接走 `uni.saveImageToPhotosAlbum`，不做弹窗引导；配套查询 `getAlbumAuthState()` / `hasAlbumPermission()` / 手动引导 `openAlbumSetting(denyText?)`。',
					'拒绝态必须由用户点击链路触发 `openSetting`（微信平台约束），组件库已按此处理。',
				],
			},
		],
	},
	{
		key: 'file',
		name: '文件与解析',
		summary: '文件信息 / base64 / Markdown / CSV',
		items: [
			{
				key: 'getFileInfo',
				title: 'getFileInfo 文件信息族',
				summary: '从扩展名 / URL / Data URL 推断文件类型、图标与配色。',
				signature: "getFileInfo(ext: string): XqFileInfo；getFileExt(name: string): string；getFileNameFromUrl(url: string): string；resolveFileExt(type, name, url): string；extFromDataUrl(dataUrl: string): string；getFileIconName(kind): string；getFileKindColor(kind): string；getFileDocColor(doc): string；isOverSizeLimit(bytes, limit?): boolean",
				source: 'libs/function/file-type.ts',
				params: [
					{ name: 'ext', type: 'string', defaultValue: '', desc: '小写扩展名（不含点）' },
					{ name: 'limit', type: 'number', defaultValue: '16 * 1024 * 1024', desc: 'isOverSizeLimit 的大小上限' },
				],
				returns: '`XqFileInfo = { ext, kind: image|document|text|markdown|csv|unknown, doc: pdf|word|excel|ppt|other, isText }`',
				example: {
					lang: 'ts',
					code: `import { getFileInfo, getFileExt, getFileNameFromUrl, extFromDataUrl, isOverSizeLimit } from '@/uni_modules/xq-ui'

getFileInfo('png')          // { ext:'png', kind:'image', doc:'other', isText:false }
getFileExt('a.b.PNG')       // 'png'（小写）
getFileNameFromUrl('https://x.com/a/b.pdf') // 'b.pdf'
extFromDataUrl('data:application/pdf;base64,...') // 'pdf'
isOverSizeLimit(20 * 1024 * 1024)  // true（默认 16MB）`,
				},
				notes: ['icon 名与配色（`getFileIconName` / `getFileKindColor` / `getFileDocColor`）供文件列表 UI 直接使用。'],
			},
			{
				key: 'resolveFileSource',
				title: 'resolveFileSource 来源归一化',
				summary: 'url / base64 / dataUrl / 临时路径四来源归一化为可渲染文件；扩展名缺失时读文件头魔数嗅探补齐。',
				signature: 'resolveFileSource(item: XqFileSource, needText?: boolean): Promise<ResolvedFile>',
				source: 'libs/function/file-source.ts',
				params: [
					{ name: 'item', type: 'XqFileSource', defaultValue: '', desc: '{ url } / { data: ArrayBuffer, name } / { base64, name } 任一形态' },
					{ name: 'needText', type: 'boolean', defaultValue: 'false', desc: '文本类（text / markdown / csv）传 true 时带 text 内容' },
				],
				returns: '`ResolvedFile = { name, ext, kind, path, text?, size, isTemp, source }`；超过 16MB 抛 `XqFileResolveError`',
				example: {
					lang: 'ts',
					code: `import { resolveFileSource, guessFileName, guessFileExt, guessFileSize, releaseTempResources } from '@/uni_modules/xq-ui'

const file = await resolveFileSource({ url: 'https://x.com/a.md' }, true)
// file.text 为 Markdown 原文，file.path 可直接给 image / openDocument

// 来源辅助（同步）
guessFileName({ url: 'https://a.b/c.png' })  // 'c.png'
guessFileExt({ type: 'pdf' })                // 'pdf'（显式 type 优先）
guessFileSize(item)                          // 字节数（未知 -1）

// 页面卸载时释放本次产生的临时文件 / Blob URL
onUnmounted(() => releaseTempResources())`,
				},
				notes: [
					'Web 端二进制落为 Blob URL、App / 小程序落为临时文件，均登记在临时资源表；`releaseTempPath(p)` / `removeTempFile(p)` / `releaseWebTempUrls()` 可精确释放。',
					'配套判断：`isDataUrl(s)` / `isRemoteUrl(s)` / `isBase64Source(s)` / `looksLikeBase64(s)`。',
				],
			},
			{
				key: 'base64',
				title: 'base64 / Data URL 工具族',
				summary: 'base64 与字节、文本互转，Data URL 拆解。',
				signature: 'parseDataUrl(s: string): DataUrlParts；base64ToBytes(s: string): Uint8Array；bytesToBase64(b: Uint8Array): string；utf8Decode / utf8Encode；mimeToExt(mime: string): string；extToMime(ext: string): string',
				source: 'libs/function/base64.ts',
				params: [{ name: 's / b / mime / ext', type: '-', defaultValue: '-', desc: '输入串 / 字节数组 / MIME / 扩展名' }],
				returns: '`DataUrlParts = { isDataUrl, mime, ext, isBase64, payload }`',
				example: {
					lang: 'ts',
					code: `import { parseDataUrl, base64ToBytes, bytesToBase64, utf8Decode, utf8Encode, mimeToExt, extToMime } from '@/uni_modules/xq-ui'

parseDataUrl('data:image/png;base64,iVBOR...') // { isDataUrl:true, mime:'image/png', ext:'png', ... }
base64ToBytes('aGVsbG8=')      // Uint8Array
bytesToBase64(bytes)           // 'aGVsbG8='
utf8Decode(bytes)              // 'hello'
utf8Encode('hello')            // Uint8Array
mimeToExt('image/png')         // 'png'
extToMime('png')               // 'image/png'`,
				},
			},
			{
				key: 'parseMarkdown',
				title: 'parseMarkdown 解析器',
				summary: '零依赖 Markdown 解析：标题 / 段落 / 代码 / 引用 / 列表（含任务）/ 表格 / 分隔线，产出结构化节点。',
				signature: 'parseMarkdown(source: string): MdNode[]；parseInline(text: string): MdInline[]；inlineToPlainText(nodes: MdInline[]): string',
				source: 'libs/function/markdown.ts',
				params: [
					{ name: 'source', type: 'string', defaultValue: '', desc: 'Markdown 原文' },
					{ name: 'text / nodes', type: 'string / MdInline[]', defaultValue: '-', desc: 'parseInline 处理行内富文本；inlineToPlainText 抽纯文本' },
				],
				returns: '`MdNode[]`（heading / paragraph / code / quote / list / listItem / table / hr，行内节点含 bold / italic / strike / inlineCode / link / image）',
				example: {
					lang: 'ts',
					code: `import { parseMarkdown, parseInline, inlineToPlainText } from '@/uni_modules/xq-ui'

const blocks = parseMarkdown('# 标题\\n- [x] 完成')
// [{ type:'heading', level:1, inline:[...] }, { type:'list', children:[{ type:'listItem', task:true, checked:true }] }]

parseInline('**粗**体')         // [{ type:'bold', children:[{ type:'text', text:'粗' }] }, ...]
inlineToPlainText(parseInline('a**b**')) // 'ab'`,
				},
				notes: ['`xq-md-inline` / `xq-file-preview` 的 Markdown 渲染即基于此解析器；节点类型定义见 `MdNode` / `MdInline`。'],
			},
			{
				key: 'parseCsv',
				title: 'parseCsv / toCsv',
				summary: 'CSV 解析（自动识别分隔符、处理引号换行）与数组转 CSV。',
				signature: 'parseCsv(source: string, delimiter?: string): CsvResult；toCsv(rows: string[][], delimiter?: string): string；detectDelimiter(firstLine: string): string；parseCsvLine(line: string, delimiter?: string): string[]',
				source: 'libs/function/csv.ts',
				params: [
					{ name: 'source / rows', type: 'string / string[][]', defaultValue: '', desc: 'CSV 文本 / 数据行' },
					{ name: 'delimiter', type: 'string', defaultValue: "自动识别（',' 或 ';' 或 '\\t'）", desc: '显式指定分隔符' },
				],
				returns: '`CsvResult = { head: string[], rows: string[][] }`',
				example: {
					lang: 'ts',
					code: `import { parseCsv, toCsv, detectDelimiter } from '@/uni_modules/xq-ui'

const { head, rows } = parseCsv('name,age\\n"张三",18\\n李四,20')
// head: ['name','age']，rows: [['张三','18'], ['李四','20']]

toCsv([['a','b'],['1','2']])  // 'a,b\\n1,2'
detectDelimiter('a;b\\tc')    // ';'（取出现次数最多的分隔符）`,
				},
			},
		],
	},
	{
		key: 'icons',
		name: '图标与 tabBar',
		summary: '图标注册查询 / 小程序染色',
		items: [
			{
				key: 'icon-names',
				title: 'iconNames / getIconCode 图标查询',
				summary: '内置图标子集的名称列表与码点映射（xq-icon 的 name 即此处名称），registerIcons / registerSvgIcons / registerIconFont 支持运行时接入外部图标（码点、SVG 源码、iconfont 字体包）。',
				signature: 'iconNames: XqIconName[]；getIconCode(name: string): string；registerIcons(icons, options?)；registerSvgIcons(icons: XqSvgIcon[], options?: { customizableColors })；registerIconFont(options: XqIconFontOptions): string；resolveIcon(name): XqIconRecord | null；getIconFontFaceCss(): string；getIconFonts(): XqIconFontFace[]；getIconFontFamily(name): string；getAllIconNames(): string[]；resetIcons()；resetIconRegistry()；iconCodes: Record<XqIconName, string>；ICON_FONT_FAMILY: string',
				source: 'libs/icon/codes.ts + libs/icon/registry.ts',
				example: {
					lang: 'ts',
					code: `import { iconNames, getIconCode, registerIcons, registerSvgIcons, registerIconFont, getAllIconNames, ICON_FONT_FAMILY } from '@/uni_modules/xq-ui'

iconNames             // ['close','plus',...]（内置清单，数组非函数）
getIconCode('close')  // 字体码点
iconCodes             // 全量 名 → 码点 表
ICON_FONT_FAMILY      // 图标字体族名 xq-iconfont

// 1) 逐个登记外部码点（第三方 iconfont 或新增码点），注册后 xq-icon 按 name 直接渲染
registerIcons([
  { name: 'level-high', unicode: '\\ue943', fontFamily: 'my-iconfont' },
], { fontFamily: 'my-iconfont' })  // options.fontFamily 为批量缺省族名

// 2) SVG 图标（iconfont.cn「SVG 下载」产物），color / type / 暗黑可重写填充色
registerSvgIcons([
  { name: 'svg-heart', svg: '<svg viewBox="0 0 1024 1024"><path d="..." /></svg>' },
], { customizableColors: ['currentColor', '#000'] })

// 3) iconfont 字体包整体接入（「Font class 下载」产物），自动注入 @font-face 并返回字体族名
const family = registerIconFont({
  src: '/static/iconfont.ttf',          // 字体文件放 static 目录或网络地址
  codes: { 'if-rocket': 'e651' },       // 码点表来自 iconfont.css，支持 e651 / \\ue651 / &#xe651;
})
// App 端无 DOM：需把 getIconFontFaceCss() 样式写入 App.uvue（Web / 小程序自动注入）

getAllIconNames()     // 内置 + 外部注册的动态清单
resetIcons()          // 清空逐个登记（内置码点表不受影响）
resetIconRegistry()   // 清空全部外部注册（SVG / 字体包 / @font-face）`,
			},
			notes: ['字体已随库打包，无需业务引入；解析优先级 SVG > 字体包 / 逐个登记 > 内置，后注册者覆盖同名图标；图标可视化清单见 Icon 组件文档页。'],
		},
			{
				key: 'type2icon',
				title: 'type2icon 图标映射',
				summary: '主题类型 → uni.showToast 图标名的内部映射（自定义 toast 封装时可用）。',
				signature: "type2icon(type?: ThemeType | 'loading'): 'success' | 'error' | 'none' | 'loading'",
				source: 'libs/function/toast.ts',
				params: [{ name: 'type', type: "ThemeType | 'loading'", defaultValue: "'success'", desc: '主题类型' }],
				returns: 'uni.showToast 的 icon 值（primary / info / warning 归并为 success 图标）',
				example: {
					lang: 'ts',
					code: `import { type2icon } from '@/uni_modules/xq-ui'

type2icon('success') // 'success'
type2icon('error')   // 'error'
type2icon('info')    // 'success'
type2icon('loading') // 'loading'`,
				},
			},
			{
				key: 'tabbar-icons',
				title: 'registerTabBarIcons 染色',
				summary: '微信小程序原生 tabBar 图标随主题 / 暗黑切换自动重染（setTabBarItem 换图）。',
				signature: 'registerTabBarIcons(list: TabBarIconEntry[], colors?: { primary: string; tips: string }): void；syncTabBarIcons(primary: string, tips: string, retryDelays?: number[]): Promise<TabBarIconSyncStatus>',
				source: 'libs/function/tabbar-tint.ts',
				params: [
					{ name: 'list', type: 'TabBarIconEntry[]', defaultValue: '-', desc: '每个 tab 的图标映射：pagePath（不带前导 /）/ iconPath / selectedIconPath' },
					{ name: 'colors', type: '{ primary, tips }', defaultValue: '-', desc: '传入即注册后立即同步一次；不传只登记，主题变化时自动同步' },
				],
				returns: 'syncTabBarIcons 返回同步状态：`applied` 已应用 / `skipped` 无需处理 / `failed` 失败可重试',
				example: {
					lang: 'ts',
					code: `import { registerTabBarIcons } from '@/uni_modules/xq-ui'

// main.ts 或 App 启动时注册（与 pages.json tabBar list 对齐）
registerTabBarIcons([
	{ pagePath: 'pages/index/index', iconPath: 'static/tab/home', selectedIconPath: 'static/tab/home-active' },
])`,
				},
				notes: ['仅 MP-WEIXIN 生效（条件编译）；图标染色的选中态需以 `*-active` 命名。'],
			},
		],
	},
	{
		key: 'event',
		name: '事件与提示',
		summary: '事件总线 / 轻提示',
		items: [
			{
				key: 'mitt',
				title: 'mitt 事件总线',
				summary: '零依赖全局单例总线：on / once / emit / off / clear，on / once 返回解绑函数。',
				signature: 'mitt(): Emitter（全局单例）',
				source: 'libs/util/emitter.ts',
				example: {
					lang: 'ts',
					code: `import { mitt } from '@/uni_modules/xq-ui'

const off = mitt().on('order:paid', (id: string) => console.log(id))
mitt().emit('order:paid', '1001')
mitt().once('init', () => setup())   // 只触发一次
off()                                // 解绑
mitt().off('order:paid')             // 解绑该事件全部监听
mitt().clear()                       // 清空`,
				},
				notes: ['全局单例（重复调用 mitt() 返回同一实例）；useToast / useModal 的全局实例通信即基于此。'],
			},
			{
				key: 'toast',
				title: 'toast 轻提示',
				summary: 'uni.showToast 的参数补全封装，无需组件实例即可调用；需要自定义样式请用 useToast。',
				signature: 'toast(options: string | XqToastFnOptions): void',
				source: 'libs/function/toast.ts',
				params: [
					{ name: 'title', type: 'string', defaultValue: '', desc: '提示文案' },
					{ name: 'icon', type: "'success' | 'error' | 'fail' | 'loading' | 'none'", defaultValue: "'none'", desc: '图标' },
					{ name: 'duration', type: 'number', defaultValue: '1500', desc: '展示时长毫秒' },
					{ name: 'position', type: "'top' | 'bottom'", defaultValue: "'bottom'", desc: '位置（部分平台仅支持 top 文本提示）' },
					{ name: 'image / mask', type: 'string / boolean', defaultValue: "'' / false", desc: '自定义图标 / 防触摸穿透' },
				],
				example: {
					lang: 'ts',
					code: `import { toast } from '@/uni_modules/xq-ui'

toast('已保存')
toast({ title: '失败', icon: 'error', duration: 2000 })`,
				},
			},
		],
	},
	{
		key: 'store',
		name: 'Store 路径读写',
		summary: 'Pinia / 对象路径赋值',
		items: [
			{
				key: 'setStoreValue',
				title: 'setStoreValue / setStoreValues',
				summary: '按 `a.b.c` 路径单项 / 批量赋值（中间层级不存在自动补对象），常用于 Pinia store。',
				signature: 'setStoreValue<T extends object>(store: T, params: { name: string; value: unknown }): void；setStoreValues(store: T, values: Array<{ name: string; value: unknown }>): void',
				source: 'libs/store/index.ts',
				params: [
					{ name: 'store', type: 'T（Pinia store 或任意对象）', defaultValue: '', desc: '目标对象' },
					{ name: 'name / value', type: 'string / unknown', defaultValue: '-', desc: '点分路径与写入值' },
				],
				example: {
					lang: 'ts',
					code: `import { setStoreValue, setStoreValues } from '@/uni_modules/xq-ui'

setStoreValue(userStore, { name: 'profile.avatar', value: 'a.png' })
setStoreValues(userStore, [
	{ name: 'profile.avatar', value: 'b.png' },
	{ name: 'token', value: 'xxx' },
])`,
				},
				notes: ['路径中间层是原始值 / null 时会被替换为空对象再写入。'],
			},
			{
				key: 'getStoreValue',
				title: 'getStoreValue / resetStore',
				summary: '按路径读取（链路断裂返回 undefined）与按 initial 清单重置。',
				signature: 'getStoreValue<T>(store: T, path: string): unknown；resetStore<T extends object>(store: T, initial: Partial<T>): void',
				source: 'libs/store/index.ts',
				params: [
					{ name: 'store / path', type: 'T / string', defaultValue: '-', desc: '目标对象与点分路径' },
					{ name: 'initial', type: 'Partial<T>', defaultValue: '-', desc: 'resetStore：只重置此对象中出现的键' },
				],
				example: {
					lang: 'ts',
					code: `import { getStoreValue, resetStore } from '@/uni_modules/xq-ui'

getStoreValue(userStore, 'profile.avatar') // 'a.png'
getStoreValue(userStore, 'a.b.c')          // undefined（链路断裂）

resetStore(userStore, initialState) // initialState 声明的键恢复初始值`,
				},
			},
		],
	},
	{
		key: 'config-zindex',
		name: '全局配置与层级',
		summary: 'config 读写 / 调试 / z-index',
		items: [
			{
				key: 'config',
				title: 'config / setConfig 全局配置',
				summary: '响应式全局配置读写（单位 / 调试 / 默认主题镜像 / z-index 基准）。',
				signature: 'config: XqConfig（reactive）；setConfig(options: Partial<XqConfig>): void；getUnit(): string；XQ_VERSION: string',
				source: 'libs/config/config.ts',
				params: [{ name: 'options', type: 'Partial<XqConfig>', defaultValue: '-', desc: '要合并的字段（仅接受 XqConfig 已有键）' }],
				example: {
					lang: 'ts',
					code: `import { config, setConfig, getUnit, isDebugMode, debugLog, XQ_VERSION } from '@/uni_modules/xq-ui'

config.unit          // 'px'
setConfig({ unit: 'rpx', debugMode: ['warn', 'error'] })
getUnit()            // 'rpx'
XQ_VERSION           // '0.1.1'
isDebugMode('warn')  // true
debugLog('warn', '低内存')  // debugMode 打开才输出，前缀 [xq-ui]`,
				},
				notes: [
					'`XqConfig` 字段：v / version / type / defaultTheme / defaultDarkMode / defaultLocale / debugMode / unit / size / zIndexBase。',
					'`debugMode` 支持 boolean / 单级别 / 级别数组（log / warn / error）。',
				],
			},
			{
				key: 'zindex',
				title: 'z-index 管理',
				summary: '弹层层级统一管理器：改基准值一次生效，避免弹层互相覆盖。',
				signature: 'setZIndexBase(value: number): void；zIndexFor(key: keyof XqZIndexConfig): number；zIndexBaseRef: Ref<number>',
				source: 'libs/config/zIndex.ts',
				params: [
					{ name: 'value', type: 'number', defaultValue: '-', desc: '新基准（非正数 / 非法值忽略）' },
					{ name: 'key', type: 'XqZIndexConfig 键', defaultValue: '-', desc: '层级键：toast(10090) / fullScreen(10095) / loadingPopup(10085) / noNetwork(10080) / popup(10075) / mask(10070) / fileViewer(10078) / tabbar(998) / navbar(980) / dropdown(985) / topTips(975) / sticky(970) / indexListSticky(965) / rootPortal(10060)' },
				],
				returns: 'zIndexFor 返回按「与基准 1000 的差值」换算后的实际层级',
				example: {
					lang: 'ts',
					code: `import { setZIndexBase, zIndexFor, zIndexBaseRef } from '@/uni_modules/xq-ui'

setZIndexBase(2000)      // 全局抬高（各弹层同步 +1000）
zIndexFor('popup')       // 11075
zIndexBaseRef.value      // 2000（响应式）`,
				},
				notes: ['`xq-config-provider` 的 `z-index` 属性内部即调用 `setZIndexBase`。'],
			},
			{
				key: 'theme-tokens',
				title: '主题 token（lightPalette 等）',
				summary: '内置主题色板与默认主题数组，自定义主题 / 色板运算时取基线。',
				signature: 'BASE_THEME_NAME: string；lightPalette: XqThemeColor；darkPalette: XqThemeColor；defaultThemes: XqTheme[]',
				source: 'libs/config/theme-tokens.ts',
				example: {
					lang: 'ts',
					code: `import { BASE_THEME_NAME, lightPalette, darkPalette, defaultThemes } from '@/uni_modules/xq-ui'

BASE_THEME_NAME  // 'xq'
lightPalette     // 亮色主色族（primary / info / success / warning / error…）
darkPalette      // 暗色主色族
defaultThemes    // 内置默认主题数组；app.use(xqUi, { theme: [...] }) 同名覆盖`,
				},
			},
			{
				key: 'config-provider',
				title: 'resolveThemeOption / configProvider',
				summary: '主题配置归一化解析器与全局单例（xq-config-provider 组件与 app.use(xqUi) 的内部机制）。',
				signature: 'resolveThemeOption(opt?: XqThemeOptions | XqTheme[] | Record<string, unknown>): ResolvedThemeOption；configProvider: ConfigProvider（单例）',
				source: 'libs/util/config-provider.ts',
				params: [{ name: 'opt', type: 'XqThemeOptions | XqTheme[] | Record<string, unknown>', defaultValue: '-', desc: '安装参数里的 theme 字段原样传入' }],
				returns: '归一化后的主题配置（含默认值回填）',
				example: {
					lang: 'ts',
					code: `import { resolveThemeOption, configProvider } from '@/uni_modules/xq-ui'

resolveThemeOption({ primary: '#4080ff' }) // → 含默认值回填的完整主题配置
configProvider                             // 全局单例：组件内部经此读写当前配置`,
				},
				notes: ['一般业务无需直接使用；自研 Provider 层或深度定制安装流程时可用。'],
			},
		],
	},
	{
		key: 'request',
		name: 'HTTP 请求',
		summary: 'http 实例与 Request 类',
		items: [
			{
				key: 'http',
				title: 'http 全局请求实例',
				summary: '基于 uni.request 的 Promise 封装：get / post / put / delete / request，拦截器与 meta 开关。',
				signature: 'http.get<T>(url, data?, options?): Promise<T>（post / put / delete 同形）；http.request<T>(options: RequestOptions): Promise<T>',
				source: 'libs/request/index.ts',
				params: [
					{ name: 'url / data', type: 'string / unknown', defaultValue: "data = {}", desc: '请求地址与数据' },
					{ name: 'options.header', type: 'Record<string, unknown>', defaultValue: '{}', desc: '请求级请求头（与全局深合并）' },
					{ name: 'options.meta', type: 'RequestMeta', defaultValue: '{ originalData: true }', desc: 'originalData：true 拿完整 response；false 时非 200 直接 reject；toast / loading 为预留开关' },
				],
				returns: 'Promise<T>',
				example: {
					lang: 'ts',
					code: `import { http, httpPlugin } from '@/uni_modules/xq-ui'

// main.ts：全局配置 + 拦截器（也可不装插件直接用 http）
app.use(httpPlugin, {
	requestConfig: { baseUrl: 'https://api.example.com', timeout: 10000 },
	interceptor: {
		request: (options) => {
			options.header.token = 'xxx'
			return options        // 返回 false 取消本次请求
		},
		response: (res) => res,
	},
})

await http.get('/user', { id: 1 })
await http.post('/user/save', { name: 'xq' })
await http.put('/user/1', { name: 'xq' })
await http.delete('/user/1')
const raw = await http.request({ url: '/list', method: 'GET' })`,
				},
				notes: ['`http.setConfig(partial)` 可随时改全局配置；拦截器取消的请求 reject `RequestCanceledError`，用 `isRequestCanceled(e)` 识别后静默处理。'],
			},
			{
				key: 'Request',
				title: 'Request 类派生实例',
				summary: '多后端 / 多 baseUrl 场景派生独立请求实例，与全局 http 互不影响。',
				signature: 'new Request() → instance.setConfig(partial) / instance.request<T>(options) / instance.get|post|put|delete<T>(url, data?, options?)',
				source: 'libs/request/index.ts',
				example: {
					lang: 'ts',
					code: `import { Request } from '@/uni_modules/xq-ui'

const api = new Request()
api.setConfig({ baseUrl: 'https://api2.example.com', timeout: 15000 })
api.interceptor.request = (options) => {
	options.header.token = 'xxx'
	return options
}
const data = await api.get<{ id: number }>('/user')`,
				},
			},
		],
	},
	{
		key: 'hooks',
		name: '组合式函数 Hooks',
		summary: '弹层 / 路由 / 主题 / 多语言 / 倒计时',
		items: [
			{
				key: 'useToast',
				title: 'useToast 函数式 Toast',
				summary: '页面挂 `<xq-toast global />` 后函数式调用；无实例自动回退官方 API。',
				signature: 'useToast(config?: { global?: boolean }): { show, close, success, error, warning, info, primary, loading }',
				source: 'libs/hooks/useToast.ts',
				params: [{ name: 'config', type: '{ global?: boolean }', defaultValue: '{ global: true }', desc: 'global 为 true 时找页面级全局实例，false 时找就近实例' }],
				returns: '方法集：show / success / error / warning / info / primary（string 或 options 均可）、loading（常驻需 close）、close',
				example: {
					lang: 'ts',
					code: `import { useToast } from '@/uni_modules/xq-ui'

const toast = useToast()
toast.show('提交成功')
toast.success({ title: '操作成功', duration: 2000 })
toast.error('网络异常')
const hide = toast.loading('加载中')   // 常驻
hide()                                 // 手动关闭`,
				},
			},
			{
				key: 'useModal',
				title: 'useModal 函数式 Modal',
				summary: '页面挂 `<xq-modal global />` 后函数式弹确认框；无实例回退 uni.showModal。',
				signature: 'useModal(): { show, alert, confirm, close }',
				source: 'libs/hooks/useModal.ts',
				returns: 'alert 无返回按钮语义；`confirm(options): Promise<boolean>`（确认 true / 取消或失败 false）；close 关闭当前全局弹窗',
				example: {
					lang: 'ts',
					code: `import { useModal } from '@/uni_modules/xq-ui'

const modal = useModal()
modal.alert({ title: '提示', content: '提交成功' })

const ok = await modal.confirm({ title: '删除', content: '确定删除吗？' })
if (ok) doDelete()`,
				},
			},
			{
				key: 'useRouter',
				title: 'useRouter 路由',
				summary: '跳转封装：普通页 / 重定向 / tab 页 / 返回 / reLaunch，支持全局拦截器（登录守卫）。',
				signature: 'useRouter(): { route, to, redirect, tab, reLaunch, back, setConfig, getConfig, setInterceptor }',
				source: 'libs/hooks/useRouter.ts',
				example: {
					lang: 'ts',
					code: `import { useRouter } from '@/uni_modules/xq-ui'

const router = useRouter()
router.to('/pages/detail/index', { id: 1 })   // navigateTo + 参数拼接
router.redirect('/pages/home/index')          // redirectTo
router.tab('/pages/tab/index')                // switchTab
router.reLaunch('/pages/index/index')
router.back()                                 // navigateBack(delta 默认 1)

// 登录守卫（模块级注册一次）
router.setInterceptor((config, next) => {
	next(isLoggedIn())  // false 时中断跳转
})`,
				},
				notes: ['拦截器签名 `(config, next) => void`，调用 `next(true/false)` 放行或中断；`route(options, params)` 为底层主方法。'],
			},
			{
				key: 'useTheme',
				title: 'useTheme 主题',
				summary: '主题切换 / 暗黑模式 / CSS 变量输出（cssText 绑根节点 :style，App / 小程序端主题落地）。',
				signature: 'useTheme(): { currentTheme, themes, darkMode, isDark, cssVars, cssText, rootClass, initTheme, setTheme, getCurrentTheme, getAvailableThemes, setThemeColor, setDarkMode, isInDarkMode, toggleDarkMode }',
				source: 'libs/hooks/useTheme.ts',
				example: {
					lang: 'ts',
					code: `import { useTheme } from '@/uni_modules/xq-ui'

const { setTheme, setDarkMode, toggleDarkMode, isInDarkMode, rootClass, cssText } = useTheme()

setTheme('purple')        // 切主题（持久化）
setDarkMode('dark')       // 'light' | 'dark' | 'auto'
toggleDarkMode()          // 亮暗一键切换
isInDarkMode()            // boolean

// 页面根节点绑定（App / 小程序端变量落地关键）：
// <scroll-view :class="rootClass" :style="cssText">`,
				},
				notes: ['`setThemeColor(colors)` 运行时改色并持久化（与 setColor 的区别）。'],
			},
			{
				key: 'useLocale',
				title: 'useLocale 多语言',
				summary: '按命名空间取词（key 强类型）、语言切换与语言包注册。',
				signature: 'useLocale<NS>(namespace?): { currentLocale, locales, t, setLocale, getLocales, getCurrentLocale, initLocales }',
				source: 'libs/hooks/useLocale.ts',
				params: [{ name: 'namespace', type: 'XqLocaleNamespace', defaultValue: '-', desc: '语言包命名空间；传入后 t 的 key 自动带前缀且强类型' }],
				example: {
					lang: 'ts',
					code: `import { useLocale, setLocale, initLocales } from '@/uni_modules/xq-ui'

const { t } = useLocale('xqModal')
t('title')                    // → xqModal.title（未翻译 key 回退原文）
setLocale('en-US')            // 切换并持久化（storage key 'xq-ui-locale'）
initLocales([zhCN, enUS], 'zh-CN')  // 注册语言包`,
				},
			},
			{
				key: 'useCountDown',
				title: 'useCountDown 倒计时',
				summary: '验证码等倒计时场景：current / 分时秒拆解 / formatted / start / pause / reset，作用域销毁自动清理。',
				signature: 'useCountDown(options: { seconds: number, interval?: number, onChange?: (current: number) => void, onFinish?: () => void }): { current, isRunning, days, hours, minutes, seconds, formatted, start, pause, reset }',
				source: 'libs/hooks/useCountDown.ts',
				params: [
					{ name: 'seconds', type: 'number', defaultValue: '', desc: '总秒数' },
					{ name: 'interval', type: 'number', defaultValue: '1000', desc: 'tick 间隔毫秒' },
				],
				returns: '`formatted` 为 `HH:MM:SS`（超过一天为 `DD:HH:MM:SS`）',
				example: {
					lang: 'ts',
					code: `import { useCountDown } from '@/uni_modules/xq-ui'

const { current, formatted, start, pause, reset } = useCountDown({
	seconds: 60,
	onChange: (v) => console.log(v),
	onFinish: () => console.log('done'),
})
start()   // formatted.value → '00:01:00'
pause()
reset(120) // 重置为新秒数`,
				},
			},
			{
				key: 'useRect',
				title: 'useRect 节点查询',
				summary: '组件内响应式节点查询（自动 .in(instance)，免手动传实例）。',
				signature: 'useRect(selector?: string | null, all?: boolean): { rect, getRect(realSelector?, delay?) }',
				source: 'libs/hooks/useRect.ts',
				params: [
					{ name: 'selector', type: 'string | null', defaultValue: 'null', desc: '默认选择器；调用 getRect 时可临时覆盖' },
					{ name: 'all', type: 'boolean', defaultValue: 'false', desc: 'true 查询全部匹配节点' },
				],
				example: {
					lang: 'ts',
					code: `import { useRect, onReady } from '@/uni_modules/xq-ui'

const { rect, getRect } = useRect('#target')
onReady(async () => {
	await getRect()          // rect.value 更新
	const h = rect.value?.height
})`,
				},
			},
			{
				key: 'useWindowInfo',
				title: 'useWindowInfo / useSafeArea',
				summary: '窗口尺寸与安全区（响应式，跨端取值已归一）。',
				signature: 'useWindowInfo(): { windowInfo, windowWidth, windowHeight, statusBarHeight, pixelRatio, refresh }；useSafeArea(): { insets, top, bottom, left, right }',
				source: 'libs/hooks/useWindowInfo.ts',
				example: {
					lang: 'ts',
					code: `import { useWindowInfo, useSafeArea } from '@/uni_modules/xq-ui'

const { windowWidth, windowHeight, statusBarHeight, pixelRatio, refresh } = useWindowInfo()
const { top, bottom } = useSafeArea()  // 响应式安全区
refresh()                              // 手动重读窗口信息`,
				},
				notes: ['App 端注意首次取值时机（启动过早可能为 0，`refresh()` 可重读）。'],
			},
			{
				key: 'useColor',
				title: 'useColor 响应式色板',
				summary: '当前主题完整色板的响应式对象与单色读取，随主题 / 暗黑切换自动更新。',
				signature: 'useColor(): { color: Record<ColorType, string>, getColor(name: ColorType): string }',
				source: 'libs/hooks/useColor.ts',
				example: {
					lang: 'ts',
					code: `import { useColor } from '@/uni_modules/xq-ui'

const { color, getColor } = useColor()
color.value.primary   // 当前主题主色（切换主题自动变化）
getColor('success')   // 单色快捷读`,
				},
			},
			{
				key: 'useEmitter',
				title: 'useEmitter 父子链事件',
				summary: '沿组件父子链 dispatch（向上派发）/ broadcast（向下广播，仅 VDOM 端）；优先调 expose 方法、其次 emit。',
				signature: 'useEmitter(): { dispatch(componentName, eventName, ...params), broadcast(componentName, eventName, ...params) }',
				source: 'libs/hooks/useEmitter.ts',
				example: {
					lang: 'ts',
					code: `import { useEmitter } from '@/uni_modules/xq-ui'

const emitter = useEmitter()
emitter.dispatch('xq-form', 'validate')      // 向上找 xq-form 触发其 expose 的 validate
emitter.broadcast('xq-form-item', 'reset')   // 向下广播（App 蒸汽端静默跳过）`,
				},
			},
			{
				key: 'useParent',
				title: 'useParent / useChildren / hasParent',
				summary: '父子组件关系注册与查询（表单 / 步骤条 / 折叠面板等联动的底层机制）。',
				signature: 'useParent(componentName?): ParentContext；useChildren(componentName?, parentName?): ChildContext；hasParent(parentName?): boolean',
				source: 'libs/hooks/useCompRelation.ts',
				example: {
					lang: 'ts',
					code: `import { useParent, useChildren, hasParent } from '@/uni_modules/xq-ui'

// 父组件（如 xq-form）：登记并拿到 children 列表
const parent = useParent('xq-form')
parent.children      // 已注册的子组件上下文

// 子组件（如 xq-form-item）：自动挂到就近父组件
const child = useChildren('xq-form-item', 'xq-form')
child.getChildIndex()          // 在父 children 中的序号
child.getParentExposed()       // 父组件 expose 的方法集

hasParent('xq-form')           // boolean（setup 内调用）`,
				},
				notes: ['必须在 setup 同步上下文中调用（内部依赖 getCurrentInstance）。'],
			},
			{
				key: 'useFormInject',
				title: 'useFormInject 表单注入',
				summary: '表单控件接入 xq-form 校验状态的统一入口（组件库内部使用，自定义控件可复用）。',
				signature: 'useFormInject(): { error, validating, message, statusIcon, size, ... }',
				source: 'libs/hooks/useFormInject.ts',
				returns: '响应式的校验状态：error / validating / message / statusIcon / size 等（未处于 xq-form-item 内时为默认空态）',
				example: {
					lang: 'ts',
					code: `import { useFormInject } from '@/uni_modules/xq-ui'

const form = useFormInject()
// form.error.value / form.message.value：驱动自定义控件展示校验错误`,
				},
			},
		],
	},
]

/** 全部工具条目平铺 */
export const allToolItems: ToolItem[] = toolGroups.flatMap((g) => g.items)

/** 按路由 key 查找条目 */
export function findToolItem(key: string): ToolItem | undefined {
	return allToolItems.find((i) => i.key === key)
}

/** 上一篇 / 下一篇（按平铺顺序） */
export function neighborToolItems(key: string): { prev?: ToolItem; next?: ToolItem } {
	const i = allToolItems.findIndex((it) => it.key === key)
	return {
		prev: i > 0 ? allToolItems[i - 1] : undefined,
		next: i >= 0 && i < allToolItems.length - 1 ? allToolItems[i + 1] : undefined,
	}
}

// ---------- 兼容旧结构：汇总页（guide 风格大章）仍可用 ----------

export type ToolSection = import('./guide').GuideSection

/** $xq 字段速查（挂载对象全集，与 libs/index.ts 的 $xq 导出对齐） */
export const XQ_FIELDS_TABLE = {
	headers: ['分组', '字段'],
	rows: [
		['时间', 'timeFormat（别名 date / formatDate）、timeFrom'],
		['数值格式化', 'formatPrice、formatName、formatFileSize、formatNumberShort'],
		['校验', 'test（email / mobile / idCard / url …）、type（主题类型数组）'],
		['颜色', 'color（响应式主题色对象）、getColor、setColor、colorGradient、colorToRgba、hexToRgb、rgbToHex'],
		['数据结构', 'deepClone、deepMerge、randomArray、trim'],
		['异步控制', 'debounce、throttle、sleep'],
		['随机 / ID', 'random、guid'],
		['平台信息', 'sys、os、getPlatform、isApp、isH5、isMp'],
		['节点 / 滚动', 'getRect、getParent、$parent'],
		['剪贴板', 'clipboard（set / get）、setClipboardData、getClipboardData'],
		['单位 / 样式', 'addUnit、addStyle、toStyle、kebabCase'],
		['请求', 'http（get / post / put / delete / request）'],
		['提示', 'toast（官方 API 封装，无需组件实例）'],
		['配置', 'config（版本、单位、主题默认值）、zIndex'],
		['事件总线', 'mitt（全局单例）'],
		['路由', 'route（useRouter 底层主方法）'],
	],
}

/** 旧入口兼容：toolSections 保留供 tools/overview 汇总页使用 */
export const toolSections: ToolSection[] = [
	{
		key: 'overview',
		title: '$xq 字段速查',
		summary: '安装后自动挂载 `uni.$xq` 与 `this.$xq`。此页为挂载对象全集速查；**每个方法的详细用法请从左侧导航逐个查看**。',
		blocks: [
			{
				heading: '$xq 字段速查',
				table: XQ_FIELDS_TABLE,
			},
		],
	},
]

export function findToolSection(key: string): ToolSection | undefined {
	return toolSections.find((s) => s.key === key)
}
