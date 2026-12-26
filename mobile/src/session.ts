import * as SecureStore from 'expo-secure-store';

/**
 * Session storage for the Expo app. The clinic server issues an encrypted
 * session cookie and an XSRF-TOKEN cookie. Both stay in the device SecureStore
 * (Keychain / Keystore), never in plain AsyncStorage.
 */
const COOKIE_KEY = 'dentalpro.session.cookies';
const BASE_KEY = 'dentalpro.session.baseUrl';

export async function loadCookieHeader(): Promise<string> {
  return (await SecureStore.getItemAsync(COOKIE_KEY)) ?? '';
}

export async function saveCookieHeader(header: string): Promise<void> {
  if (header) await SecureStore.setItemAsync(COOKIE_KEY, header);
  else await SecureStore.deleteItemAsync(COOKIE_KEY);
}

export async function loadBaseUrl(fallback: string): Promise<string> {
  return (await SecureStore.getItemAsync(BASE_KEY)) ?? fallback;
}

export async function saveBaseUrl(baseUrl: string): Promise<void> {
  await SecureStore.setItemAsync(BASE_KEY, baseUrl.replace(/\/$/, ''));
}

/** Merges one or more Set-Cookie response headers into a Cookie request header. */
export function mergeSetCookies(currentHeader: string, setCookies: string[]): string {
  const jar = new Map<string, string>();
  for (const part of currentHeader.split(';')) {
    const item = part.trim();
    const eq = item.indexOf('=');
    if (eq > 0) jar.set(item.slice(0, eq), item.slice(eq + 1));
  }
  for (const raw of setCookies) {
    const first = raw.split(';')[0].trim();
    const eq = first.indexOf('=');
    if (eq <= 0) continue;
    const name = first.slice(0, eq);
    const value = first.slice(eq + 1);
    const expired = /max-age=0/i.test(raw) || value === '' || value === 'deleted';
    if (expired) jar.delete(name);
    else jar.set(name, value);
  }
  return Array.from(jar.entries()).map(([name, value]) => `${name}=${value}`).join('; ');
}

export function readCookieValue(cookieHeader: string, name: string): string | null {
  for (const part of cookieHeader.split(';')) {
    const item = part.trim();
    if (item.startsWith(`${name}=`)) {
      try { return decodeURIComponent(item.slice(name.length + 1)); } catch { return item.slice(name.length + 1); }
    }
  }
  return null;
}
