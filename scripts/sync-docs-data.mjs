/**
 * 把组件库 API 数据源（Xq UI X/common/docs.ts、components.config.ts）同步到
 * src/data/vendor/ 仓库内快照，供构建时引用。
 *
 * 组件库工程（../Xq UI X）存在时同步最新内容（保留本地实时同步）；
 * 缺失时（如 CI 独立环境）跳过，沿用仓库内快照。
 * 文档站构建前执行（npm 的 predev / prebuild 钩子自动跑）。
 */
import { existsSync, mkdirSync, copyFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'

const root = dirname(dirname(fileURLToPath(import.meta.url)))
const commonSrc = join(root, '..', 'Xq UI X', 'common')
const vendorDest = join(root, 'src', 'data', 'vendor')

const FILES = ['docs.ts', 'components.config.ts']

if (!existsSync(join(commonSrc, 'docs.ts'))) {
	console.warn('[sync-docs-data] 未找到组件库数据源：' + commonSrc)
	console.warn('[sync-docs-data] 沿用仓库内 src/data/vendor/ 快照。')
	process.exit(0)
}

mkdirSync(vendorDest, { recursive: true })
for (const name of FILES) {
	copyFileSync(join(commonSrc, name), join(vendorDest, name))
}
console.log(`[sync-docs-data] ${FILES.length} 个数据源已同步 -> src/data/vendor/`)
