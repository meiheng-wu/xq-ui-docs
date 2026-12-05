/**
 * 各板块「最近访问位置」记录。
 * 顶栏「组件/工具」及 logo 回跳时恢复到上次浏览的条目；
 * 无记录时回落到默认页（组件 → 指南「安装与接入」）。
 */
export type SectionKey = 'components' | 'guide' | 'tools' | 'examples'

const STORAGE_KEY = 'xq-ui-docs:last-visit'

/** 各板块无记录时的默认路径：组件页回落到接入指南·安装与接入 */
const FALLBACK: Record<SectionKey, string> = {
	components: '/guide/install',
	guide: '/guide/install',
	tools: '/tools/global',
	examples: '/examples',
}

/** 根据路由路径推断所属板块 */
export function sectionOf(path: string): SectionKey {
	if (path.startsWith('/tools')) return 'tools'
	if (path.startsWith('/examples')) return 'examples'
	if (path.startsWith('/guide')) return 'guide'
	return 'components'
}

/** 记录当前路径为所属板块的最近访问位置 */
export function rememberVisit(path: string) {
	if (path === '/') return
	try {
		const raw = localStorage.getItem(STORAGE_KEY)
		const map = raw ? (JSON.parse(raw) as Partial<Record<SectionKey, string>>) : {}
		map[sectionOf(path)] = path
		localStorage.setItem(STORAGE_KEY, JSON.stringify(map))
	} catch {
		// 存储不可用（隐私模式等）时静默降级为默认回落
	}
}

/** 读取板块最近访问路径；无记录或记录已失效时返回板块默认路径 */
export function lastVisitOf(section: SectionKey): string {
	let saved: string | undefined
	try {
		const raw = localStorage.getItem(STORAGE_KEY)
		saved = raw ? (JSON.parse(raw) as Partial<Record<SectionKey, string>>)[section] : undefined
	} catch {
		saved = undefined
	}
	return saved && saved.startsWith('/' + section) ? saved : FALLBACK[section]
}
