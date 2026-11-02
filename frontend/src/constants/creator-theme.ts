/**
 * 造境主题（墨色底 + 暖金描边）的共享样式串。
 *
 * 只放 className，不新建样式表；这些串在多个页面重复出现，集中在此避免复制。
 *
 * 注意两件事：
 * 1. index.css 里 `.ui-button`、`.ui-text-input` 是**无层级**规则，优先级高于
 *    Tailwind 的 utilities 层，覆盖它们的 `gap` / `min-height` / `height` 时要加 `!`。
 * 2. 原 CSS 的 `@media (max-width: …)` 用 `max-[…]:` 前缀表达，语义保持一致。
 */

/** 小字标签：带一条短横线的前置装饰 */
export const CREATOR_EYEBROW =
  'flex items-center gap-2.5 font-serif text-[10px] tracking-[2.5px] text-[#d9b783] ' +
  '[&>span]:h-px [&>span]:w-6 [&>span]:bg-current'

/** 方形图标按钮 */
export const CREATOR_ICON_BUTTON =
  'inline-flex shrink-0 items-center justify-center rounded bg-transparent text-inherit ' +
  'min-w-9! min-h-9! p-1.5! ' +
  'hover:bg-[#dac09113] hover:text-[#f7dfb6]'

/** 描边按钮 */
export const CREATOR_OUTLINE_BUTTON =
  'inline-flex items-center justify-center gap-[9px]! min-h-10! rounded-[3px] ' +
  'border border-[#b2925e69] bg-[#c9a16e0a] px-[17px]! py-[9px]! text-xs text-[#dbc197] ' +
  'hover:border-[#c9a16e] hover:bg-[#c9a16e19]'

/** 暖金主按钮（不带外边距，由调用方按位置补） */
export const CREATOR_GOLD_BUTTON =
  'inline-flex items-center justify-center gap-4! min-h-11! rounded-[3px] ' +
  'border border-[#eccf9b] px-6! py-[11px]! text-[13px] tracking-[2px] text-[#332514] ' +
  'bg-[linear-gradient(110deg,#e9c898,#f1ddb8_50%,#d8af78)] shadow-[0_0_22px_#b7813e20] ' +
  'hover:brightness-[1.08]'

/** 居中的空态占位 */
export const CREATOR_EMPTY =
  'col-span-full flex min-h-60 flex-col items-center justify-center gap-5 p-8 text-center text-[#bcc2ba]'

/** 顶部错误条 */
export const CREATOR_ERROR =
  'mb-5 flex items-center justify-between gap-4 border border-[#aa6a575b] p-4 ' +
  'text-[13px] text-[#e2b8a4] [&_button]:underline'

/** 搜索框外壳（内含 unstyled TextInput） */
export const CREATOR_SEARCH =
  'flex w-[260px] items-center gap-2.5 rounded-[3px] border border-[#60727356] ' +
  'bg-[#ffffff04] px-[13px] py-2.5 text-[#9ba5a4]'

/** 搜索框里的输入框，需要抹掉控件自带样式 */
export const CREATOR_SEARCH_INPUT =
  'min-w-0 flex-1 border-0! bg-transparent! text-xs! text-[#e7dfcf]'

/** 无边框下拉（题材筛选等） */
export const CREATOR_SELECT =
  'flex items-center justify-between gap-6! min-h-10! border-0! bg-transparent! ' +
  'px-1! py-2! text-xs! text-[#c1bcaf]'

/** 面板底部的跳转链接 */
export const CREATOR_PANEL_LINK =
  'mt-5 flex items-center justify-between border-t border-[#b1946330] pt-3.5 ' +
  'text-[11px] text-[#d7bc90]'

/** 卡片里的行内删除按钮 */
export const CREATOR_DELETE_LINK =
  'min-h-8! p-1! text-[10px] text-[#a9b0aa] hover:text-[#e3a592]'

// ---------------- 外壳 ----------------

/**
 * 外壳根节点：底色与正文色。
 *
 * 只保留按钮与焦点环两条后代规则 —— 链接的 `color: inherit` 与
 * `text-decoration: inherit` 已由 Tailwind Preflight 在 base 层提供，
 * 这里再写一遍反而会盖掉各链接自己的颜色。
 */
export const CREATOR_SHELL =
  'min-h-screen bg-[#0c1418] text-[#e7dfcf] ' +
  '[&_button]:cursor-pointer [&_button:disabled]:cursor-not-allowed ' +
  '[&_:is(a,button,input):focus-visible]:outline-2 ' +
  '[&_:is(a,button,input):focus-visible]:outline-offset-4 ' +
  '[&_:is(a,button,input):focus-visible]:outline-[#d9b783]'

/** 跳到主要内容的无障碍链接：平时移出视口，聚焦时落下 */
export const CREATOR_SKIP =
  'fixed -top-[60px] left-5 z-100 bg-[#0c1418] px-[18px] py-2.5 focus:top-2.5'

export const CREATOR_HEADER =
  'flex h-[76px] items-center gap-16 border-b border-[#c9a66e38] bg-[#0c1418f5] px-[4%] ' +
  'max-[1100px]:gap-[30px] ' +
  'max-[760px]:h-16 max-[760px]:gap-3 max-[760px]:px-5'

/** 品牌标识：竖排印章 + 小号英文副标题 */
export const CREATOR_BRAND =
  'flex shrink-0 items-center gap-3 text-[#d9b783] ' +
  '[&>span]:text-[28px] [&>span]:leading-none [&>span]:font-semibold [&>span]:tracking-[5px] ' +
  '[&>span]:text-[#f0e6d3] ' +
  '[&>span>small]:mt-2 [&>span>small]:block [&>span>small]:text-[8px] [&>span>small]:font-normal ' +
  '[&>span>small]:tracking-[2.2px] [&>span>small]:text-[#a5977b] ' +
  '[&>i]:not-italic [&>i]:rounded-[2px] [&>i]:border [&>i]:border-[#9b4837] [&>i]:p-[3px] ' +
  '[&>i]:text-[9px] [&>i]:text-[#cf8a6f] [&>i]:[writing-mode:vertical-rl] ' +
  'max-[760px]:[&>span]:text-[25px] max-[760px]:[&>span>small]:text-[7px]'

/** 主导航：选中项下方一条金色渐变线；窄屏收起，改由抽屉承载 */
export const CREATOR_NAV_LIST =
  'flex self-stretch gap-9 max-[1100px]:gap-6 max-[760px]:hidden ' +
  '[&_a]:relative [&_a]:flex [&_a]:items-center [&_a]:text-sm [&_a]:tracking-[2px] ' +
  '[&_a]:text-[#b8b6ac] [&_a:hover]:text-[#f3dfba] [&_a[aria-current]]:text-[#f3dfba] ' +
  "[&_a[aria-current]::after]:absolute [&_a[aria-current]::after]:inset-x-0 " +
  "[&_a[aria-current]::after]:bottom-0 [&_a[aria-current]::after]:h-0.5 " +
  '[&_a[aria-current]::after]:bg-[linear-gradient(90deg,transparent,#ddbb84,transparent)]'

export const CREATOR_ACCOUNT =
  'ml-auto flex items-center gap-3.5 text-xs text-[#b5ac9d] ' +
  'max-[1100px]:[&>span:first-child]:hidden max-[760px]:hidden'

export const CREATOR_AVATAR =
  'grid size-[33px] place-items-center rounded-full border border-[#c3a16a80] ' +
  'bg-[#b4996512] text-[#d9b783]'

/** 窄屏菜单按钮：只在抽屉断点以下出现，对齐右侧 */
export const CREATOR_MENU_BUTTON =
  'ml-auto hidden size-10! shrink-0 items-center justify-center rounded border ' +
  'border-[#c9a66e4d] p-0! text-[#d9b783] transition hover:bg-[#dac09114] ' +
  'hover:text-[#f7dfb6] max-[760px]:inline-flex'

/** 抽屉内导航项：整行点击，高亮当前路由 */
export const CREATOR_DRAWER_NAV =
  'flex flex-col gap-1 ' +
  '[&_a]:flex [&_a]:items-center [&_a]:justify-between [&_a]:rounded-sm ' +
  '[&_a]:px-3 [&_a]:py-3 [&_a]:text-sm [&_a]:tracking-[2px] [&_a]:text-[#b8b6ac] ' +
  '[&_a:hover]:bg-[#dac0910f] [&_a:hover]:text-[#f3dfba] ' +
  '[&_a[aria-current]]:bg-[#dac09114] [&_a[aria-current]]:text-[#f3dfba] ' +
  '[&_a[aria-current]]:shadow-[inset_2px_0_0_#ddbb84]'

/** 抽屉底部：当前身份与退出 */
export const CREATOR_DRAWER_ACCOUNT =
  'mt-6 border-t border-[#c9a66e2e] pt-5 text-xs text-[#9a9385] ' +
  '[&_p:first-child]:mb-1 [&_p:first-child]:text-sm [&_p:first-child]:text-[#e7dfcf]'

/** 抽屉内的退出按钮：整行描边，长按不误触导航 */
export const CREATOR_DRAWER_LOGOUT =
  'mt-4 inline-flex w-full items-center justify-center gap-2! min-h-10! rounded ' +
  'border border-[#c9a66e3d] p-2! text-xs tracking-[2px] text-[#c8bfae] transition ' +
  'hover:border-[#9b4837] hover:text-[#e2a38c]'

// ---------------- 世界工作空间 ----------------

/**
 * 工作空间外壳：左侧导航导轨 + 右侧「世界身份栏 + 内容列」。
 *
 * 用 grid 区域描述三种元素的相对位置，而不依赖 DOM 顺序：
 * - 桌面：`nav` 贯通两行（header、main 在右列），导轨保持完整高度；
 * - 手机：改为 `header → nav → main`，世界身份先于任务导航出现。
 *
 * 最小高度按 `100dvh - 76px`（平台顶栏，手机 64px）计算，观天台画布再用
 * `calc(100dvh - 156px)` 扣掉身份栏的 80px，正好填满视口。
 */
export const WORKSPACE_SHELL =
  'grid min-h-[calc(100dvh-76px)] grid-cols-[182px_minmax(0,1fr)] grid-rows-[auto_1fr] ' +
  "[grid-template-areas:'nav_header'_'nav_main'] " +
  'max-[1100px]:grid-cols-[150px_minmax(0,1fr)] ' +
  'max-[760px]:min-h-[calc(100dvh-64px)] ' +
  "max-[760px]:grid-cols-1 max-[760px]:grid-rows-[auto_auto_1fr] max-[760px]:[grid-template-areas:'header'_'nav'_'main']"

/**
 * 世界身份栏：只负责底色、高度与分隔线，左右留白交给内部 PageContainer，
 * 这样返回箭头与正文共享同一条左对齐基线。
 *
 * 桌面固定 80px —— 观天台画布按 `100dvh - 76px(平台顶栏) - 80px` 计算高度，
 * 这里一旦被内容撑高，画布就会溢出视口。
 */
export const WORKSPACE_HEADER =
  'h-20 border-b border-[#c9a66e38] bg-[#101b20] [grid-area:header] max-[760px]:h-auto'

export const WORKSPACE_IDENTITY =
  '[&>span]:text-[9px] [&>span]:tracking-[3px] [&>span]:text-[#b4a382] ' +
  '[&_h1]:m-0 [&_h1]:mt-1 [&_h1]:text-2xl [&_h1]:font-normal [&_h1]:tracking-[3px] ' +
  'max-[760px]:[&>span]:text-[8px] max-[760px]:[&>span]:tracking-[1px] ' +
  'max-[760px]:[&_h1]:text-xl'

export const WORKSPACE_CLOCK =
  'ml-auto flex items-center gap-5 text-xs text-[#d8c6a6] ' +
  '[&>span]:rounded-[3px] [&>span]:border [&>span]:border-[#c9a66e38] [&>span]:px-2.5 ' +
  '[&>span]:py-[5px] [&>span]:text-[10px] [&>span]:text-[#b9c1ad] [&>p]:m-0 ' +
  'max-[760px]:flex-col max-[760px]:items-end max-[760px]:gap-1 max-[760px]:text-[10px] ' +
  'max-[760px]:[&>span]:px-1.5 max-[760px]:[&>span]:py-0.5 max-[760px]:[&>span]:text-[8px]'

/** 世界身份栏内的排布：与页面内容共用同一 PageContainer 留白 */
export const WORKSPACE_HEADER_ROW =
  'flex h-full items-center gap-5 ' +
  'max-[760px]:h-auto max-[760px]:min-h-[85px] max-[760px]:flex-wrap max-[760px]:gap-2 ' +
  'max-[760px]:py-3'

/**
 * 侧栏导航项。未开放项（span）与可用项（a）共用外观，
 * `[&>a.active]` 对应 NavLink 自动加的 active 类。
 *
 * 宽度固定为 182px（窄屏 150px），作为外壳的完整高度导轨与右侧列并列。
 */
export const WORKSPACE_SIDEBAR =
  'flex w-[182px] shrink-0 flex-col gap-1.5 [grid-area:nav] border-r border-[#c9a66e38] bg-[#101a1f] px-3 pt-[26px] pb-5 ' +
  '[&>p]:mx-2.5 [&>p]:mt-0 [&>p]:mb-4 [&>p]:text-[10px] [&>p]:tracking-[2px] [&>p]:text-[#8e9a95] ' +
  'max-[1100px]:w-[150px] max-[1100px]:px-[7px] ' +
  'max-[760px]:w-full max-[760px]:flex-row max-[760px]:gap-1 max-[760px]:overflow-x-auto ' +
  'max-[760px]:border-r-0 max-[760px]:border-b max-[760px]:border-[#c9a66e38] ' +
  'max-[760px]:px-2.5 max-[760px]:py-1.5 max-[760px]:[&>p]:hidden'

/** 侧栏里的链接项与待开放项 */
export const WORKSPACE_NAV_ITEM =
  'flex min-h-12 items-center gap-3 rounded-[3px] border border-transparent px-3 py-2.5 ' +
  'text-xs tracking-[1px] text-[#b3bcb4] ' +
  'hover:bg-[#b5945815] hover:text-[#ead2a5] ' +
  '[&.active]:border-[#b5945859] [&.active]:bg-[#b5945823] [&.active]:text-[#e4c697] ' +
  'max-[1100px]:gap-[9px] max-[1100px]:px-[9px] max-[1100px]:py-2.5 max-[1100px]:text-[11px] ' +
  'max-[760px]:min-h-16 max-[760px]:min-w-[68px] max-[760px]:flex-col ' +
  'max-[760px]:justify-center max-[760px]:gap-[5px] max-[760px]:whitespace-nowrap ' +
  'max-[760px]:px-2.5 max-[760px]:text-[10px]'

/** 待开放项：更淡的颜色与末尾小字 */
export const WORKSPACE_NAV_SOON =
  `${WORKSPACE_NAV_ITEM} cursor-default text-[#858f8b] ` +
  'max-[1100px]:flex-wrap ' +
  '[&>small]:ml-auto [&>small]:text-[8px] [&>small]:whitespace-nowrap [&>small]:tracking-normal ' +
  '[&>small]:text-[#89938a] ' +
  'max-[760px]:relative max-[760px]:[&>small]:m-0 max-[760px]:[&>small]:text-[7px]'

export const WORKSPACE_SIDEBAR_FOOTER =
  'mt-auto px-[15px] pt-[35px] text-[11px] leading-[2.2] tracking-[4px] text-[#a3916f] ' +
  'max-[760px]:hidden'

export const WORKSPACE_MAIN = 'min-w-0 bg-[#0c151a] [grid-area:main]'

// ---------------- 工作空间内的普通内容页（天机录等） ----------------

export const WORKSPACE_PAGE_HEADING =
  'mb-[26px] [&_h2]:my-2.5 [&_h2]:text-[30px] [&_h2]:font-normal [&_h2]:tracking-[5px] ' +
  '[&_h2]:text-[#eadbc2] [&>p:last-child]:text-xs [&>p:last-child]:leading-[1.9] ' +
  '[&>p:last-child]:text-[#a1aca6] max-[760px]:[&_h2]:text-[26px]'

export const WORKSPACE_SOURCE_NOTE =
  'rounded-[3px] border border-[#c4a16a35] bg-[#c4a16a09] px-4 py-[13px] ' +
  'text-[11px] leading-[1.9] text-[#baae96]'

export const WORKSPACE_EVENT_FILTERS =
  'my-6 flex items-center gap-[25px] ' +
  '[&>span]:ml-auto [&>span]:text-[11px] [&>span]:text-[#99a29c] ' +
  'max-[760px]:flex-wrap max-[760px]:gap-3 max-[760px]:[&_.creator-search]:w-full ' +
  'max-[760px]:[&>span]:text-[10px]'

export const WORKSPACE_EVENT_LIST =
  'm-0 list-none p-0 ' +
  '[&>li]:flex [&>li]:items-start [&>li]:gap-5 [&>li]:border-t [&>li]:border-[#c9a66e38] ' +
  '[&>li]:py-[26px] ' +
  '[&_li>div]:min-w-0 [&_li>div]:flex-1 ' +
  '[&_small]:text-[10px] [&_small]:text-[#a79d88] ' +
  '[&_h3]:my-2 [&_h3]:text-[17px] [&_h3]:font-normal [&_h3]:tracking-[2px] [&_h3]:text-[#e0cfb0] ' +
  '[&_p]:text-[13px] [&_p]:leading-[1.9] [&_p]:text-[#b2bcb5] [&_p]:wrap-anywhere ' +
  'max-[760px]:[&>li]:flex-wrap max-[760px]:[&>li]:gap-3 ' +
  'max-[760px]:[&_li>div]:flex-[0_0_calc(100%-58px)] ' +
  'max-[760px]:[&_.creator-outline-button]:mt-0 max-[760px]:[&_.creator-outline-button]:ml-[50px]'

export const WORKSPACE_EVENT_MARKER =
  'grid size-[38px] shrink-0 place-items-center rounded-full border border-[#c9a66e38] ' +
  'text-[#d0b17c]'

// ---------------- 造境表单 ----------------

export const EDITOR_HEADING =
  'mb-7 [&_h1]:my-3 [&_h1]:text-[34px] [&_h1]:font-medium [&_h1]:tracking-[6px] ' +
  '[&_h1]:text-[#f0e6d3] [&>p:last-child]:text-[13px] [&>p:last-child]:leading-[1.9] ' +
  '[&>p:last-child]:text-[#9ba5a4] [&>p:last-child]:wrap-anywhere ' +
  'max-[600px]:[&_h1]:text-[28px]'

export const EDITOR_BACK =
  'mb-7 inline-flex items-center gap-2 text-xs text-[#b8b6ac]'

export const EDITOR_FORM =
  'min-w-0 rounded-[5px] border border-[#c9a66e38] bg-[#111c21] p-[26px] max-[600px]:p-4 ' +
  '[&_fieldset]:m-0 [&_fieldset]:min-w-0 [&_fieldset]:border-0 [&_fieldset]:p-0 ' +
  // 表单控件换成墨色底；! 用于压过控件自身的 stone 配色工具类
  '[&_label]:text-[#c5bda9] ' +
  '[&_.ui-text-input]:border-[#9f8a6535]! [&_.ui-text-input]:bg-[#0c151a]! ' +
  '[&_.ui-text-input]:text-[#e7dfcf]! ' +
  '[&_.ui-text-area]:border-[#9f8a6535]! [&_.ui-text-area]:bg-[#0c151a]! ' +
  '[&_.ui-text-area]:text-[#e7dfcf]! ' +
  '[&_[role=combobox]]:border-[#9f8a6535]! [&_[role=combobox]]:bg-[#0c151a]! ' +
  '[&_[role=combobox]]:text-[#e7dfcf]! ' +
  '[&_.ui-text-input:focus-within]:border-[#d9b783]! ' +
  '[&_.ui-text-area:focus]:border-[#d9b783]!'

export const EDITOR_SECTION =
  '[&:not(:first-child)]:mt-7 [&:not(:first-child)]:border-t ' +
  '[&:not(:first-child)]:border-[#c9a66e28] [&:not(:first-child)]:pt-6 ' +
  '[&>h2]:m-0 [&>h2]:mb-5 [&>h2]:flex [&>h2]:items-center [&>h2]:gap-3 ' +
  '[&>h2]:text-base [&>h2]:font-normal [&>h2]:tracking-[3px] [&>h2]:text-[#e3c79b] ' +
  '[&>h2>span]:grid [&>h2>span]:size-[26px] [&>h2>span]:place-items-center ' +
  '[&>h2>span]:border [&>h2>span]:border-[#c9a66e60] [&>h2>span]:text-xs'

export const EDITOR_GRID =
  'mb-[18px] grid grid-cols-2 gap-[18px] max-[600px]:grid-cols-1'

/** 地理标签输入：外框与标签一起换成墨色 */
export const EDITOR_TAGS =
  'border-[#9f8a6535]! bg-[#0c151a]! ' +
  '[&_.inline-flex]:max-w-full [&_.inline-flex]:bg-[#253035]! ' +
  '[&_.inline-flex]:text-[#d9c7a7]! [&_.inline-flex]:wrap-anywhere'

export const EDITOR_FOOTER =
  'mt-7 flex items-center justify-between gap-5 border-t border-[#c9a66e38] pt-5 ' +
  'max-[600px]:flex-col max-[600px]:items-stretch max-[600px]:gap-2 ' +
  'max-[600px]:[&_.creator-gold-button]:w-full'




