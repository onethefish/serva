# serva 后端

Spring Boot 3.5.11 / Java 21 多模块后端。模块职责、依赖矩阵与新增功能流程见 [`docs/规范/后端模块架构规范.md`](../docs/规范/后端模块架构规范.md)。

## 模块

| 模块 | 职责 |
|---|---|
| `backend/pom.xml` | 根聚合与依赖版本管理 |
| `serva-framework` | 技术组件父工程（`serva-framework/`） |
| `serva-kit` | JWT、加解密、trace、PageData、ErrorCode/BusinessException |
| `serva-starter-web` | 统一响应/异常、trace、JWT 鉴权、BaseController、Long→String |
| `serva-starter-mybatis` | MyBatis-Plus 分页与配置 |
| `serva-starter-file` | 本地文件存储 |
| `serva-infrastructure` | Entity/Mapper/Db，数据库唯一出口 |
| `serva-core` | core Service、DTO、Converter、错误码 |
| `serva-web-app` | APP 端 `/api/v1/**` Controller、Request/Response |
| `serva-web-admin` | 管理端 `/api/v1/admin/**` 无登录管理 API（无页面） |
| `serva-boot` | 启动类、@MapperScan、application.yml |

## 运行

```bash
# 数据库（仓库根目录执行）
docker compose -f deploy/docker-compose.yml up -d

# 编译 + 单测
cd backend
mvn clean test

# 打包 + 启动
mvn clean package -DskipTests
java -jar serva-boot/target/serva.jar
```

环境变量：`DB_HOST`、`DB_PORT`、`DB_NAME`、`DB_USER`、`DB_PASSWORD`、`SERVA_FILE_PATH`。

## 示例接口

见根目录 [README](../README.md#示例接口)。管理端 `/api/v1/admin/**` 固定无登录，仅本机/内部使用；鉴权放行见 `application.yml` 的 `serva.auth.exclude-paths`。

## 测试

```bash
mvn -pl serva-core -am test
mvn -pl serva-core -am test -Dtest=AuthCoreServiceImplTest
```

测试规范见 [`docs/规范/后端单元测试规范.md`](../docs/规范/后端单元测试规范.md)。
