/** Small typed wrapper around localStorage (fails silently, e.g. in private mode). */
export const localStore = {
  get<T>(key: string, fallback: T): T {
    try {
      const raw = localStorage.getItem(key);
      return raw === null ? fallback : (JSON.parse(raw) as T);
    } catch {
      return fallback;
    }
  },
  set(key: string, value: unknown): void {
    try {
      localStorage.setItem(key, JSON.stringify(value));
    } catch {
      /* storage unavailable */
    }
  },
  remove(key: string): void {
    try {
      localStorage.removeItem(key);
    } catch {
      /* storage unavailable */
    }
  },
};

export const STORAGE_KEYS = {
  token: 'alm:token',
  settings: 'alm:settings',
  dismissedAlerts: 'alm:dismissed-alerts',
} as const;
