---
name: test-admin
description: dev-admin-ui 子技能；serva 管理 API 调试：在本地 8080 直连 backend/serva-web-admin 的无登录管理端点，核对请求/响应与持久化；不涉及页面、路由、菜单与权限码。
---

# 管理 API 调试

## Overview

`backend/serva-web-admin` 是本地/内部使用的无页面管理 API：**无登录、无鉴权守卫、无路由菜单、无权限码**。本技能用于在本机调试这些管理端点，验证请求参数、响应结构、数据落库与异常返回。

## 固定约定

| 项 | 取值 | 说明 |
| --- | --- | --- |
| 服务地址 | `http://127.0.0.1:8080` | 仅本机使用；不对外暴露，不部署 |
| 路径前缀 | `/api/v1/admin/` | 以 `backend/serva-web-admin` 的 Controller `@RequestMapping` 为准 |
| 鉴权头 | 无 | 不发送 `Authorization`；无 Token 也应成功 |
| 用户数据 | `serva_user`（PostgreSQL `serva`） | 管理端跨用户读取业务数据 |
| 示例数据 | `serva_note` | 笔记查询、详情与逻辑删除 |
| 响应结构 | `{code,message,traceId,data,pageParam}` | 成功码字符串 `"200"`；Long 主键为字符串 |

不在本技能范围：管理端 HTML 页面、组件库、前端路由/菜单/权限码、JWT/RBAC 与浏览器前端联调。

## Workflow

1. **定位端点**：在 `backend/serva-web-admin/src/main/java` 中检索目标 Controller（`@RestController` + `@RequestMapping("/api/v1/admin/...")`），读取方法、参数、Request / Response；不凭文档或字段名猜接口。
2. **确认服务在跑**：按 `dev-backend` 与[项目运行规范](../../../../docs/规范/项目运行规范.md)启动 `serva-boot`，确认 `curl -s http://127.0.0.1:8080/actuator/health` 返回 `UP`。未启动时先启动，不把「未运行」描述为「已通过」。
3. **直调端点**：用 curl 发请求，覆盖查询、分页、写入与异常分支；无鉴权头。示例（路径以 Controller 为准）：
   ```bash
   # 健康检查
   curl -s http://127.0.0.1:8080/actuator/health

   # 管理 API：笔记分页检索
   curl -s "http://127.0.0.1:8080/api/v1/admin/notes?pageNum=1&pageSize=20"
   curl -s "http://127.0.0.1:8080/api/v1/admin/notes?userId=<用户ID>&keyword=<关键词>"

   # 笔记详情 / 删除
   curl -s "http://127.0.0.1:8080/api/v1/admin/notes/<笔记ID>"
   curl -s -X DELETE "http://127.0.0.1:8080/api/v1/admin/notes/<笔记ID>"
   ```
4. **核对响应**：确认 HTTP 状态、统一响应结构、`code`/`message`/`traceId` 与分页 `pageParam`；写入类端点核对 `serva_note` 落库结果（逻辑删除后 `deleted=1`，按[数据库规范](../../../../docs/规范/数据库规范.md)操作）。
5. **记录证据**：保留命令、原始响应与必要的库内查询结果；失败时定位到 Controller / Core Service / SQL，不绕过实现直接改数据。
6. **交付**：说明调用的端点、请求参数、响应结论、数据变化与未覆盖项。

## Completion Gate

- 目标管理端点的成功与异常分支均实际请求过，留有原始响应；
- 无 `Authorization` 头仍可访问（确认无登录）；
- 写入/删除类端点已核对数据库落库结果；
- 未引入页面/路由/菜单/权限码相关改动；
- 仅使用本机 `127.0.0.1:8080`，未对外暴露管理 API。

## Common Mistakes

| 错误 | 正确处理 |
| --- | --- |
| 给管理 API 补登录、鉴权头或 `@PreAuthorize` | 管理 API 固定无登录，保持无鉴权 |
| 按前端页面路径/路由/权限码调试 | 只调 `/api/v1/admin/` 下的 Controller 端点，不涉及页面 |
| 凭字段名猜请求/响应 | 读 Controller 与 Request / Response 后构造请求 |
| 把未启动的服务描述为已通过 | 先启动并确认 `/actuator/health` 为 `UP` |
| 用管理 API 绕过业务规则直接改库 | 走端点验证；失败定位到实现层 |
| 将管理 API 部署到对外地址 | 仅本机 8080，不对外 |
