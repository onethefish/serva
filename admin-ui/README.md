# serva 管理端

Vite + React 19 + Ant Design 6 + TypeScript 的管理端基座。管理 API 固定无登录，菜单与路由由代码常量维护。

## 快速开始

```bash
pnpm install
pnpm dev        # http://localhost:3100，/api 代理到 http://localhost:8080
pnpm lint
pnpm build      # tsc -b && vite build，产物 dist/
```

后端需先启动（见根目录 [README](../README.md)），管理 API 前缀 `/api/v1/admin/`。

## 目录

```text
src/
├── api/                        http 客户端、类型与分模块接口
├── components/
│   ├── common/                 ListQueryForm / ListToolbar / DataTable / StateView / StatusTag
│   └── layout/BasicLayout/     侧栏、顶栏、内容区
├── config/menu.ts              菜单与面包屑（代码常量）
├── router/index.tsx            路由表（懒加载）
├── styles/global.scss          全局 reset、字体、底色
├── utils/                      格式化等纯函数
└── views/                      页面（home / note / error）
```

## 约定

- 不引入登录、权限码、数据库菜单；新增页面同时登记 `MENU_ITEMS` 与路由；
- 列表页查询表单/操作区/表格分别使用 `ListQueryForm` / `ListToolbar` / `DataTable`，页面不手写布局几何；
- 所有请求经 `src/api/http.ts`；成功码字符串 `"200"`，分页接口用 `http.getPage` 读取 `data` + `pageParam`；
- 颜色、圆角、语义色使用 `var(--ant-*)` Token；全局视觉变更只改 `App.tsx` 与 `global.scss`；
- 详细规范见 [中台前端开发规范](../docs/规范/中台前端开发规范.md)。
