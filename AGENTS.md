# 项目约定（serva）

serva 是「Spring Boot 后端 + 安卓 APP」基础脚手架：后端 `backend/`（Spring Boot 3.5.7 / Java 17）+ 安卓 APP `app/`（Expo SDK 58 / RN 0.88）。当前内置手机号登录 + 笔记 CRUD + 文件示例。

当前项目处于脚手架阶段：没有生产数据与历史包袱，可以删除示例、调整结构；结构变更先修订 `docs/规范/`。

小任务（单接口、单页面、单字段调整等）不要使用子智能体，只做必要的编译/类型检查；详细验证（视觉、交互）交给用户自己操作。

## 目录

- `backend/serva-dependencies`：依赖版本 BOM。
- `backend/serva-common`：JWT、加解密、trace、`PageData`、`ErrorCode`/`BusinessException`。
- `backend/serva-starter-web`：统一响应/异常、trace、JWT 鉴权、BaseController、Long→String。
- `backend/serva-starter-mybatis`：MyBatis-Plus 分页配置。
- `backend/serva-starter-file`：本地文件存储 `ServaFile`。
- `backend/serva-infrastructure`：Entity/Mapper/Db，数据库唯一出口。
- `backend/serva-core`：core Service、DTO、Converter、错误码。
- `backend/serva-web-app`：`/api/v1/**` Controller、Request/Response。
- `backend/serva-boot`：启动类、`@MapperScan`、`application.yml`。
- `app/`：Expo Router APP；`android/`、`ios/` 为生成目录，不入库。
- `docs/`：规范、需求、设计；索引见 `docs/README.md`。
- `.agents/skills/`：研发技能（`flow-*` / `dev-*` / `doc-*` / `dead-code`）。

## 约定

- 后端分层与依赖铁律见 `docs/规范/后端模块架构规范.md`；端模块不直连 Mapper/Db，core 不知道端。
- 配置前缀：`serva.file.*`、`serva.auth.*`、`serva.example.auth.*`；敏感值用环境变量。
- 数据库固定 PostgreSQL 16，库 `serva`，schema `public`，结构脚本 `db/schema/pg/`；启动不自动迁移。
- 接口统一 `/api/v1/**`，响应 `{code,message,traceId,data,pageParam}`；成功码字符串 `"200"`；Long 主键字符串化。
- 错误码按 `docs/规范/错误码规范.md` 分段登记，抛 `XxxErrorCode.toException()`，Controller 不 try-catch。
- APP 只保留手机号免密登录；API 统一走 `app/src/api/client.ts`；颜色/间距用 `useTheme()` Token。
- 文档索引：`docs/README.md`；流程：`docs/规范/需求与交付流程.md`。
- 不提交 `target/`、`node_modules/`、`dist/`、`data/files/`、本地配置、密钥、日志。

## 验证命令

```bash
mvn -f backend/pom.xml clean test
cd app && npm run typecheck && npm run lint && npm test
```

## 提交推送

按 `docs/规范/提交推送规范.md`：一个任务一个提交，不擅自扩大范围；推送前先 `git fetch` 确认远端无推进。
