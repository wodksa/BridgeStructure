const storagePrefix = "qiaogou_zhike_";

export function readLocalValue(key: string): string | null {
  try {
    return window.localStorage.getItem(`${storagePrefix}${key}`);
  } catch {
    return null;
  }
}

export function writeLocalValue(key: string, value: string) {
  try {
    window.localStorage.setItem(`${storagePrefix}${key}`, value);
  } catch {
    // 本地运行模式下忽略存储失败，避免浏览器隐私设置导致页面中断。
  }
}

export function readLocalJson<T>(key: string, fallback: T): T {
  const raw = readLocalValue(key);

  if (!raw) {
    return fallback;
  }

  try {
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

export function writeLocalJson<T>(key: string, value: T) {
  writeLocalValue(key, JSON.stringify(value));
}
