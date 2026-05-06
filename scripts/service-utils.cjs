const fs = require("node:fs");
const path = require("node:path");
const { spawn } = require("node:child_process");

const rootDir = path.resolve(__dirname, "..");
const runtimeDir = path.join(rootDir, ".runtime");
const pidFile = path.join(runtimeDir, "qiaogou-service.json");
const logFile = path.join(runtimeDir, "qiaogou-service.log");
const errorLogFile = path.join(runtimeDir, "qiaogou-service-error.log");

function ensureRuntimeDir() {
  fs.mkdirSync(runtimeDir, { recursive: true });
}

function readServiceInfo() {
  if (!fs.existsSync(pidFile)) {
    return null;
  }

  try {
    return JSON.parse(fs.readFileSync(pidFile, "utf8"));
  } catch {
    return null;
  }
}

function writeServiceInfo(info) {
  ensureRuntimeDir();
  fs.writeFileSync(pidFile, JSON.stringify(info, null, 2));
}

function removeServiceInfo() {
  if (fs.existsSync(pidFile)) {
    try {
      fs.unlinkSync(pidFile);
    } catch (error) {
      if (error?.code !== "ENOENT") {
        throw error;
      }
    }
  }
}

function isProcessRunning(pid) {
  if (!Number.isInteger(pid) || pid <= 0) {
    return false;
  }

  try {
    process.kill(pid, 0);
    return true;
  } catch {
    return false;
  }
}

function getPort() {
  return Number(process.env.PORT || 8787);
}

function getServerCommand() {
  return {
    command: process.execPath,
    args: [path.join(rootDir, "node_modules", "tsx", "dist", "cli.mjs"), path.join(rootDir, "server", "index.ts")],
    label: "node node_modules/tsx/dist/cli.mjs server/index.ts",
  };
}

function ensureBuildOutput() {
  const indexFile = path.join(rootDir, "dist", "index.html");

  if (!fs.existsSync(indexFile)) {
    console.error("未检测到 dist/index.html。请先运行 npm run build，再启动服务。");
    process.exit(1);
  }
}

function startService() {
  ensureBuildOutput();
  ensureRuntimeDir();

  const current = readServiceInfo();
  if (current?.pid && isProcessRunning(current.pid)) {
    console.log(`服务已在运行，PID：${current.pid}，地址：http://localhost:${current.port || getPort()}`);
    return;
  }

  if (current) {
    removeServiceInfo();
  }

  const out = fs.openSync(logFile, "a");
  const err = fs.openSync(errorLogFile, "a");
  const serverCommand = getServerCommand();
  const child = spawn(serverCommand.command, serverCommand.args, {
    cwd: rootDir,
    detached: true,
    env: process.env,
    stdio: ["ignore", out, err],
    windowsHide: true,
  });

  child.unref();

  const port = getPort();
  writeServiceInfo({
    pid: child.pid,
    port,
    command: serverCommand.label,
    startedAt: new Date().toISOString(),
    platform: process.platform,
    logFile,
    errorLogFile,
  });

  console.log(`服务已启动，PID：${child.pid}，地址：http://localhost:${port}`);
  console.log(`日志文件：${logFile}`);
  console.log(`错误日志：${errorLogFile}`);
}

function stopService() {
  const current = readServiceInfo();

  if (!current?.pid) {
    console.log("未找到运行中的服务记录。");
    return;
  }

  if (!isProcessRunning(current.pid)) {
    removeServiceInfo();
    console.log("服务记录已过期，已清理。");
    return;
  }

  if (process.platform === "win32") {
    const result = spawn("taskkill", ["/PID", String(current.pid), "/T", "/F"], {
      stdio: "inherit",
      windowsHide: true,
    });

    result.on("exit", (code) => {
      if (code === 0) {
        removeServiceInfo();
        console.log("服务已停止。");
      } else {
        console.error(`停止服务失败，taskkill 退出码：${code}`);
        process.exitCode = code || 1;
      }
    });
    return;
  }

  try {
    process.kill(-current.pid, "SIGTERM");
  } catch {
    try {
      process.kill(current.pid, "SIGTERM");
    } catch {
      removeServiceInfo();
      console.log("服务进程已不存在，已清理记录。");
      return;
    }
  }

  setTimeout(() => {
    if (isProcessRunning(current.pid)) {
      try {
        process.kill(-current.pid, "SIGKILL");
      } catch {
        try {
          process.kill(current.pid, "SIGKILL");
        } catch {
          // 进程已经退出，无需处理。
        }
      }
    }

    removeServiceInfo();
    console.log("服务已停止。");
  }, 1200);
}

function restartService() {
  const current = readServiceInfo();

  if (!current?.pid || !isProcessRunning(current.pid)) {
    removeServiceInfo();
    startService();
    return;
  }

  if (process.platform === "win32") {
    const result = spawn("taskkill", ["/PID", String(current.pid), "/T", "/F"], {
      stdio: "inherit",
      windowsHide: true,
    });

    result.on("exit", (code) => {
      if (code !== 0) {
        console.error(`停止旧服务失败，taskkill 退出码：${code}`);
        process.exitCode = code || 1;
        return;
      }

      removeServiceInfo();
      startService();
    });
    return;
  }

  try {
    process.kill(-current.pid, "SIGTERM");
  } catch {
    try {
      process.kill(current.pid, "SIGTERM");
    } catch {
      // 进程已经退出，继续启动新服务。
    }
  }

  setTimeout(() => {
    if (isProcessRunning(current.pid)) {
      try {
        process.kill(-current.pid, "SIGKILL");
      } catch {
        try {
          process.kill(current.pid, "SIGKILL");
        } catch {
          // 进程已经退出，无需处理。
        }
      }
    }

    removeServiceInfo();
    startService();
  }, 1200);
}

module.exports = {
  restartService,
  startService,
  stopService,
};
