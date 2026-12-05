/**
 * 用法示例数据生成脚本（构建前执行）。
 *
 * 从组件库演示应用源码 components/demo-<key>/demo-<key>.uvue 中提取每个
 * `<demo-section title description>` 功能块的用法代码，生成 src/data/examples.json，
 * 供文档站「用法示例」区块展示：每个功能 = 标题 + 说明 + 可折叠高亮代码。
 *
 * 解析规则（对演示源码约定）：
 * - 只取顶层 `<demo-section ...>`（缩进两个 Tab），跳过页面壳、demo-api 与 script/style；
 * - 开标签支持跨行（属性逐行排版的写法），属性支持单/双引号，HTML 实体（&quot; 等）先解码；
 * - key 与演示目录名一致（kebab-case）；docs.ts 里的少量驼峰 key（tableColumn 等）
 *   由 src/data/examples.ts 的 getExamples 做兼容查询。
 */
import { readdirSync, readFileSync, writeFileSync, existsSync, mkdirSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { dirname, join } from 'node:path'

const root = dirname(dirname(fileURLToPath(import.meta.url)))
const demoRoot = join(root, '..', 'Xq UI X', 'components')
const outFile = join(root, 'src', 'data', 'examples.json')

// 组件库演示源码缺失时（如 CI 环境只拉取本仓库），沿用仓库内 examples.json 快照
if (!existsSync(demoRoot)) {
	console.warn('[gen-examples] 未找到组件库演示源码目录：' + demoRoot)
	console.warn('[gen-examples] 沿用仓库内 src/data/examples.json 快照。')
	process.exit(0)
}

/** HTML 实体解码（模板里写不了的引号等） */
function decodeEntities(s) {
	return s
		.replace(/&quot;/g, '"')
		.replace(/&apos;/g, "'")
		.replace(/&#39;/g, "'")
		.replace(/&lt;/g, '<')
		.replace(/&gt;/g, '>')
		.replace(/&amp;/g, '&')
}

/** 去掉公共行首缩进（Tab），保留内部相对缩进 */
function dedent(lines) {
	const indents = lines.filter((l) => l.trim()).map((l) => l.match(/^[\t ]*/)[0].length)
	const cut = indents.length ? Math.min(...indents) : 0
	return lines.map((l) => l.slice(cut)).join('\n').replace(/\s+$/, '')
}

/** 找到不在引号内的第一个 '>' 下标；未闭合返回 -1 */
function unquotedGt(text) {
	let quote = ''
	for (let i = 0; i < text.length; i++) {
		const c = text[i]
		if (quote) {
			if (c === quote) quote = ''
		} else if (c === '"' || c === "'") {
			quote = c
		} else if (c === '>') {
			return i
		}
	}
	return -1
}

/** 解析单个 demo 文件的顶层 demo-section 块 */
function parseSections(src) {
	const lines = src.split('\n')
	const out = []
	let cur = null
	let depth = 0

	for (let i = 0; i < lines.length; i++) {
		const line = lines[i]
		if (cur) {
			// 嵌套计数：非自闭合开标签 +1、闭标签 -1（自闭合标签本就匹配不上开标签正则）
			const opens = [...line.matchAll(/<(?!\/)([a-zA-Z][\w-]*)((?:"[^"]*"|'[^']*'|(?!\/?>)[^"])*)>/g)]
				.filter((m) => !m[2].trimEnd().endsWith('/')).length
			const closes = (line.match(/<\/[a-zA-Z][\w-]*>/g) || []).length
			depth += opens - closes
			cur.codeLines.push(line)
			if (depth <= 0) {
				cur.code = dedent(cur.codeLines.slice(0, -1))
				out.push(cur)
				cur = null
			}
		} else if (/^\t{2}<demo-section(?=[\s>\/])/.test(line)) {
			// 累积开标签源码（可能跨行），用引号感知扫描找真正的 '>'
			let tagSrc = line.trim()
			while (unquotedGt(tagSrc) === -1 && i + 1 < lines.length) {
				tagSrc += '\n' + lines[++i].trim()
			}
			const end = unquotedGt(tagSrc)
			const attrSrc = decodeEntities(end >= 0 ? tagSrc.slice(0, end) : tagSrc)
			const title = attrSrc.match(/title="([^"]*)"/)?.[1] ?? attrSrc.match(/title='([^']*)'/)?.[1] ?? ''
			const desc =
				attrSrc.match(/description="([^"]*)"/)?.[1] ?? attrSrc.match(/description='([^']*)'/)?.[1] ?? ''
			if (/\/\s*$/.test(attrSrc)) {
				out.push({ title, description: desc, code: '' })
			} else {
				cur = { title, description: desc, code: '', codeLines: [] }
				depth = 1
			}
		}
	}
	return out
}

/** 扫描全部 demo 目录，key 与目录名一致（kebab-case） */
const examples = {}
for (const dir of readdirSync(demoRoot)) {
	if (!dir.startsWith('demo-') || dir === 'demo-section' || dir === 'demo-template') continue
	const file = join(demoRoot, dir, `${dir}.uvue`)
	if (!existsSync(file)) continue
	const sections = parseSections(readFileSync(file, 'utf8'))
	if (!sections.length) continue
	examples[dir.slice(5)] = sections.map((s, i) => ({ id: `${dir.slice(5)}-${i}`, ...s }))
}

mkdirSync(dirname(outFile), { recursive: true })
writeFileSync(outFile, JSON.stringify(examples, null, '\t'))
const total = Object.values(examples).reduce((n, v) => n + v.length, 0)
console.log(`[gen-examples] ${Object.keys(examples).length} 个组件 / ${total} 段用法代码 -> src/data/examples.json`)
