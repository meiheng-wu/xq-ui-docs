# xq-ui-docs

Xq UI X 组件文档站（纯 Vue 3 + Vite 独立项目）。

## 布局

参照主流 uni-app 组件库文档站三栏式设计：

```
┌────────────────────────────────────────────┐
│ 顶部横幅 + 导航栏（暗色横幅 / 组件 / Gitee）│
├──────────┬──────────────────────┬──────────┤
│ 左侧栏    │  中间文档正文          │ 右侧手机  │
│ 组件清单  │  说明 → 兼容性 →       │ 模拟器    │
│ 分组+搜索 │  示例 → 参数配置 →     │ (iframe  │
│          │  Props/Events/Slots   │  嵌 H5)  │
└──────────┴──────────────────────┴──────────┘
```

- **左侧栏**：按分组列出全部组件，支持标题过滤，移动端抽屉式收起
- **中间正文**：说明 / 兼容性表格 / 基础用法 / API 表格（Props / Events / Slots / Expose，数据来自组件库 `common/docs.ts`，单一数据源实时同步）/ 上一篇下一篇
- **右侧手机模拟器**：iframe 嵌套组件库 H5 编译产物的对应演示页，组件真实渲染可交互；`alert-tips` 已打样「参数配置」面板 → `postMessage` → H5 页面实时调参

## 数据源

| 数据 | 来源 | 同步方式 |
| --- | --- | --- |
| 组件 API 表 | `Xq UI X/common/docs.ts` | Vite alias `@docs-data` 直接引用，改完即生效 |
| 组件清单/分组 | 本地 `src/data/components.ts` | 与 docs.ts 键名对齐，新组件手动补一行 |
| 演示页路由 | 本地 `src/data/demo-routes.ts` | key → pages.json 演示页路径，新组件补一行 |

## 运行

```bash
cd xq-ui-docs
npm install
npm run dev        # http://localhost:5174
npm run build      # 产物 dist/（纯静态）
```

## H5 演示站地址

`src/data/demo-routes.ts` 的 `DEMO_H5_BASE` 默认指向 `https://cjwdwumh.github.io/xq-ui-x-demo/`。
本地联调时在 `xq-ui-docs/.env.local` 写：

```
VITE_DEMO_H5_BASE=http://localhost:8080/
```

（指向本地静态服务器伺服的 `Xq UI X/unpackage/dist/build/web` 产物。）

## 部署（GitHub Pages）

构建产物 `dist/` 推到独立仓库 `xq-ui-docs` 的 `gh-pages` 分支或用 Actions 部署即可；iframe 演示站与文档站同源（同在 `用户名.github.io` 下），postMessage 参数桥无跨域问题。
