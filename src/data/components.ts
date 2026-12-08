/**
 * 组件清单与分组（文档站侧边栏数据源）。
 * 键名与组件库目录名（去 xq- 前缀）及 common/docs.ts 的文档键对齐。
 * 部分键为驼峰（如 avatarGroup），与 docs.ts 保持一致。
 */
export interface DocItem {
	key: string
	title: string
}

export interface DocGroup {
	name: string
	items: DocItem[]
}

const t = (key: string, title: string): DocItem => ({ key, title })

export const docGroups: DocGroup[] = [
	{
		name: '基础组件',
		items: [
			t('button', 'Button 按钮'),
			t('buttonGroup', 'ButtonGroup 按钮组'),
			t('icon', 'Icon 图标'),
			t('tag', 'Tag 标签'),
			t('divider', 'Divider 分割线'),
			t('text', 'Text 文本'),
			t('link', 'Link 链接'),
			t('image', 'Image 图片'),
			t('lazy-load', 'LazyLoad 懒加载'),
			t('avatar', 'Avatar 头像'),
			t('avatarGroup', 'AvatarGroup 头像组'),
			t('avatar-cropper', 'ImageCropper 图片剪裁'),
			t('badge', 'Badge 徽标'),
			t('color', 'Color 颜色'),
		],
	},
	{
		name: '布局组件',
		items: [
			t('layout', 'Layout 栅格'),
			t('cell', 'Cell 单元格'),
			t('cellGroup', 'CellGroup 单元格分组'),
			t('card', 'Card 卡片'),
			t('grid', 'Grid 宫格'),
			t('gap', 'Gap 间距'),
		],
	},
	{
		name: '导航组件',
		items: [
			t('navbar', 'Navbar 导航栏'),
			t('tabbar', 'Tabbar 标签栏'),
			t('tabs', 'Tabs 标签页'),
			t('subsection', 'Subsection 分段器'),
			t('index-list', 'IndexList 索引列表'),
			t('virtual-list', 'VirtualList 虚拟长列表'),
			t('dropdown', 'Dropdown 下拉菜单'),
			t('tooltip', 'Tooltip 文字提示'),
			t('pagination', 'Pagination 分页器'),
			t('back-top', 'BackTop 回到顶部'),
			t('fab', 'Fab 悬浮按钮'),
		],
	},
	{
		name: '表单组件',
		items: [
			t('input', 'Input 输入框'),
			t('textarea', 'Textarea 文本域'),
			t('search', 'Search 搜索框'),
			t('auto-complete', 'AutoComplete 自动完成'),
			t('number-box', 'NumberBox 步进器'),
			t('switch', 'Switch 开关'),
			t('radio', 'Radio 单选框'),
			t('radio-group', 'RadioGroup 单选框组'),
			t('checkbox', 'Checkbox 复选框'),
			t('checkbox-group', 'CheckboxGroup 复选框组'),
			t('slider', 'Slider 滑块'),
			t('signature', 'Signature 签名'),
			t('rate', 'Rate 评分'),
			t('select', 'Select 选择器'),
			t('tree', 'Tree 树形控件'),
			t('treeSelect', 'TreeSelect 树选择'),
			t('transfer', 'Transfer 穿梭框'),
		t('form', 'Form 表单'),
		t('formRender', 'FormRender 配置表单'),
		t('picker', 'Picker 选择器'),
			t('calendar', 'Calendar 日历'),
			t('datePicker', 'DatePicker 日期选择'),
			t('datePickerPane', 'DatePickerPane 日期面板'),
			t('time-picker', 'TimePicker 时间选择'),
			t('timeSelect', 'TimeSelect 时间点选'),
			t('keyboard', 'Keyboard 虚拟键盘'),
			t('upload', 'Upload 上传'),
			t('idcardUpload', 'IdcardUpload 身份证上传'),
			t('verification-code', 'VerificationCode 验证码'),
			t('input-otp', 'InputOtp 验证码输入'),
			t('color-picker', 'ColorPicker 颜色选择'),
			t('color-picker-panel', 'ColorPickerPanel 颜色面板'),
		],
	},
	{
		name: '反馈组件',
		items: [
			t('toast', 'Toast 消息提示'),
			t('modal', 'Modal 对话框'),
			t('action-sheet', 'ActionSheet 动作面板'),
			t('swipe-action', 'SwipeAction 滑动操作'),
			t('swipe-action-group', 'SwipeActionGroup 滑动操作组'),
			t('popup', 'Popup 弹出层'),
			t('popconfirm', 'Popconfirm 气泡确认框'),
			t('tour', 'Tour 引导'),
			t('tourStep', 'TourStep 引导步骤'),
			t('mask', 'Mask 遮罩层'),
			t('loading', 'Loading 加载动画'),
			t('loading-popup', 'LoadingPopup 加载弹窗'),
			t('loadmore', 'Loadmore 加载更多'),
			t('skeleton', 'Skeleton 骨架屏'),
			t('progress', 'Progress 进度条'),
			t('circle-progress', 'CircleProgress 环形进度'),
			t('notice-bar', 'NoticeBar 通知栏'),
			t('steps', 'Steps 步骤条'),
			t('time-line', 'TimeLine 时间线'),
			t('empty', 'Empty 空状态'),
			t('no-network', 'NoNetwork 无网络'),
			t('alert-tips', 'AlertTips 警告提示'),
			t('top-tips', 'TopTips 顶部提示'),
			t('transition', 'Transition 动画'),
			t('read-more', 'ReadMore 展开阅读'),
			t('count-down', 'CountDown 倒计时'),
			t('count-to', 'CountTo 数字滚动'),
		],
	},
	{
		name: '数据展示',
		items: [
			t('table', 'Table 表格'),
			t('tableColumn', 'TableColumn 表格列'),
			t('td', 'Td 单元格'),
			t('th', 'Th 表头单元格'),
			t('tr', 'Tr 行'),
			t('tablePlus', 'TablePlus 高级表格'),
			t('treeTable', 'TreeTable 树形表格'),
			t('waterfall', 'Waterfall 瀑布流'),
			t('collapse', 'Collapse 折叠面板'),
			t('descriptions', 'Descriptions 描述列表'),
			t('section', 'Section 内容区块'),
			t('statistic', 'Statistic 数值统计'),
			t('qrcode', 'Qrcode 二维码'),
			t('poster', 'Poster 分享海报'),
			t('watermark', 'Watermark 水印'),
			t('filePreview', 'FilePreview 文件预览'),
			t('fileViewer', 'FileViewer 文件查看器'),
			t('mdInline', 'MdInline 行内渲染'),
		],
	},
	{
		name: '特殊组件',
		items: [
			t('swiper', 'Swiper 轮播图'),
			t('sticky', 'Sticky 吸顶'),
			t('full-screen', 'FullScreen 全屏'),
			t('root-portal', 'RootPortal 根节点渲染'),
			t('status-bar', 'StatusBar 状态栏'),
			t('safe-bottom', 'SafeBottom 安全底'),
			t('config-provider', 'ConfigProvider 全局配置'),
		],
	},
]

/** 全部组件平铺清单 */
export const allItems: DocItem[] = docGroups.flatMap((g) => g.items)

/** 按 key 查组件（找不到返回 undefined） */
export const findItem = (key: string): DocItem | undefined => allItems.find((i) => i.key === key)

/** 上一个 / 下一个组件（文档页底部导航） */
export function neighbors(key: string): { prev?: DocItem; next?: DocItem } {
	const i = allItems.findIndex((it) => it.key === key)
	return {
		prev: i > 0 ? allItems[i - 1] : undefined,
		next: i >= 0 && i < allItems.length - 1 ? allItems[i + 1] : undefined,
	}
}
