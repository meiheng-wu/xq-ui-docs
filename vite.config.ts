import { fileURLToPath, URL } from 'node:url'
import { existsSync } from 'node:fs'
import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'

// public/h5/ 存在（copy-h5 已跑）时注入内置演示产物标记
const h5Embedded = existsSync(fileURLToPath(new URL('./public/h5/index.html', import.meta.url)))

export default defineConfig({
	plugins: [vue()],
	define: {
		'import.meta.env.VITE_H5_EMBEDDED': JSON.stringify(h5Embedded),
	},
	resolve: {
		alias: {
			'@': fileURLToPath(new URL('./src', import.meta.url)),
			// 组件库 API 数据源：引用仓库内快照（predev/prebuild 的 sync-docs-data
			// 在本机构建时自动从 ../Xq UI X/common 同步最新内容，CI 独立环境直接用快照）
			'@docs-data': fileURLToPath(new URL('./src/data/vendor/docs.ts', import.meta.url)),
			'@components-config': fileURLToPath(new URL('./src/data/vendor/components.config.ts', import.meta.url)),
		},
		// 让 Vite 把 .uvue 后缀当 ts 处理不了——docs.ts 只 import 类型，无 .uvue 依赖，可安全引用
	},
	server: { port: 5174 },
})
