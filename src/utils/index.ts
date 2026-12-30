import { Platform } from 'react-native';

export const uid = () => Math.random().toString(36).slice(2, 9);

export function load<T>(key: string, fallback: T): T {
  try {
    if (Platform.OS === 'web' && typeof localStorage !== 'undefined') {
      const raw = localStorage.getItem(`mewhub-mail:${key}`);
      if (raw) return JSON.parse(raw) as T;
    }
  } catch { /* demo storage is best-effort */ }
  return fallback;
}

export function save(key: string, value: unknown) {
  try {
    if (Platform.OS === 'web' && typeof localStorage !== 'undefined') {
      localStorage.setItem(`mewhub-mail:${key}`, JSON.stringify(value));
    }
  } catch { /* ignore */ }
}

export const summarize = (body: string) =>
  body.split('\n').filter(Boolean).slice(0, 2).join(' ').slice(0, 180) + '…';

export async function copyText(text: string): Promise<boolean> {
  try {
    if (Platform.OS === 'web' && typeof navigator !== 'undefined' && navigator.clipboard) {
      await navigator.clipboard.writeText(text); return true;
    }
  } catch { /* clipboard unavailable */ }
  return false;
}

export function downloadText(filename: string, text: string) {
  try {
    if (Platform.OS === 'web' && typeof document !== 'undefined') {
      const url = URL.createObjectURL(new Blob([text], { type: 'text/plain' }));
      const a = document.createElement('a'); a.href = url; a.download = filename; a.click();
      setTimeout(() => URL.revokeObjectURL(url), 1000);
    }
  } catch { /* ignore */ }
}
