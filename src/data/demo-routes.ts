/**
 * 组件 key → H5 演示页 hash 路由映射。
 *
 * H5 站点 = 组件库工程 Web 编译产物（unpackage/dist/build/web）部署后的地址。
 * 演示页路由 = subPackage root + 页面 path（pages.json）。
 *
 * 维护方式：新增组件演示页后在此补一行；无演示页的组件不映射，手机壳显示占位。
 * DEMO_H5_BASE 部署后替换为线上地址，本地开发指向本地静态服务器。
 */

/**
 * 演示站地址解析优先级：
 * 1. VITE_DEMO_H5_BASE 环境变量（本地联调外部 H5 站时用，.env.local）
 * 2. 内置产物 public/h5/（存在即用，文档站部署到哪演示就在哪，零外部依赖）
 * 3. GitHub Pages 外部地址（兜底，未内置产物时）
 */
function resolveBase(): string {
	const env = import.meta.env?.VITE_DEMO_H5_BASE as string | undefined
	if (env) return env
	// public/h5 是否内置由构建期常量注入
	if (import.meta.env?.VITE_H5_EMBEDDED) return 'h5/index.html?'
	return 'https://meiheng-wu.github.io/xq-ui-x-demo/'
}

const DEMO_H5_BASE: string = resolveBase()

/** 组件 key → 演示页路径（不含前导 #/） */
const ROUTE_MAP: Record<string, string> = {
	'action-sheet': 'pages/componentsB/actionSheet/index',
	'alert-tips': 'pages/componentsB/alertTips/index',
	'avatar': 'pages/componentsC/avatar/index',
	'avatarGroup': 'pages/componentsC/avatar/index',
	'avatar-cropper': 'pages/componentsA/avatarCropper/index',
	'back-top': 'pages/componentsB/backTop/index',
	'badge': 'pages/componentsC/badge/index',
	'button': 'pages/componentsA/button/index',
	'buttonGroup': 'pages/componentsA/button/index',
	'calendar': 'pages/componentsA/calendar/index',
	'card': 'pages/componentsC/card/index',
	'cell': 'pages/componentsC/cell/index',
	'cellGroup': 'pages/componentsC/cell/index',
	'checkbox': 'pages/componentsA/checkbox/index',
	'checkbox-group': 'pages/componentsA/checkbox/index',
	'collapse': 'pages/componentsC/collapse/index',
	'color': 'pages/componentsC/color/index',
	'color-picker': 'pages/componentsA/colorPicker/index',
	'circle-progress': 'pages/componentsC/progress/index',
	'color-picker-panel': 'pages/componentsA/colorPicker/index',
	'count-down': 'pages/componentsC/countDown/index',
	'count-to': 'pages/componentsC/countTo/index',
	'datePicker': 'pages/componentsA/datePicker/index',
	'datePickerPane': 'pages/componentsA/datePickerPane/index',
	'descriptions': 'pages/componentsC/descriptions/index',
	'divider': 'pages/componentsC/divider/index',
	'dropdown': 'pages/componentsB/dropdown/index',
	'empty': 'pages/componentsC/empty/index',
	'fab': 'pages/componentsC/fab/index',
	'filePreview': 'pages/componentsC/filePreview/index',
	'form': 'pages/componentsA/form/index',
	'formRender': 'pages/componentsA/formRender/index',
	'full-screen': 'pages/componentsB/fullScreen/index',
	'gap': 'pages/componentsC/gap/index',
	'grid': 'pages/componentsC/grid/index',
	'icon': 'pages/componentsA/icon/index',
	'image': 'pages/componentsC/image/index',
	'index-list': 'pages/componentsB/indexList/index',
	'virtual-list': 'pages/componentsB/virtualList/index',
	'input': 'pages/componentsA/input/index',
	'input-otp': 'pages/componentsA/inputOtp/index',
	'keyboard': 'pages/componentsA/keyboard/index',
	'lazy-load': 'pages/componentsC/lazyLoad/index',
	'layout': 'pages/componentsC/layout/index',
	'link': 'pages/componentsC/link/index',
	'loading': 'pages/componentsB/loading/index',
	'loading-popup': 'pages/componentsB/loadingPopup/index',
	'loadmore': 'pages/componentsB/loadmore/index',
	'mask': 'pages/componentsB/mask/index',
	'modal': 'pages/componentsB/modal/index',
	'navbar': 'pages/componentsB/navbar/index',
	'no-network': 'pages/componentsB/noNetwork/index',
	'notice-bar': 'pages/componentsC/noticeBar/index',
	'number-box': 'pages/componentsA/numberBox/index',
	'pagination': 'pages/componentsC/pagination/index',
	'picker': 'pages/componentsA/picker/index',
	'popconfirm': 'pages/componentsB/popconfirm/index',
	'popup': 'pages/componentsB/popup/index',
	'poster': 'pages/componentsC/poster/index',
	'progress': 'pages/componentsC/progress/index',
	'qrcode': 'pages/componentsC/qrcode/index',
	'radio': 'pages/componentsA/radio/index',
	'radio-group': 'pages/componentsA/radio/index',
	'rate': 'pages/componentsA/rate/index',
	'read-more': 'pages/componentsC/readMore/index',
	'root-portal': 'pages/componentsB/rootPortal/index',
	'safe-bottom': 'pages/componentsC/safeBottom/index',
	'search': 'pages/componentsA/search/index',
	'auto-complete': 'pages/componentsA/autoComplete/index',
	'section': 'pages/componentsB/section/index',
	'select': 'pages/componentsA/select/index',
	'signature': 'pages/componentsA/signature/index',
	'skeleton': 'pages/componentsC/skeleton/index',
	'slider': 'pages/componentsA/slider/index',
	'statistic': 'pages/componentsC/statistic/index',
	'status-bar': 'pages/componentsC/statusBar/index',
	'steps': 'pages/componentsB/steps/index',
	'sticky': 'pages/componentsB/sticky/index',
	'swipe-action': 'pages/componentsB/swipeAction/index',
	'swipe-action-group': 'pages/componentsB/swipeAction/index',
	'swiper': 'pages/componentsC/swiper/index',
	'switch': 'pages/componentsA/switch/index',
	'tabbar': 'pages/componentsB/tabbar/index',
	'table': 'pages/componentsC/table/index',
	'tableColumn': 'pages/componentsC/table/index',
	'td': 'pages/componentsC/table/index',
	'th': 'pages/componentsC/table/index',
	'tr': 'pages/componentsC/table/index',
	'tablePlus': 'pages/componentsC/table-plus/index',
	'treeTable': 'pages/componentsC/tree-table/index',
	'tabs': 'pages/componentsB/tabs/index',
	'tag': 'pages/componentsA/tag/index',
	'text': 'pages/componentsC/text/index',
	'textarea': 'pages/componentsA/textarea/index',
	'time-line': 'pages/componentsC/timeLine/index',
	'time-picker': 'pages/componentsA/timePicker/index',
	'timeSelect': 'pages/componentsA/time-select/index',
	'top-tips': 'pages/componentsB/topTips/index',
	'tour': 'pages/componentsB/tour/index',
	'tourStep': 'pages/componentsB/tour/index',
	'transfer': 'pages/componentsA/transfer/index',
	'transition': 'pages/componentsB/transition/index',
	'tree': 'pages/componentsC/tree/index',
	'treeSelect': 'pages/componentsA/treeSelect/index',
	'upload': 'pages/componentsA/upload/index',
	'idcardUpload': 'pages/componentsA/idcardUpload/index',
	'verification-code': 'pages/componentsA/verificationCode/index',
	'waterfall': 'pages/componentsC/waterfall/index',
	'watermark': 'pages/componentsC/watermark/index',
	'fileViewer': 'pages/componentsC/filePreview/index',
	'mdInline': 'pages/componentsC/filePreview/index',
	'toast': 'pages/componentsB/toast/index',
	'tooltip': 'pages/componentsB/tooltip/index',
	'subsection': 'pages/componentsB/subsection/index',
	'config-provider': 'pages/componentsC/configProvider/index',
}

/** 演示页路径 → 主组件 key（反向映射；同页多 key 时取先注册的主组件，如 td/th/tr → table） */
const ROUTE_TO_KEY: Record<string, string> = {}
for (const [k, r] of Object.entries(ROUTE_MAP)) {
	if (!(r in ROUTE_TO_KEY)) ROUTE_TO_KEY[r] = k
}

/** 反查：演示页路径（不含前导 #/ 与 query）→ 组件 key；无匹配返回 null */
export function keyByRoute(route: string): string | null {
	return ROUTE_TO_KEY[route] ?? null
}

/** 取组件演示页完整 URL；无映射返回 null（手机壳显示占位） */
export function demoUrl(key: string): string | null {
	const route = ROUTE_MAP[key]
	if (!route) return null
	// 内置模式 base 形如 'h5/index.html?'：query 占位避免 dev Server SPA fallback，
	// hash 路由拼在其后由 H5 应用自身解析
	return DEMO_H5_BASE + '#/' + route
}
