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
	// @ts-expect-error Vite 注入
	const env = import.meta.env?.VITE_DEMO_H5_BASE
	if (env) return env
	// public/h5 是否内置由构建期常量注入；dev 下探测 public 目录
	// @ts-expect-error 构建期 define 注入
	if (import.meta.env?.VITE_H5_EMBEDDED) return 'h5/index.html?'
	return 'https://cjwdwumh.github.io/xq-ui-x-demo/'
}

const DEMO_H5_BASE: string = resolveBase()

/** 组件 key → 演示页路径（不含前导 #/） */
const ROUTE_MAP: Record<string, string> = {
	'action-sheet': 'pages/componentsB/actionSheet/index',
	'alert-tips': 'pages/componentsB/alertTips/index',
	'avatar': 'pages/componentsA/avatar/index',
	'avatar-cropper': 'pages/componentsA/avatarCropper/index',
	'back-top': 'pages/componentsB/backTop/index',
	'badge': 'pages/componentsA/badge/index',
	'button': 'pages/componentsA/button/index',
	'buttonGroup': 'pages/componentsA/buttonGroup/index',
	'calendar': 'pages/componentsA/calendar/index',
	'card': 'pages/componentsC/card/index',
	'cell': 'pages/componentsA/cell/index',
	'cellGroup': 'pages/componentsA/cellGroup/index',
	'checkbox': 'pages/componentsA/checkbox/index',
	'checkbox-group': 'pages/componentsA/checkboxGroup/index',
	'circle-progress': 'pages/componentsB/circleProgress/index',
	'collapse': 'pages/componentsC/collapse/index',
	'color': 'pages/componentsC/color/index',
	'color-picker': 'pages/componentsB/colorPicker/index',
	'color-picker-panel': 'pages/componentsB/colorPickerPanel/index',
	'count-down': 'pages/componentsB/countDown/index',
	'count-to': 'pages/componentsB/countTo/index',
	'datePicker': 'pages/componentsA/datePicker/index',
	'datePickerPane': 'pages/componentsA/datePickerPane/index',
	'descriptions': 'pages/componentsC/descriptions/index',
	'divider': 'pages/componentsA/divider/index',
	'dropdown': 'pages/componentsB/dropdown/index',
	'empty': 'pages/componentsC/empty/index',
	'fab': 'pages/componentsB/fab/index',
	'filePreview': 'pages/componentsC/filePreview/index',
	'form': 'pages/componentsA/form/index',
	'full-screen': 'pages/componentsB/fullScreen/index',
	'gap': 'pages/componentsC/gap/index',
	'grid': 'pages/componentsC/grid/index',
	'icon': 'pages/componentsA/icon/index',
	'image': 'pages/componentsA/image/index',
	'index-list': 'pages/componentsB/indexList/index',
	'input': 'pages/componentsA/input/index',
	'input-otp': 'pages/componentsA/inputOtp/index',
	'keyboard': 'pages/componentsA/keyboard/index',
	'lazy-load': 'pages/componentsC/lazyLoad/index',
	'layout': 'pages/componentsA/layout/index',
	'link': 'pages/componentsA/link/index',
	'loading': 'pages/componentsB/loading/index',
	'loading-popup': 'pages/componentsB/loadingPopup/index',
	'mask': 'pages/componentsB/mask/index',
	'modal': 'pages/componentsB/modal/index',
	'navbar': 'pages/componentsB/navbar/index',
	'no-network': 'pages/componentsB/noNetwork/index',
	'notice-bar': 'pages/componentsB/noticeBar/index',
	'number-box': 'pages/componentsA/numberBox/index',
	'pagination': 'pages/componentsC/pagination/index',
	'picker': 'pages/componentsA/picker/index',
	'popconfirm': 'pages/componentsB/popconfirm/index',
	'popup': 'pages/componentsB/popup/index',
	'progress': 'pages/componentsC/progress/index',
	'qrcode': 'pages/componentsC/qrcode/index',
	'radio': 'pages/componentsA/radio/index',
	'radio-group': 'pages/componentsA/radioGroup/index',
	'rate': 'pages/componentsA/rate/index',
	'read-more': 'pages/componentsC/readMore/index',
	'root-portal': 'pages/componentsB/rootPortal/index',
	'safe-bottom': 'pages/componentsB/safeBottom/index',
	'search': 'pages/componentsA/search/index',
	'section': 'pages/componentsC/section/index',
	'select': 'pages/componentsA/select/index',
	'signature': 'pages/componentsA/signature/index',
	'skeleton': 'pages/componentsC/skeleton/index',
	'slider': 'pages/componentsA/slider/index',
	'statistic': 'pages/componentsC/statistic/index',
	'status-bar': 'pages/componentsB/statusBar/index',
	'steps': 'pages/componentsB/steps/index',
	'sticky': 'pages/componentsB/sticky/index',
	'swiper': 'pages/componentsC/swiper/index',
	'switch': 'pages/componentsA/switch/index',
	'tabbar': 'pages/componentsB/tabbar/index',
	'table': 'pages/componentsC/table/index',
	'tablePlus': 'pages/componentsC/tablePlus/index',
	'tabs': 'pages/componentsB/tabs/index',
	'tag': 'pages/componentsA/tag/index',
	'text': 'pages/componentsA/text/index',
	'time-line': 'pages/componentsB/timeLine/index',
	'time-picker': 'pages/componentsA/timePicker/index',
	'timeSelect': 'pages/componentsA/timeSelect/index',
	'top-tips': 'pages/componentsB/topTips/index',
	'tour': 'pages/componentsB/tour/index',
	'transfer': 'pages/componentsA/transfer/index',
	'transition': 'pages/componentsB/transition/index',
	'tree': 'pages/componentsA/tree/index',
	'treeSelect': 'pages/componentsA/treeSelect/index',
	'upload': 'pages/componentsA/upload/index',
	'verification-code': 'pages/componentsA/verificationCode/index',
	'waterfall': 'pages/componentsC/waterfall/index',
	'watermark': 'pages/componentsC/watermark/index',
}

/** 取组件演示页完整 URL；无映射返回 null（手机壳显示占位） */
export function demoUrl(key: string): string | null {
	const route = ROUTE_MAP[key]
	if (!route) return null
	// 内置模式 base 形如 'h5/index.html?'：query 占位避免 dev Server SPA fallback，
	// hash 路由拼在其后由 H5 应用自身解析
	return DEMO_H5_BASE + '#/' + route
}
