# serva 文档索引

`serva` 是「后端 Spring Boot + 安卓 APP + 管理端」的基础脚手架，供复制后快速开始业务开发。本目录承载开发规范、需求资产与设计文档。

## 一、工程结构

```text
serva/
├── backend/                 后端 Maven 多模块工程（根 pom 统一管理依赖版本）
│   ├── serva-framework/     技术组件父工程
│   │   ├── serva-kit/       公共技术能力（JWT、加解密、trace、分页、异常）
│   │   ├── serva-starter-web/ Web 自动装配、统一响应/异常、鉴权、链路追踪
│   │   ├── serva-starter-mybatis/ MyBatis-Plus 分页与基础配置
│   │   └── serva-starter-file/ 本地文件存储
│   ├── serva-infrastructure/ 资源访问层（数据库等唯一出口）
│   ├── serva-core/          业务核心（跨端复用逻辑、错误码、DTO）
│   ├── serva-web-app/       APP 端 HTTP 入口（/api/v1/**）
│   ├── serva-web-admin/     管理端 HTTP 入口（/api/v1/admin/**，无登录）
│   └── serva-boot/          启动类、数据源与运行配置
├── app/                     安卓 APP（Expo SDK 58 / React Native 0.88 / TypeScript）
├── admin-ui/                管理端（Vite / React 19 / Ant Design 6 / TypeScript）
├── db/                      PostgreSQL 结构脚本
├── deploy/                  docker-compose 等本地运行资产
├── docs/                    规范、需求、设计
└── .agents/skills/          研发技能
```

## 二、快速开始

```bash
# 1. 启动 PostgreSQL 16（首次会执行 db/schema/pg/001_init.sql）
docker compose -f deploy/docker-compose.yml up -d

# 2. 启动后端
mvn -f backend/pom.xml clean package -DskipTests
java -jar backend/serva-boot/target/serva.jar

# 3. 启动 APP
cd app
npm install
npm run typecheck && npm run lint && npm test

# 4. 启动管理端
cd ../admin-ui
pnpm install
pnpm dev
```

- 后端健康检查：`http://127.0.0.1:8080/actuator/health`
- APP 模拟器默认后端：`http://10.0.2.2:8080`
- 管理端：`http://localhost:3100`，`/api` 代理到 8080
- 示例接口：`POST /api/v1/auth/phone-login`、`GET /api/v1/users/me`、`GET/POST/PUT/DELETE /api/v1/notes`、`POST/GET/DELETE /api/v1/files`、`GET/DELETE /api/v1/admin/notes`

## 三、规范索引

完整索引见[规范/README.md](规范/README.md)。

| 规范 | 内容 |
|---|---|
| [后端模块架构规范](规范/后端模块架构规范.md) | 模块职责、依赖矩阵、包结构、新增功能流程 |
| [后端开发规范](规范/后端开发规范.md) | 技术栈、Maven、配置、代码风格、异常、持久化、响应契约 |
| [后端单元测试规范](规范/后端单元测试规范.md) | 测试落位、Mock 边界、执行口径 |
| [错误码规范](规范/错误码规范.md) | 错误码分段、取号、状态码 |
| [数据库规范](规范/数据库规范.md) | PostgreSQL 16 表设计、主键、索引、结构变更 |
| [文件存储规范](规范/文件存储规范.md) | ServaFile 统一入口、fileId、上传下载、生命周期 |
| [APP 开发规范](规范/APP开发规范.md) | Expo/RN 工程结构、路由、API、主题、构建调试 |
| [中台前端开发规范](规范/中台前端开发规范.md) | admin-ui 工程结构、无登录菜单、列表页组件、API 契约、样式 |
| [项目运行规范](规范/项目运行规范.md) | 后端、APP、管理端、数据库的启动与验证命令 |
| [提交推送规范](规范/提交推送规范.md) | 提交粒度、提交信息、推送纪律 |
| [需求与交付流程](规范/需求与交付流程.md) | PRD → 设计/计划 → 交付 → 文档收敛 |

## 四、需求与设计

- [需求索引](需求/README.md)
- [设计索引](设计/README.md)

需求工作流由 `.agents/skills` 下的 `flow-*` 技能执行：`flow-prd` 产出 PRD 与原型，`flow-task-assets` 产出目标设计与开发计划，`flow-delivery` 编排开发/联调/收敛，`flow-docs-merge` 收回合并到权威设计。

## 五、研发技能

| 技能 | 用途 |
|---|---|
| `dev-backend` | 后端功能开发、模块分层、编译测试 |
| `dev-app` | APP 页面/组件/API/构建调试 |
| `dev-admin-ui` | 管理端页面/路由/菜单/表格/API/主题 |
| `test-app-fullstack` | 后端 + Android 模拟器/真机真实联调 |
| `test-admin` | 管理 API 本机调试与持久化核对 |
| `flow-prd` | 从想法生成可评审 PRD 与 APP/管理端原型 |
| `flow-task-assets` | 生成目标设计与开发计划 |
| `flow-delivery` | 按功能点执行后端、前端、联调、收敛 |
| `flow-docs-merge` | 增量设计收回合并到权威设计 |
| `doc-writing` | Markdown 文档编写与审查 |
| `doc-domain-modeling` | 领域术语表与 ADR |
| `dead-code` | Java 死代码检测与清理 |
