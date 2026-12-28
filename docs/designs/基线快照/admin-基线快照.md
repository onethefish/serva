# 管理端基线快照

> 生成日期：2026-12-14 ｜ 用途：`prd-writing` 生成管理端原型时复用稳定基线，避免每次全量读取源码。
> 锚点算法：`git hash-object <文件>`（含未提交变更）。锚点全部一致时直接采用本快照；失效只重读失效文件并更新本文件；目标页面骨架仍必须读取当次真实源码。
> 基线唯一权威 = `admin-ui/` 真实源码；本文件只是带失效锚点的源码提取物。

## 一、源码锚点

| 文件 | blob SHA | 提取内容 |
|---|---|---|
| `admin-ui/src/App.tsx` | `2ee774cc4c579eada5a03cddf2a0102250d54233` | 主题 Token |
| `admin-ui/src/styles/global.scss` | `1ea9510e0b0dfce1597b07fac95d22bcb39c7727` | 字体栈、页面底色、滚动条 |
| `admin-ui/src/components/layout/BasicLayout/index.module.scss` | `cb92e880f86ea760c75ec7c86d31dd4983e5463e` | 外壳尺寸与内容区样式 |
| `admin-ui/src/components/layout/BasicLayout/Sidebar.tsx` | `27311e4072eec221dca4bf528e63115e95149161` | 侧栏宽度、折叠宽度、菜单 |
| `admin-ui/src/components/layout/BasicLayout/HeaderToolbar.tsx` | `6b51756a7f79e99229a5abce443805ae9d630fb1` | 顶栏面包屑 |
| `admin-ui/src/components/common/ListQueryForm/index.tsx` | `0be6dd8a97e73e638e3a7f5b4f076b78562487f9` | 列表查询表单 |
| `admin-ui/src/components/common/ListToolbar/index.tsx` | `18005cbba01687cb6f4bc4690f4682a5c9ce518b` | 列表操作区 |
| `admin-ui/src/components/common/DataTable/index.tsx` | `026d2def95d67341a33f1ef8f866fe36b127130f` | 统一数据表格 |
| `admin-ui/src/api/http.ts` | `4bc12b3015dc064ba9d194997415fc3884203838` | HTTP 客户端与响应解包 |
| `admin-ui/src/router/index.tsx` | `b553f7b934d50f4655b2ca7f1b490d9805ca996c` | 路由表 |
| `admin-ui/src/config/menu.ts` | `d7ce07a656ab72dfd62439f61a962a5e3ba73581` | 代码常量菜单 |
| `admin-ui/package.json` | `3fd54bce26c85f3a551c8d4ac7af037ca9328648` | 技术栈与脚本 |

## 二、主题 Token（`admin-ui/src/App.tsx`）

| Token | 值 |
|---|---|
| algorithm | `theme.defaultAlgorithm` |
| colorPrimary | `#1677ff` |
| borderRadius | `6` |
| locale | `zh_CN` |

## 三、外壳尺寸（`BasicLayout`）

| 项 | 取值 |
|---|---|
| 侧栏宽度 | `220px` |
| 侧栏折叠宽度 | `60px` |
| 顶栏高度 | `56px` |
| 内容区外边距 | `16px` |
| 内容卡内边距 | `20px` |
| 内容卡圆角 | `8px` |
| 侧栏背景 | `var(--ant-color-bg-container)`，右侧 `1px` 分割线 |
| 品牌区 | 高 `56px`，主色文字，折叠时显示 `S` |
| 顶栏 | 面包屑，`padding 0 24px`，底部 `1px` 分割线 |

## 四、全局样式（`styles/global.scss`）

- 字体栈：`-apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, 'Helvetica Neue', Arial, 'PingFang SC', 'Hiragino Sans GB', 'Microsoft YaHei', sans-serif`；
- 正文 `14px`，颜色 `rgba(0, 0, 0, 0.88)`，页面底色 `#f5f5f5`；
- `html/body/#root` 高度 `100%`；滚动条 `6px`、圆角 `3px`。

## 五、共享组件基线

| 组件 | 关键行为 |
|---|---|
| `ListQueryForm` | 独立 `Card`；`Row gutter=16` + `Col xs=24 lg=12 xl=8`；label 宽默认 `84px`；右侧「查询 primary / 重置」；字段 >9 时展开/收起（只隐藏不卸载） |
| `ListToolbar` | 表格卡片内、表格上方；左对齐、`8px` 间距、`marginBottom: 16`；右侧 `extra` |
| `DataTable` | antd Table 薄封装；表头拖动列排序、右缘拖动列宽、双击单元格查看完整文本；固定列不参与拖动 |
| `StateView` | 加载 / 空 / 错误三态；错误态可重试 |
| `StatusTag` | antd `Tag` 统一状态样式 |

## 六、路由、菜单与接口约定

- 菜单与路由由 `src/config/menu.ts` 的 `MENU_ITEMS` 代码常量维护，不读数据库菜单；
- 当前菜单：`/home` 概览、`/notes` 笔记管理；根路径重定向 `/home`，未知路由 404；
- 管理 API 前缀 `/api/v1/admin/`，固定无登录、无权限码；
- 后端统一响应 `{code,message,traceId,data,pageParam}`，成功码字符串 `"200"`；`http.ts` 解包 `data`，分页请求用 `http.getPage` 读取 `data` + `pageParam`；
- 开发服务器：`pnpm dev`，端口 `3100`，`/api` 代理到 `http://localhost:8080`。

## 七、使用限制

- 目标页面骨架（列表、表单、详情）不缓存，必须读取当次源码 `admin-ui/src/views/**`；
- 本快照只用于 Token、共享组件、外壳与全局样式；
- 需求专属样式以 `pf{需求号}-` 前缀追加，不改基线类；
- 快照与源码冲突时以源码为准，并更新本文件与锚点。
