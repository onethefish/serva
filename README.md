# serva

serva 是一个可复制的「Spring Boot 后端 + 安卓 APP + 管理端」基础脚手架：后端提供分层模块、统一响应、JWT 鉴权、MyBatis-Plus 持久化与本地文件存储；APP 提供 Expo/React Native 工程、手机号登录、主题/基座组件与 API 客户端；管理端提供 Vite/React/Ant Design 工程、无登录管理 API、列表页共享组件与主题基座。

当前内置一个最小示例：手机号免密登录、用户资料、笔记 CRUD、文件上传下载、管理端笔记检索/详情/删除。复制项目后可直接删除示例、按规范添加业务功能。

## 技术栈

| 端 | 技术 |
|---|---|
| 后端 | Java 21 / Spring Boot 3.5.11 / MyBatis-Plus 3.5.16 / PostgreSQL 16 / Hutool / Fastjson2 / JWT / POI |
| APP | Expo SDK 58 / React Native 0.88 / TypeScript / Expo Router |
| 管理端 | Vite 6 / React 19 / Ant Design 6 / TypeScript / Sass |
| 文档/流程 | Markdown 规范 + `.agents/skills` 研发技能 |

## 目录

```text
backend/          后端 Maven 多模块工程（serva-web-app / serva-web-admin）
app/              安卓 APP 工程
admin-ui/         管理端前端工程
db/               PostgreSQL 结构脚本
deploy/          部署资产（docker-compose、非 Docker 打包运行脚本与 nginx 配置）
docs/             规范、需求、设计
.agents/skills/   研发技能（需求、开发、联调、文档）
```

## 快速开始

```bash
# 1. PostgreSQL 16（首次自动执行 db/schema/pg/001_init.sql）
docker compose -f deploy/docker-compose.yml up -d

# 2. 后端
mvn -f backend/pom.xml clean package -DskipTests
java -jar backend/serva-boot/target/serva.jar

# 3. APP
cd app
npm install
npm run typecheck && npm run lint && npm test

# 4. 管理端（http://localhost:3100，/api 代理到 8080）
cd ../admin-ui
pnpm install
pnpm dev
```

- 健康检查：`http://127.0.0.1:8080/actuator/health`
- APP 模拟器默认后端：`http://10.0.2.2:8080`
- 登录：任意合法手机号（如 `13800138000`）免密登录，首次自动注册
- 生产部署必须设置 `SERVA_JWT_SECRET`（JWT 签名密钥）；本地未设置时使用开发默认值

## 示例接口

| 方法 | 路径 | 说明 |
|---|---|---|
| POST | `/api/v1/auth/phone-login` | 手机号登录/注册 |
| GET | `/api/v1/users/me` | 当前用户资料 |
| GET | `/api/v1/notes` | 笔记分页 |
| POST | `/api/v1/notes` | 新增笔记 |
| GET/PUT/DELETE | `/api/v1/notes/{id}` | 笔记详情/更新/删除 |
| POST | `/api/v1/files` | 上传文件 |
| GET/DELETE | `/api/v1/files/{fileId}` | 下载/删除文件 |
| GET | `/api/v1/admin/notes` | 管理端跨用户笔记分页 |
| GET/DELETE | `/api/v1/admin/notes/{id}` | 管理端笔记详情/删除（无登录） |

统一响应：`{code, message, traceId, data, pageParam}`；成功 `code="200"`；Long 主键为字符串。管理 API 固定无登录，仅本机/内部使用。

## 研发流程

1. `prd-writing`：从想法生成 PRD 与 APP/管理端原型；
2. `flow` 子技能 `flow-task-assets`：生成目标设计与开发计划；
3. `flow` 子技能 `flow-delivery`：后端开发 → 前端开发 → 真实联调 → 文档收敛；
4. `flow` 子技能 `flow-docs-merge`：把临时设计收回合并到权威设计。

单点开发可直接使用 `dev-backend` / `dev-app` / `dev-admin-ui`；管理 API 调试用 `dev-admin-ui` 子技能 `test-admin`。详见[需求与交付流程](docs/规范/需求与交付流程.md)。

## 文档

- [文档总索引](docs/README.md)
- [规范索引](docs/规范/README.md)
- [后端模块架构规范](docs/规范/后端模块架构规范.md)
- [后端开发规范](docs/规范/后端开发规范.md)
- [APP 开发规范](docs/规范/APP开发规范.md)
- [中台前端开发规范](docs/规范/中台前端开发规范.md)
- [项目运行规范](docs/规范/项目运行规范.md)

## 复制后改造清单

1. 修改 `backend/serva-boot/src/main/resources/application.yml` 的应用名与数据源；
2. 修改 `app/app.json` 的应用名、包名、scheme 与图标（`app/scripts/generate-assets.ps1` 可生成占位图标）；
3. 修改 `admin-ui/index.html` 标题、`src/config/menu.ts` 菜单与 `src/api/` 接口；
4. 删除 `docs/设计/示例/` 与 `docs/需求/` 中的示例内容（如不需要）；
5. 按[后端模块架构规范](docs/规范/后端模块架构规范.md)新增业务模块；
6. 在 `docs/规范/错误码规范.md` 登记新的错误码段位。

## 提交推送

按[提交推送规范](docs/规范/提交推送规范.md)：一个任务一个提交，提交信息用中文「需求：…」「修复：…」，推送前先 `git fetch`。
