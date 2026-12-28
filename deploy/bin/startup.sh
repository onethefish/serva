#!/bin/sh
# serva 后端启动脚本（非 Docker 部署）。
# 用法：bin/startup.sh [Spring Boot 参数...]
# 常用环境变量：JAVA_HOME、JAVA_OPT、SERVA_JWT_SECRET、DB_*、SERVA_FILE_PATH、SERVA_LOG_PATH。

set -u

APP_NAME="serva"
BASE_DIR=$(cd "$(dirname "$0")/.." && pwd)
JAR_FILE="${BASE_DIR}/target/${APP_NAME}.jar"
CONF_DIR="${BASE_DIR}/conf"
LOGGING_CONFIG="${CONF_DIR}/logback-spring.xml"

error_exit() {
    echo "ERROR: $1" >&2
    exit 1
}

[ -f "${JAR_FILE}" ] || error_exit "未找到 ${JAR_FILE}，请先执行 mvn -f backend/pom.xml clean package -DskipTests。"

# 解析 Java：优先 JAVA_HOME，其次 PATH
if [ -n "${JAVA_HOME:-}" ] && [ -x "${JAVA_HOME}/bin/java" ]; then
    JAVA="${JAVA_HOME}/bin/java"
elif command -v java >/dev/null 2>&1; then
    JAVA=$(command -v java)
else
    error_exit "未找到 Java，请设置 JAVA_HOME 或安装 JDK 21 及以上版本。"
fi

# 校验 Java 主版本不低于 21
JAVA_VERSION_LINE=$("${JAVA}" -version 2>&1 | head -n 1)
JAVA_MAJOR=$(printf '%s' "${JAVA_VERSION_LINE}" | sed -n 's/.*version "\([0-9][0-9]*\).*/\1/p')
if [ "${JAVA_MAJOR:-}" = "1" ]; then
    JAVA_MAJOR=$(printf '%s' "${JAVA_VERSION_LINE}" | sed -n 's/.*version "1\.\([0-9][0-9]*\).*/\1/p')
fi
if [ -n "${JAVA_MAJOR:-}" ] && [ "${JAVA_MAJOR}" -lt 21 ]; then
    error_exit "需要 JDK 21 及以上版本，当前检测到：${JAVA_VERSION_LINE}"
fi

cd "${BASE_DIR}" || error_exit "无法进入 ${BASE_DIR}。"

# Git Bash/MSYS 下将 /c/... 转为 C:/...，确保 Java 识别绝对路径；Linux/macOS 保持原值
if JAVA_BASE_DIR=$(pwd -W 2>/dev/null) && [ -n "${JAVA_BASE_DIR}" ]; then
    :
else
    JAVA_BASE_DIR="${BASE_DIR}"
fi

# 运行目录与日志、文件目录；日志与开发运行统一落到 logs/serva.log
if [ -z "${SERVA_LOG_PATH:-}" ]; then
    SERVA_LOG_PATH="${JAVA_BASE_DIR}/logs"
fi
if [ -z "${SERVA_FILE_PATH:-}" ]; then
    SERVA_FILE_PATH="${JAVA_BASE_DIR}/data/files"
fi
export SERVA_LOG_PATH SERVA_FILE_PATH
LOG_FILE="${SERVA_LOG_PATH}/${APP_NAME}.log"
PID_FILE="${SERVA_LOG_PATH}/${APP_NAME}.pid"
HEAP_DUMP_FILE="${SERVA_LOG_PATH}/java_heapdump.hprof"

mkdir -p "${SERVA_LOG_PATH}" "${SERVA_FILE_PATH}" || error_exit "创建日志或文件目录失败。"

# 已在运行时不重复启动
if [ -f "${PID_FILE}" ]; then
    OLD_PID=$(tr -cd '0-9' < "${PID_FILE}")
    if [ -n "${OLD_PID}" ] && kill -0 "${OLD_PID}" 2>/dev/null; then
        error_exit "${APP_NAME} 已在运行 (PID: ${OLD_PID})，如需重启请先执行 bin/shutdown.sh。"
    fi
    rm -f "${PID_FILE}"
fi

DEFAULT_JAVA_OPT="-server -Xms512m -Xmx1024m -XX:MetaspaceSize=128m -XX:MaxMetaspaceSize=256m -Dfile.encoding=UTF-8 -Duser.timezone=Asia/Shanghai"
JAVA_OPT="${JAVA_OPT:-${DEFAULT_JAVA_OPT}}"

# 外置日志配置存在时优先加载（与 jar 内默认配置同源）
if [ -f "${LOGGING_CONFIG}" ]; then
    set -- "--logging.config=file:${JAVA_BASE_DIR}/conf/logback-spring.xml" "$@"
fi

# 后台启动：应用日志由 logback 统一写入 ${SERVA_LOG_PATH}/serva.log
# shellcheck disable=SC2086
nohup "${JAVA}" ${JAVA_OPT} \
    -XX:+HeapDumpOnOutOfMemoryError -XX:HeapDumpPath="${HEAP_DUMP_FILE}" \
    -jar "${JAR_FILE}" \
    "--spring.config.additional-location=optional:file:${JAVA_BASE_DIR}/conf/" \
    "$@" >> /dev/null 2>&1 &
PID=$!
echo "${PID}" > "${PID_FILE}"

sleep 1
if ! kill -0 "${PID}" 2>/dev/null; then
    rm -f "${PID_FILE}"
    echo "ERROR: ${APP_NAME} 启动失败，日志如下（完整日志见 ${LOG_FILE}）：" >&2
    if [ -f "${LOG_FILE}" ]; then
        tail -n 30 "${LOG_FILE}" >&2
    fi
    exit 1
fi

echo "${APP_NAME} 启动中 (PID: ${PID})"
echo "日志文件: ${LOG_FILE}"
echo "数据目录: ${SERVA_FILE_PATH}"
