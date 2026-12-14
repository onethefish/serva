# UI 样式参考（serva admin-ui）

SKILL.md「UI 样式设计」章节的详细参考。技术栈：React 19 + Ant Design 6 + Sass（CSS Modules）。

## 样式分层现状

| 层级 | 文件 | 现状要点 |
| --- | --- | --- |
| 主题 Token | `src/App.tsx` | ConfigProvider：`defaultAlgorithm`、`colorPrimary: '#1677ff'`、`borderRadius: 6` |
| 全局基础 | `src/styles/global.scss` | reset、系统中文字体栈、`#f5f5f5` 页面背景、滚动条美化 |
| 组件局部 | `**/*.module.scss` | BasicLayout 等使用 `var(--ant-*)` Token 变量；新增样式不得硬编码主色 |

## antd v6 主题配置速查

在 `src/App.tsx` 的 ConfigProvider `theme` 中配置：

```tsx
theme={{
  algorithm: theme.defaultAlgorithm, // 或 darkAlgorithm / compactAlgorithm，可数组组合
  token: {
    colorPrimary: '#1677ff', // Seed Token：主色
    borderRadius: 6, // Seed Token：基础圆角
    colorInfo: '#1677ff',
    // colorBgLayout / colorTextBase / fontSize ...
  },
  components: {
    Layout: { siderBg: '#fff' }, // 组件级 Token，仅当全局 Token 无法表达时使用
  },
}}
```

- Seed → Map → Alias 三级派生：优先改 Seed（colorPrimary、borderRadius、fontSize），Map/Alias 仅在确需微调时覆盖；
- `algorithm` 决定明暗与密度基调：亮色科技感用 `defaultAlgorithm` + 冷色主色；暗色用 `darkAlgorithm`；高密度用 `compactAlgorithm`（可数组组合）；
- 组件级 Token 放 `components`，不要为单组件发明全局色。

## 常用 Token 与 CSS 变量对照

antd v6 默认注入 `--ant-*` CSS 变量，CSS Modules 中直接取值：

| 语义 | Token | CSS 变量 |
| --- | --- | --- |
| 主色 | colorPrimary | `--ant-color-primary` |
| 主色悬停 | colorPrimaryHover | `--ant-color-primary-hover` |
| 信息色 | colorInfo | `--ant-color-info` |
| 成功 | colorSuccess | `--ant-color-success` |
| 警告 | colorWarning | `--ant-color-warning` |
| 错误 | colorError | `--ant-color-error` |
| 正文文字 | colorText | `--ant-color-text` |
| 次要文字 | colorTextSecondary | `--ant-color-text-secondary` |
| 边框 | colorBorder | `--ant-color-border` |
| 分割线 | colorSplit | `--ant-color-split` |
| 布局背景 | colorBgLayout | `--ant-color-bg-layout` |
| 容器背景 | colorBgContainer | `--ant-color-bg-container` |
| 次级填充（hover 底） | colorFillSecondary | `--ant-color-fill-secondary` |
| 基础圆角 | borderRadius | `--ant-border-radius` |

完整清单以浏览器 DevTools 中 `:root` 实际注入的 `--ant-*` 变量为准，不凭记忆猜变量名。

## 硬编码收敛规则

- 新样式：颜色、圆角、字号一律 `var(--ant-*)`；间距可使用数值；
- 旧代码：仅在改动波及该组件时顺带收敛同文件内的硬编码主色/语义色，不做全库一次性替换；
- 收敛后同一文件不得同时存在 Token 变量与等值硬编码色值。

## 状态语义约束

- 语义色唯一通道：成功/警告/错误/信息只使用对应语义 Token，不用主色或自定义色表达；
- 状态表达双通道：颜色 + 文字/图标，不让颜色成为唯一状态通道；
- 危险操作（删除、停用）统一 `danger`。

## 整体风格提案模板（受控探索用）

编码前向用户呈现，至多两个方案：

```markdown
### 现状评估
- 当前 Token 基线：主色 / 圆角 / 算法 / 页面背景；
- 硬编码色值分布：涉及文件与数量。

### 方案 A / B（Token 级）
| Token | 当前值 | 方案值 |
| --- | --- | --- |
| colorPrimary | #1677ff | … |
| borderRadius | 6 | … |
| algorithm | default | … |
| global.scss 页面背景 | #f5f5f5 | … |

- 风格描述（一句话）；
- 影响面：主题层文件、需收敛的硬编码文件清单；
- 回归清单：布局框架 + 代表性页面。
```

用户确认方案后：先改 App.tsx Token 与 global.scss，再收敛布局组件硬编码，最后逐页回归。

## 浏览器验证清单

1. `pnpm dev`（默认 `http://localhost:3100`，`/api` 代理到 `http://localhost:8080`）启动后验证：布局框架（侧边栏选中态、头部）、一个列表页、一个表单页；
2. 检查项：主色/圆角全局生效；hover、选中、禁用、加载态一致；语义色无漂移；无新旧色并存；
3. DevTools 抽查 `:root` 的 `--ant-*` 变量值为目标值；
4. 关键页面变更前后截图对照，随交付说明给出截图路径。
