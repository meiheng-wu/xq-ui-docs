/**
 * 把组件库 H5 编译产物（Xq UI X/unpackage/dist/build/web）复制到文档站 public/h5/ 下，
 * 并把 index.html 里的绝对路径（/assets/...）改成相对路径（assets/...），
 * 使其可以在任意子路径（如 /h5/）或 file:// 下运行。
 *
 * 文档站构建前执行（npm 的 predev / prebuild 钩子自动跑）。
 * H5 产物缺失时跳过并提示（不影响文档站本身构建）。
 */
import { existsSync, mkdirSync, cpSync, readFileSync, writeFileSync, readdirSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'

const root = dirname(dirname(fileURLToPath(import.meta.url)))
const h5Src = join(root, '..', 'Xq UI X', 'unpackage', 'dist', 'build', 'web')
const h5Dest = join(root, 'public', 'h5')

if (!existsSync(join(h5Src, 'index.html'))) {
	console.warn('[copy-h5] 未找到 H5 编译产物：' + h5Src)
	console.warn('[copy-h5] 请先在 HBuilderX 编译 Web 端，或运行 cli publish web。跳过复制。')
	process.exit(0)
}

mkdirSync(h5Dest, { recursive: true })
cpSync(h5Src, h5Dest, { recursive: true })

// index.html 绝对路径 → 相对路径
const indexPath = join(h5Dest, 'index.html')
const html = readFileSync(indexPath, 'utf-8')
const fixed = html
	.replaceAll('href="/', 'href="')
	.replaceAll('src="/', 'src="')
writeFileSync(indexPath, fixed, 'utf-8')

// 运行时补丁：uni-app 构建烘焙 router base:"/"，部署到子路径（如 /xq-ui-docs/h5/）时
// 动态 chunk、tabbar 图标等按根路径拼接导致 404。改为 "./"（uni-app 原生支持相对 base，
// 运行时会按文档路径解析资源）。入口文件名带 hash，按特征串全量扫 assets/*.js。
// 另：Vite 预加载助手把依赖 chunk/CSS 前缀为根绝对路径（"/"+e），CSS 预加载 404 会让
// 动态 import() 整体 reject（表现即"连接服务器超时"）。改为去掉前缀——相对入口文档
// （h5/index.html）解析到 h5/assets/ 下，与依赖清单里的 "assets/xxx" 拼接语义一致。
let jsPatched = 0
const assetsDir = join(h5Dest, 'assets')
if (existsSync(assetsDir)) {
	const REPLACEMENTS = [
		['router:{mode:"hash",base:"/",assets:"assets",routerBase:"/"}', 'router:{mode:"hash",base:"./",assets:"assets",routerBase:"./"}'],
		['(t=function(e){return"/"+e}(t))in d', '(t=function(e){return e}(t))in d'],
	]
	for (const name of readdirSync(assetsDir)) {
		if (!name.endsWith('.js')) continue
		const p = join(assetsDir, name)
		let content = readFileSync(p, 'utf-8')
		let hit = false
		for (const [baked, patched] of REPLACEMENTS) {
			if (content.includes(baked)) {
				content = content.replaceAll(baked, patched)
				hit = true
			}
		}
		if (hit) {
			writeFileSync(p, content, 'utf-8')
			jsPatched++
		}
	}
}

// CSS 内字体等 url(/assets/...) 根绝对路径 → 相对（css 与字体同在 assets/ 下）
let cssPatched = 0
for (const name of existsSync(assetsDir) ? readdirSync(assetsDir) : []) {
	if (!name.endsWith('.css')) continue
	const p = join(assetsDir, name)
	const content = readFileSync(p, 'utf-8')
	if (content.includes('url(/assets/')) {
		writeFileSync(p, content.replaceAll('url(/assets/', 'url('), 'utf-8')
		cssPatched++
	}
}

console.log(
	'[copy-h5] H5 产物已复制到 public/h5/（绝对路径已改相对' +
		(jsPatched ? `，router base 已补丁 ${jsPatched} 个 js` : '') +
		(cssPatched ? `，css url 已补丁 ${cssPatched} 个` : '') +
		'）',
)
