export function readStorageJson<T>(key: string): T | null {
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) {
      return null;
    }

    return JSON.parse(raw) as T;
  } catch {
    return null;
  }
}

export function writeStorageJson<T>(key: string, value: T) {
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // 浏览器隐私设置可能阻止写入，本地演示时保持页面不中断。
  }
}

export function removeStorageValue(key: string) {
  try {
    window.localStorage.removeItem(key);
  } catch {
    // 本地存储不可用时忽略。
  }
}
