/**
 * 轻量模板代码高亮：面向 .uvue 单文件组件的 template / script 片段。
 *
 * 策略：先按整段切出 template 与 script 区（各自语法），再在行边界内做
 * 标签 / 属性 / 字符串 / 关键字 / 注释分词，保证跨行标记不串色。
 * 返回逐行 HTML（已转义 + span 包裹），由调用方直接 v-html 渲染。
 */

const ESC: Record<string, string> = {
	'&': '&amp;',
	'<': '&lt;',
	'>': '&gt;',
	'"': '&quot;',
	"'": '&#39;',
}

function esc(s: string): string {
	return s.replace(/[&<>"']/g, (c) => ESC[c])
}

/** script 区语法：关键字 / 字面量 / 注释 / 字符串 / 模板字符串 */
const JS_KEYWORDS =
	/\b(import|from|export|default|const|let|var|function|return|if|else|for|while|new|typeof|interface|type|extends|implements|class|async|await|of|in|as|ref|computed|watch|onMounted|defineProps|defineEmits|withDefaults|true|false|null|undefined|this)\b/

type Token = { text: string; cls: string }

/** script 片段分词（逐行，字符串优先） */
function tokenizeScript(line: string): Token[] {
	const tokens: Token[] = []
	let i = 0
	let buf = ''
	const flush = () => {
		if (buf) {
			const kw = JS_KEYWORDS.exec(buf)
			if (kw && kw.index === 0) {
				tokens.push({ text: kw[0], cls: 'tok-kw' })
				buf = buf.slice(kw[0].length)
				return
			}
			// 数字字面量
			const num = /^\d+(\.\d+)?/.exec(buf)
			if (num) {
				tokens.push({ text: num[0], cls: 'tok-num' })
				buf = buf.slice(num[0].length)
				return
			}
			// 普通词：函数调用名（后跟 ( ）标色
			const word = /^[A-Za-z_$][\w$]*/.exec(buf)
			if (word && /^\s*\(/.test(buf.slice(word[0].length))) {
				tokens.push({ text: word[0], cls: 'tok-fn' })
				buf = buf.slice(word[0].length)
				return
			}
			if (word) {
				tokens.push({ text: word[0], cls: '' })
				buf = buf.slice(word[0].length)
				return
			}
			tokens.push({ text: buf[0], cls: '' })
			buf = buf.slice(1)
		} else {
			tokens.push({ text: line[i], cls: '' })
			i++
		}
	}
	while (i < line.length) {
		const rest = line.slice(i)
		// 行注释
		const comment = /^\/\/.*/.exec(rest)
		if (comment) {
			tokens.push({ text: comment[0], cls: 'tok-comment' })
			i += comment[0].length
			continue
		}
		// 字符串与模板字符串
		const str = /^('(?:[^'\\]|\\.)*'|"(?:[^"\\]|\\.)*"|`(?:[^`\\]|\\.)*`)/.exec(rest)
		if (str) {
			tokens.push({ text: str[0], cls: 'tok-str' })
			i += str[0].length
			continue
		}
		flush()
	}
	return tokens
}

/** template 片段：标签行（含属性）与插值分词 */
function tokenizeTemplateLine(line: string): Token[] {
	const tokens: Token[] = []
	const tagRe = /(<\/?)([a-zA-Z][\w.-]*)((?:"[^"]*"|'[^']*'|[^>"'])*)?(\/?>)?/g
	let last = 0
	let m: RegExpExecArray | null
	while ((m = tagRe.exec(line))) {
		if (m.index > last) tokens.push(...tokenizeMustache(line.slice(last, m.index)))
		tokens.push({ text: m[1], cls: 'tok-punct' })
		tokens.push({ text: m[2] ?? '', cls: 'tok-tag' })
		const attrs = m[3] ?? ''
		// 属性分词：空格 + 属性名（可选 = "值" / = '值'），如 title="x" :show="ok" @click="fn"
		const attrRe = /(\s+)([@:a-zA-Z][\w.:-]*)(?:=("[^"]*"|'[^']*'))?/g
		let a: RegExpExecArray | null
		let aLast = 0
		const attrParts: Token[] = []
		while ((a = attrRe.exec(attrs))) {
			if (a.index > aLast) attrParts.push({ text: attrs.slice(aLast, a.index), cls: '' })
			attrParts.push({ text: a[1], cls: '' })
			attrParts.push({ text: a[2], cls: 'tok-attr' })
			if (a[3]) attrParts.push({ text: '=', cls: 'tok-punct' }, { text: a[3], cls: 'tok-str' })
			aLast = a.index + a[0].length
		}
		if (aLast < attrs.length) attrParts.push({ text: attrs.slice(aLast), cls: '' })
		tokens.push(...attrParts)
		if (m[4]) tokens.push({ text: m[4], cls: 'tok-punct' })
		last = tagRe.lastIndex
	}
	if (last < line.length) tokens.push(...tokenizeMustache(line.slice(last)))
	return tokens
}

/** 插值 {{ expr }} 内部按 script 语法再着色 */
function tokenizeMustache(text: string): Token[] {
	const out: Token[] = []
	const re = /(\{\{[^}]*\}\})/g
	let last = 0
	let m: RegExpExecArray | null
	while ((m = re.exec(text))) {
		if (m.index > last) out.push({ text: text.slice(last, m.index), cls: '' })
		const expr = m[0].slice(2, -2)
		out.push({ text: '{{', cls: 'tok-mustache' })
		for (const t of tokenizeScript(expr)) out.push(t)
		out.push({ text: '}}', cls: 'tok-mustache' })
		last = re.lastIndex
	}
	if (last < text.length) out.push({ text: text.slice(last), cls: '' })
	return out
}

export interface HighlightLine {
	html: string
}

/**
 * 高亮一段 .uvue 源码（模板片段或含 script 的完整片段）。
 * 返回逐行预转义 HTML，配合 v-html 使用。
 */
export function highlight(code: string): HighlightLine[] {
	const lines = code.split('\n')
	let inScript = false
	return lines.map((line) => {
		const t = line.trim()
		if (t.startsWith('<script')) inScript = true
		const tokens = inScript || /^<script/.test(t) ? tokenizeScript(line) : tokenizeTemplateLine(line)
		if (t.startsWith('</script>')) inScript = false
		const html = tokens.map((tk) => (tk.cls ? `<span class="${tk.cls}">${esc(tk.text)}</span>` : esc(tk.text))).join('')
		return { html }
	})
}
