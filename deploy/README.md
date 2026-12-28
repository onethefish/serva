# 部署资产

本目录提供非 Docker 环境的后端发布包启停脚本、管理端 nginx 配置，以及本地开发用 PostgreSQL docker compose。本地开发、联调与验证命令见[项目运行规范](../docs/规范/项目运行规范.md)。

## 目录

```text
deploy/
├── bin/
│   ├── startup.sh        Linux/macOS 启动（后台）
│   ├── shutdown.sh       Linux/macOS 停止
│   ├── startup.bat       Windows 启动（前台）
│   └── shutdown.bat      Windows 停止
├── nginx/
│   └── admin-ui.conf     管理端非 Docker nginx 配置（SPA + /api 反代）
└── docker-compose.yml    本地 PostgreSQL 16
```

## 非 Docker 部署

### 1. 数据库（手动执行）

应用启动不自动执行数据库脚本，也不自动迁移；部署前自行准备 PostgreSQL 16，并手动执行结构脚本：

```bash
psql "postgresql://<user>:<password>@<host>:5432/serva" -f db/schema/pg/001_init.sql
```

- 首次建库与后续升级均由部署人员按序号手动执行 `db/schema/pg/` 下对应脚本；
- 发布包内 `db/schema/pg/` 携带同样脚本，可在数据库主机执行。

### 2. 打包后端

```bash
mvn -f backend/pom.xml clean package -DskipTests
```

- 产物：`backend/serva-boot/target/serva-1.0.0-bin.tar.gz`（同时保留 `serva.jar`）；
- 需要执行单测时去掉 `-DskipTests`。

发布包结构：

```text
serva/
├── bin/                 启停脚本（.sh 可执行，.bat CRLF）
├── conf/
│   ├── application.yml      外置配置（来自 serva-boot 默认配置，可修改）
│   └── logback-spring.xml   日志配置（与开发共用同一份）
├── db/                  PostgreSQL 结构脚本（手动执行）
├── nginx/               管理端 nginx 配置示例
└── target/serva.jar     Spring Boot 可执行 jar
```

### 3. 配置

- 启动脚本自动加载 `conf/application.yml`（覆盖 jar 内默认配置）与 `conf/logback-spring.xml`；
- 常用环境变量：

| 变量 | 默认值 | 说明 |
|---|---|---|
| `DB_HOST` / `DB_PORT` / `DB_NAME` / `DB_USER` / `DB_PASSWORD` | `127.0.0.1` / `5432` / `serva` / `serva` / `serva` | PostgreSQL 连接 |
| `SERVA_JWT_SECRET` | `serva-dev-only-change-me` | JWT 签名密钥；生产必须替换为随机长密钥 |
| `SERVA_FILE_PATH` | `<运行目录>/data/files` | 本地文件存储目录 |
| `SERVA_LOG_PATH` | `<运行目录>/logs` | 日志目录 |
| `JAVA_OPT` | 脚本内置的 JVM 参数 | 覆盖默认 JVM 内存等参数 |

### 4. 启动与停止（Linux/macOS）

```bash
tar -xzf serva-1.0.0-bin.tar.gz
cd serva
export SERVA_JWT_SECRET='请替换为随机长密钥'
bin/startup.sh
bin/shutdown.sh
```

- `startup.sh` 后台启动并写入 `logs/serva.pid`；追加启动参数：`bin/startup.sh --server.port=9090`；
- `shutdown.sh` 优先按 PID 文件停止，最多等待 30s 后强制结束；
- 日志统一写入运行目录下 `logs/serva.log`（同时输出控制台；按天/10MB 滚动，保留 7 天且总量不超过 100MB），与开发运行 `java -jar serva.jar` 的日志位置规则一致，可用 `SERVA_LOG_PATH` 覆盖；
- 健康检查：`curl http://127.0.0.1:8080/actuator/health`。

### 5. 启动与停止（Windows）

```bat
tar -xzf serva-1.0.0-bin.tar.gz
cd serva
set SERVA_JWT_SECRET=请替换为随机长密钥
bin\startup.bat
```

- `startup.bat` 前台运行（Ctrl+C 停止），需设置 `JAVA_HOME`（JDK 21+）；
- 在另一个命令行执行 `bin\shutdown.bat` 按 jar 绝对路径结束进程（依赖 `jps.exe`）；
- 日志同样写入 `logs\serva.log`。

### 6. 管理端（非 Docker）

```bash
cd admin-ui
pnpm install
pnpm build
```

将 `admin-ui/dist/` 内容复制到 nginx 配置的 `root` 目录，使用 `deploy/nginx/admin-ui.conf`（默认 `root /opt/serva/admin-ui`、`proxy_pass http://127.0.0.1:8080`，按实际环境修改）：

```bash
sudo cp deploy/nginx/admin-ui.conf /etc/nginx/conf.d/serva-admin-ui.conf
sudo nginx -t && sudo nginx -s reload
```

- 页面使用相对路径 `/api`，由 nginx 同源反代到后端；后端地址变化时修改 `proxy_pass`；
- 管理 API 无登录，仅部署在本机/内部网络，不对外暴露。

## 本地开发数据库（docker compose）

```bash
docker compose -f deploy/docker-compose.yml up -d
```

- 库 `serva`，账号 `serva/serva`，端口 `5432`；
- 首次启动自动执行 `db/schema/pg/*.sql`（仅本地开发 compose 初始化；非 Docker 部署由部署人员手动执行）；
- 数据卷 `serva-pg-data`；重置：`docker compose -f deploy/docker-compose.yml down -v`。
