#!/bin/sh
# serva 后端停止脚本（非 Docker 部署）。
# 用法：bin/shutdown.sh

set -u

APP_NAME="serva"
BASE_DIR=$(cd "$(dirname "$0")/.." && pwd)
JAR_FILE="${BASE_DIR}/target/${APP_NAME}.jar"
STOP_TIMEOUT=30

cd "${BASE_DIR}" || exit 1

# Git Bash/MSYS 下将 /c/... 转为 C:/...，与启动脚本及 Java 进程参数保持一致
if JAVA_BASE_DIR=$(pwd -W 2>/dev/null) && [ -n "${JAVA_BASE_DIR}" ]; then
    :
else
    JAVA_BASE_DIR="${BASE_DIR}"
fi

if [ -z "${SERVA_LOG_PATH:-}" ]; then
    SERVA_LOG_PATH="${JAVA_BASE_DIR}/logs"
fi
PID_FILE="${SERVA_LOG_PATH}/${APP_NAME}.pid"

PID=""
if [ -f "${PID_FILE}" ]; then
    PID=$(tr -cd '0-9' < "${PID_FILE}")
fi

# PID 文件缺失或进程不存在时，按 jar 绝对路径回退查找
if [ -z "${PID}" ] || ! kill -0 "${PID}" 2>/dev/null; then
    PID=$(ps -ef | grep -F "${JAR_FILE}" | grep "[j]ava" | awk '{print $2}' | head -n 1)
fi
if [ -z "${PID}" ]; then
    ALT_JAR="${JAVA_BASE_DIR}/target/${APP_NAME}.jar"
    if [ "${ALT_JAR}" != "${JAR_FILE}" ]; then
        PID=$(ps -ef | grep -F "${ALT_JAR}" | grep "[j]ava" | awk '{print $2}' | head -n 1)
    fi
fi

if [ -z "${PID}" ]; then
    echo "${APP_NAME} 未运行"
    rm -f "${PID_FILE}"
    exit 0
fi

echo "正在停止 ${APP_NAME} (PID: ${PID}) ..."
kill "${PID}" 2>/dev/null

COUNT=0
while kill -0 "${PID}" 2>/dev/null; do
    if [ "${COUNT}" -ge "${STOP_TIMEOUT}" ]; then
        echo "等待 ${STOP_TIMEOUT}s 未退出，强制结束 (PID: ${PID})"
        kill -9 "${PID}" 2>/dev/null
        break
    fi
    sleep 1
    COUNT=$((COUNT + 1))
done

rm -f "${PID_FILE}"
echo "${APP_NAME} 已停止"
