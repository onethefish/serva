# 项目约定（serva）

serva 是「Spring Boot 后端 + 安卓 APP + 管理端」基础脚手架：后端 `backend/`（Spring Boot 3.5.11 / Java 21）+ 安卓 APP `app/`（Expo SDK 58 / RN 0.88）+ 管理端 `admin-ui/`（Vite / React 19 / Ant Design 6）。当前内置手机号登录 + 笔记 CRUD + 文件示例 + 无登录管理 API。

当前项目处于脚手架阶段：没有生产数据与历史包袱，可以删除示例、调整结构；结构变更先修订 `docs/规范/`。

交付流程不区分需求大小：一律按 `docs/规范/需求与交付流程.md` 与 `.agents/skills/` 下对应技能执行；`flow` 子技能 `flow-delivery` 中单点实现与门禁命令由主智能体拆单后派给子智能体执行，主智能体亲自读 diff 与原始输出裁决。

## 目录

- `backend/pom.xml`：根聚合与依赖版本管理（BOM 直接在此维护，无独立 dependencies 模块）。
- `backend/serva-framework`：技术组件父工程，聚合 `serva-kit` 与 `serva-starter-*`。
- `backend/serva-framework/serva-kit`：JWT、加解密、trace、`PageData`、`ErrorCode`/`BusinessException`。
- `backend/serva-framework/serva-starter-web`：统一响应/异常、trace、JWT 鉴权、BaseController、Long→String。
- `backend/serva-framework/serva-starter-mybatis`：MyBatis-Plus 分页配置。
- `backend/serva-framework/serva-starter-file`：本地文件存储 `ServaFile`。
- `backend/serva-infrastructure`：Entity/Mapper/Db，数据库唯一出口。
- `backend/serva-core`：core Service、DTO、Converter、错误码。
- `backend/serva-web-app`：APP 端 `/api/v1/**` Controller、Request/Response。
- `backend/serva-web-admin`：管理端 `/api/v1/admin/**` 无登录管理 API（无页面）。
- `backend/serva-boot`：启动类、`@MapperScan`、`application.yml`。
- `app/`：Expo Router APP；`android/`、`ios/` 为生成目录，不入库。
- `admin-ui/`：管理端前端（Vite + React 19 + Ant Design 6）；`dist/`、`node_modules/` 不入库。
- `docs/`：规范、需求、设计；索引见 `docs/README.md`。
- `.agents/skills/`：研发技能（`prd-writing` / `flow`（含 `flow-*` 子技能）/ `dev-*` / `doc-*`）。

## 约定

- 后端分层与依赖铁律见 `docs/规范/后端模块架构规范.md`；端模块不直连 Mapper/Db，core 不知道端。
- 配置前缀：`serva.file.*`、`serva.auth.*`、`serva.example.auth.*`；敏感值用环境变量。
- 数据库固定 PostgreSQL 16，库 `serva`，schema `public`，结构脚本 `db/schema/pg/`；启动不自动迁移。
- 接口统一 `/api/v1/**`（管理端 `/api/v1/admin/**`），响应 `{code,message,traceId,data,pageParam}`；成功码字符串 `"200"`；Long 主键字符串化。
- 管理 API 固定无登录、无鉴权、无权限码；`serva.auth.exclude-paths` 放行 `/api/v1/admin/**`。
- 管理端菜单/路由由 `admin-ui/src/config/menu.ts` 代码常量维护；列表页统一 `ListQueryForm` / `ListToolbar` / `DataTable`；API 统一走 `admin-ui/src/api/http.ts`。
- 错误码按 `docs/规范/错误码规范.md` 分段登记，抛 `XxxErrorCode.toException()`，Controller 不 try-catch。
- APP 只保留手机号免密登录；API 统一走 `app/src/api/client.ts`；颜色/间距用 `useTheme()` Token。
- 文档索引：`docs/README.md`；流程：`docs/规范/需求与交付流程.md`。
- 需求文档在 PRD 审批通过后定稿冻结，不回写；功能现状以 `docs/设计/` 功能级权威详细设计与源码为准。
- 不提交 `target/`、`node_modules/`、`dist/`、`data/files/`、本地配置、密钥、日志。

## 验证命令

```bash
mvn -f backend/pom.xml clean test
cd app && npm run typecheck && npm run lint && npm test
cd admin-ui && pnpm lint && pnpm build
```

## 提交推送

按 `docs/规范/提交推送规范.md`：一个任务一个提交，不擅自扩大范围；推送前先 `git fetch` 确认远端无推进。
