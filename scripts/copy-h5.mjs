/**
 * 把组件库 H5 编译产物（Xq UI X/unpackage/dist/build/web）复制到文档站 public/h5/ 下，
 * 并把 index.html 里的绝对路径（/assets/...）改成相对路径（assets/...），
 * 使其可以在任意子路径（如 /h5/）或 file:// 下运行。
 *
 * 文档站构建前执行（npm 的 predev / prebuild 钩子自动跑）。
 * H5 产物缺失时跳过并提示（不影响文档站本身构建）。
 */
import { existsSync, mkdirSync, cpSync, readFileSync, writeFileSync } from 'node:fs'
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

console.log('[copy-h5] H5 产物已复制到 public/h5/（绝对路径已改相对）')
