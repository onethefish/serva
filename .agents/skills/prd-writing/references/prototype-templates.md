# 两端原型模板与真实代码提取协议

prd-writing 步骤 4.2 两端原型（`app/` / `admin/`）的模板使用与基线提取协议。

## 总规则

1. **基线唯一来源 = 对应端真实源码**。稳定基线（主题 Token、组件类库、外壳骨架、全局字体底色）经**基线快照**缓存读取：APP 端 `docs/designs/基线快照/app-基线快照.md`，管理端 `docs/designs/基线快照/admin-基线快照.md`，按下方提取清单沉淀稳定基线值，并记录每个来源源码文件的锚点（`git hash-object` blob SHA，含未提交变更）；校验全部一致时直接采用快照、不重读源码，部分失效仅重读失效文件并更新快照值与锚点，快照缺失时全量提取后首次生成（随需求资产入库提交）。**目标页面骨架不经快照**，始终读取真实源码。快照是带失效锚点的源码提取物，不属于本条禁令范围。禁止从历史原型（`docs/需求/REQ-*/{admin,app}/`、`docs/designs/` 下除基线快照外的任何上一个需求的原型产物）复制 Token、组件类、页面结构或场景内容。
2. **模板只提供固定脚手架与提取槽**：`.agents/skills/prd-writing/assets/prototype-templates/{admin,app}-prototype.html`。模板不含基线值——未校准时以中性灰兜底呈现，即为"尚未读取真实源码"的可视信号；模板内注释里的变量名/类名清单只是提取导航，新增/删除一律以源码为准。
3. **使用步骤**（模板文件头同步内置）：
   ① 复制模板到所属需求/子需求目录的对应端目录并重命名（`admin/` 为 `prototype.html`，`app/` 为 `index.html`；拆分需求按子需求归属存放，不上提到需求集根级）；
   ② 取基线值——稳定基线经基线快照（总规则 1）：锚点全部一致直接采用，部分失效仅重读失效文件并更新快照，缺失时全量提取并首次生成快照；目标页面骨架始终读取真实源码；
   ③ 逐值填入【校准槽】、按场景需要提取组件类与页面骨架填入【提取槽】；
   ④ 用需求场景替换 DEMO 场景，删除模板说明注释与 DEMO；
   ⑤ 文件头改写为**本次基线来源清单**（基线快照路径与锚点校验结果、失效重读的文件、目标页面源码文件），供 PRD 审批人工评审追溯。
4. **换算口径**：APP（`app/`，RN 使用 dp）源码数值与 **390 × 844 原型机框一一对应，不 ÷2**；颜色与渐变原样照抄。管理端（`admin-ui/`）为 Web 端，数值原样使用、不换算。
5. **需求专属类前缀**：`pf{需求号}-`（如 `pf001-`；子需求可加字母，如 `pf001a-`），只追加、不重写从源码提取的基线类；app 落地时写入对应页面 `StyleSheet` 或 `src/ui` 的需求段；admin 落地时写入对应页面 `*.module.scss` 或需求专属样式段。
6. **单文件自包含**：两端原型均为单 HTML 文件（样式内联，无外部 CSS/JS 依赖）；APP 端无 JS，管理端允许最小场景切换 JS（菜单跳转/弹窗/toast/场景进度条）。
7. **生成前确认**：复制模板前必须先完成 SKILL.md 步骤 4.2 的功能点清单暂停确认，PM 确认通过后才动模板。
8. **界面文案大白话**：原型内全部用户可见文案（标题/按钮/提示/状态/标注/说明）用普通大众看得懂的日常用语，不出现技术术语；系统概念用日常用语转述（如「库存不足」而非「库存字段校验失败」）。

## app（serva HTML 设计稿）

模板：[assets/prototype-templates/app-prototype.html](../assets/prototype-templates/app-prototype.html)｜产出：所属需求/子需求目录的 `app/index.html`（拆分需求放对应子需求目录）

| 提取项 | 真实源码（唯一权威） | 填入 |
|---|---|---|
| Token（全量） | `app/src/ui/theme.ts`（colors / radius / spacing / fonts，明暗两套） | 校准槽 1 |
| 基座组件库 | `app/src/components/base/`（Page / NavBar / Card / SectionHeader / Segmented / Avatar / Buttons / Fields / Tags / States / KeyValueRow / BottomSheet / BottomTabBar / Icon / IconTile / SwipeActionRow） | 提取槽 2 |
| 反馈与弹层 | `app/src/ui/feedback.tsx`（Toast / Confirm）；`components/base/BottomSheet.tsx` | 提取槽 2 |
| 外壳骨架与全局 | `app/src/app/_layout.tsx`（Provider、Stack、headerShown false、底色 token、slide_from_right、StatusBar）、`app/src/app/(tabs)/_layout.tsx`（2 Tab：笔记 / 我的）、`app.json`（应用名 serva、竖屏、userInterfaceStyle automatic、启动底色 #F6F5F1） | 校准槽 2 |
| **目标页面范式** | 登录 `app/src/app/login.tsx`；列表 `app/src/app/(tabs)/index.tsx`；我的 `app/src/app/(tabs)/me.tsx`；表单 `app/src/app/notes/new.tsx`、`notes/[id].tsx`；表单组件 `app/src/components/NoteForm.tsx` | 提取槽 3 |

视觉要点（以源码为准）：

- 暖白页面底 `#F6F5F1`，卡片白底大圆角，柿子橙 `#C43E0A` 作为强调色；
- 正文 12~15，标题 17~30，字重 500~700；主按钮胶囊形；
- 卡片默认无阴影，用发丝线 `line` 分隔；空态/错误态使用圆环图标；
- 底栏两个 Tab（笔记 / 我的），图标用 `components/base/Icon` 的 `script` / `user`；
- 明暗两套 Token 都必须在原型中覆盖（至少展示浅色主场景，深色在页面说明中注记）。

## admin（管理端可点击线框）

模板：[assets/prototype-templates/admin-prototype.html](../assets/prototype-templates/admin-prototype.html)｜产出：所属需求/子需求目录的 `admin/prototype.html`（拆分需求放对应子需求目录）

真实源码位于本仓库 `admin-ui/`；`docs/designs/基线快照/admin-基线快照.md` 是其稳定基线的快照（锚点在同一仓库校验）。

| 提取项 | 真实源码（唯一权威） | 填入 |
|----|----|----|
| 主题 Token | `admin-ui/src/App.tsx`（ConfigProvider `theme.token`） | 校准槽 1 |
| 外壳骨架与尺寸 | `admin-ui/src/components/layout/BasicLayout/index.module.scss`、`Sidebar.tsx`、`HeaderToolbar.tsx`（侧栏宽/折叠宽/顶栏高/内容区间距与圆角） | 校准槽 2 |
| 全局字体与底色 | `admin-ui/src/styles/global.scss`（字体栈、14px、页面底色） | 外壳注释核对 |
| **目标页面骨架（必须逐项提取）** | `admin-ui/src/views/{目标页面}.tsx`：路由、筛选项、表格列、页签、信息分区、操作入口 | 以真实骨架替换 DEMO 场景 |
| 线框控件库 | 模板内置（Ant Design 风格通用近似：btn/ipt/sel/tbl/tag/pager/alert/card/modal/toast/tabs 等） | 直接使用，不逐值复刻 antd |

页面范式（与 `admin-ui` 基线快照一致，以源码为准）：

- **列表页**：查询卡（labelCol 84px + 三列栅格 + 右侧「查询 primary / 重置」）→ 表格卡（顶部操作区 + 文本列定宽 + 标签列 + 时间列 + 右侧固定操作列）。
- **表单页**：顶层页签 + 分区；分区头 = 标题 + 一句说明；复杂表单分区可用折叠面板。
- **详情页**：多卡并排或纵向排列，关键信息用键值表；敏感操作二次确认。
- **可点击交互**：单窗口外壳；侧栏菜单切换场景；页签切换内容；操作触发弹窗或 toast；底部场景进度条支持上一屏/下一屏。
- **无登录**：管理端不画登录页、用户菜单或权限入口。

改造规则：改造现有页面时继承原页面骨架（筛选、列、页签、分区原样保留），新功能以**追加列/分区/页签/菜单**方式嵌入，改造区显式加"改造"标注（模板内置 `.mod-flag`/`.mod-box`/`.badge-new`）；禁止脱离真实现状另画一套页面。

## 与真实代码的边界

- **PRD 阶段原型（本协议）**：评审介质，落在所属需求/子需求目录，使用本套模板 + 真实代码提取。
- **设计阶段视觉权威**：APP 端以 `app` 真实源码（`src/ui/theme.ts` + 基座组件 + 目标页面）为唯一视觉权威；管理端以 `admin-ui` 真实源码为唯一视觉权威。PRD 原型与其冲突时，以真实代码为准，并在原型说明注记偏离点。

## 生成要求（产出后不做自动检测）

以下为生成原型时须自行满足的要求。**原型产出后不再自动检测**（不检查布局、视觉、基线值、状态覆盖或原型间一致性），是否满足由产品经理在 PRD 审批人工评审时确认：

- 文件头附**基线来源清单**（基线快照路径与锚点校验结果、失效重读与目标页面的源码文件）；
- 校准槽无残留空位/注释占位，DEMO 场景与模板说明已删除；
- Token、组件类、页面骨架可溯源到清单中的源码文件；无从历史原型复制的痕迹；
- 两端原型各自场景覆盖空/错/加载态（要求同 SKILL.md 步骤 4.2）。
