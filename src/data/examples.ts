/**
 * 用法示例数据加载：examples.json 由 scripts/gen-examples.mjs 构建前生成。
 *
 * key 对齐策略：生成器用演示目录名（kebab-case，如 tree-select），
 * docs.ts 里少量 key 为驼峰（tableColumn / treeSelect / datePicker 等），
 * 查询时先精确匹配，再把驼峰转 kebab 兜底。
 */
import raw from './examples.json'

export interface ExampleSection {
	/** 唯一 id（<key>-<index>） */
	id: string
	/** 功能标题 */
	title: string
	/** 功能说明 */
	description: string
	/** 用法代码（.uvue 片段） */
	code: string
}

/** camel → kebab（treeSelect → tree-select） */
function toKebab(s: string): string {
	return s.replace(/([a-z0-9])([A-Z])/g, '$1-$2').toLowerCase()
}

const data = raw as Record<string, ExampleSection[]>

/**
 * 子组件 / 组变体的示例别名：自身无独立 demo，用法展示在父组件的演示里。
 * key ↔ 别名均支持驼峰与 kebab（getExamples 内先精确后 kebab 归一）。
 */
const ALIASES: Record<string, string> = {
	'color-picker-panel': 'color-picker',
	'colorPickerPanel': 'color-picker',
	buttonGroup: 'button',
	'button-group': 'button',
	cellGroup: 'cell',
	'cell-group': 'cell',
	avatarGroup: 'avatar',
	'avatar-group': 'avatar',
	'radio-group': 'radio',
	radioGroup: 'radio',
	'checkbox-group': 'checkbox',
	checkboxGroup: 'checkbox',
	tourStep: 'tour',
	'tour-step': 'tour',
	section: 'layout',
	tableColumn: 'table',
	'table-column': 'table',
	tr: 'table',
	th: 'table',
	td: 'table',
	// xq-form-control 是 xq-form-render 的内部零件，无独立演示，示例与 API 归到 formRender
	'form-control': 'formRender',
	formControl: 'formRender',
	// xq-file-viewer / xq-md-inline 是 xq-file-preview 的查看层 / 行内渲染零件，示例归到 file-preview
	'file-viewer': 'file-preview',
	fileViewer: 'file-preview',
	'md-inline': 'file-preview',
	mdInline: 'file-preview',
}

/** 取某组件的用法示例；无演示源码的组件返回空数组 */
export function getExamples(key: string): ExampleSection[] {
	const hit = data[key] ?? data[toKebab(key)] ?? []
	if (hit.length) return hit
	return data[ALIASES[key] ?? ''] ?? data[ALIASES[toKebab(key)] ?? ''] ?? []
}

/** 是否存在至少一段示例（用于判断「在线示例」锚点是否渲染） */
export function hasExamples(key: string): boolean {
	return getExamples(key).length > 0
}
