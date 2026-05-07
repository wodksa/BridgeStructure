#!/usr/bin/env bash
set -euo pipefail

ROOT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")/../.." && pwd)"
PID_FILE="$ROOT_DIR/.runtime/qiaogou-linux-service.pid"

if [[ ! -f "$PID_FILE" ]]; then
  echo "未找到运行中的服务记录。"
  exit 0
fi

PID="$(cat "$PID_FILE" || true)"
if [[ -z "${PID:-}" ]] || ! kill -0 "$PID" 2>/dev/null; then
  rm -f "$PID_FILE"
  echo "服务记录已过期，已清理。"
  exit 0
fi

echo "正在停止服务，PID：$PID"
kill "$PID" 2>/dev/null || true

for _ in {1..20}; do
  if ! kill -0 "$PID" 2>/dev/null; then
    rm -f "$PID_FILE"
    echo "服务已停止。"
    exit 0
  fi
  sleep 0.5
done

echo "服务未正常退出，正在强制停止..."
kill -9 "$PID" 2>/dev/null || true
rm -f "$PID_FILE"
echo "服务已停止。"
