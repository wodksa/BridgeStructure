#!/usr/bin/env bash
set -euo pipefail

ROOT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")/../.." && pwd)"
cd "$ROOT_DIR"

RUNTIME_DIR="$ROOT_DIR/.runtime"
PID_FILE="$RUNTIME_DIR/qiaogou-linux-service.pid"
LOG_FILE="$RUNTIME_DIR/qiaogou-linux-service.log"
ERROR_LOG_FILE="$RUNTIME_DIR/qiaogou-linux-service-error.log"
PORT="${PORT:-8787}"

mkdir -p "$RUNTIME_DIR"

if [[ -f "$PID_FILE" ]]; then
  OLD_PID="$(cat "$PID_FILE" || true)"
  if [[ -n "${OLD_PID:-}" ]] && kill -0 "$OLD_PID" 2>/dev/null; then
    echo "服务已在运行，PID：$OLD_PID，地址：http://127.0.0.1:$PORT"
    exit 0
  fi
  rm -f "$PID_FILE"
fi

if [[ ! -d "$ROOT_DIR/node_modules" ]]; then
  echo "未检测到 node_modules，正在安装依赖..."
  npm install
fi

if [[ "${SKIP_BUILD:-0}" != "1" ]]; then
  echo "正在构建前端..."
  npm run build
fi

echo "正在启动桥构智课服务，端口：$PORT"
nohup env PORT="$PORT" npm run server >>"$LOG_FILE" 2>>"$ERROR_LOG_FILE" &
SERVICE_PID="$!"
echo "$SERVICE_PID" > "$PID_FILE"

sleep 1
if kill -0 "$SERVICE_PID" 2>/dev/null; then
  echo "服务已启动，PID：$SERVICE_PID"
  echo "访问地址：http://127.0.0.1:$PORT"
  echo "日志文件：$LOG_FILE"
  echo "错误日志：$ERROR_LOG_FILE"
else
  rm -f "$PID_FILE"
  echo "服务启动失败，请查看：$ERROR_LOG_FILE" >&2
  exit 1
fi
