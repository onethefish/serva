# 响应式布局参考（serva admin-ui）

SKILL.md「响应式布局」章节的详细参考。技术栈：React 19 + Ant Design 6 + Sass（CSS Modules）。

## 断点体系

### antd 栅格断点（页面级）

| 断点 | 视口 | 说明 |
| --- | --- | --- |
| xs | < 576px | 手机 |
| sm | ≥ 576px | 手机横屏 |
| md | ≥ 768px | 平板 |
| lg | ≥ 992px | 笔记本 |
| xl | ≥ 1200px | 桌面 |
| xxl | ≥ 1600px | 大桌面 |

### CSS 媒体查询（自定义样式）

与 antd 断点值对齐，不另造断点：

```scss
/* 移动优先：先写基础（窄屏）样式，再逐级增强 */
@media (min-width: 768px) { /* md */ }
@media (min-width: 992px) { /* lg */ }
@media (min-width: 1200px) { /* xl */ }
```

## 查询表单栅格

列表页查询表单统一由 `@/components/common/ListQueryForm` 渲染（规范 §3.1），默认 3 列，收缩自动折行为 2 列或 1 列；页面只声明 `fields`，不手写栅格：

```tsx
<ListQueryForm form={form} fields={fields} onFinish={handleSearch} onReset={handleReset} />
```

组件内部的栅格等价于：

```tsx
<Row gutter={16}>
  <Col xs={24} lg={12} xl={8}>…</Col>
</Row>
```

## 响应式表格

窄屏优先横向滚动，不做移动端卡片重构：

```tsx
// antd Table：内容超出时横向滚动
<Table scroll={{ x: 'max-content' }} />

// 或自定义容器滚动
<div className="table-scroll">
  <table className="w-full min-w-[600px]">…</table>
</div>
```

```scss
.table-scroll {
  overflow-x: auto;
  /* 避免 flex/grid 容器内被压缩 */
  min-width: 0;
}
```

## 容器查询（组件级响应式）

组件独立于视口响应：随自身容器宽度变化重新布局，适合可复用组件：

```scss
.card-container {
  container-type: inline-size; /* 定义包含上下文 */
  container-name: card;
}

@container card (min-width: 400px) {
  .card {
    display: grid;
    grid-template-columns: 200px 1fr;
  }
}

/* 容器查询单位：5% 容器宽，clamp 在 1rem~2rem 之间 */
.card-title {
  font-size: clamp(1rem, 5cqi, 2rem);
}
```

注意：`container-type: inline-size` 会创建独立层叠上下文与尺寸包含，影响子元素百分比与 `position: fixed`，使用前确认无副作用。

## 流体尺寸（clamp）

仅用于个别弹性元素；间距/字号主体以主题 Token 为准，不引入全局流体排版：

```scss
/* min 首选值 max；首选值随视口宽度线性变化 */
.hero-title {
  font-size: clamp(2rem, 5vw, 4rem);
}
```

## 视口单位

| 单位 | 含义 | 用法 |
| --- | --- | --- |
| vh | 视口高度（含浏览器工具栏） | 桌面固定高度场景 |
| dvh | 动态视口高度 | 移动端推荐，跟随工具栏伸缩 |
| svh | 最小视口高度 | 防止内容被工具栏遮挡 |
| lvh | 最大视口高度 | 与 svh 配合做安全区 |

```scss
.full-height {
  height: 100dvh; /* 移动端优先 */
}
```

## 自适应网格（CSS Grid）

条目自动换行，容器不足时收窄而非溢出：

```scss
.grid-auto {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(min(300px, 100%), 1fr));
  gap: 1rem;
}
```

## 最佳实践

1. 移动优先：先写窄屏基础样式，再 `min-width` 媒体查询增强；
2. 断点基于内容换行点，而非设备型号；
3. 流体优于固定：宽高、字号优先相对单位（%、clamp、minmax），避免固定 px；
4. 组件级响应优先容器查询，页面级响应用媒体查询；
5. 触控目标：窄屏下按钮/链接最小 44×44px；
6. 图片：`object-fit: cover` + 自适应宽度，避免拉伸变形。

## 常见问题

- **横向溢出**：固定 px 宽度、超宽表格、长文本未断行（加 `word-break: break-word` 或 `min-width: 0`）；
- **固定宽度优先于流体**：容器内用 `minmax(min(100%, xpx), 1fr)` 或百分比；
- **100vh 问题**：移动端底部被工具栏遮挡，改用 `100dvh`；
- **flex/grid 子项被内容撑破**：给子项加 `min-width: 0`；
- **图片拉伸变形**：`object-fit: cover` + `aspect-ratio`。
