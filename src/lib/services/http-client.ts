import axios, { AxiosError, AxiosInstance } from 'axios';

// --- Base URL (trim any trailing slash) ---
const RAW_BASE = process.env.NEXT_PUBLIC_API_BASE_URL ?? '';
export const API_BASE = RAW_BASE.replace(/\/+$/, '');

// In development, use the Next.js proxy (no base URL needed)
// In production, you'll need to set NEXT_PUBLIC_API_BASE_URL
const isDev = process.env.NODE_ENV === 'development';
const baseURL = isDev ? '' : API_BASE;

if (!isDev && !API_BASE) {
  throw new Error('NEXT_PUBLIC_API_BASE_URL is not set for production');
}

// --- Error normalization ---
function toMessage(err: unknown): string {
  const ax = err as AxiosError<any>;
  if (ax?.response) {
    const ct = ax.response.headers?.['content-type'] || '';
    const data = ax.response.data;
    const bodyMsg =
      (data &&
        (data.message ||
          data.detail ||
          (typeof data === 'string' ? data : JSON.stringify(data)))) ||
      '';
    return bodyMsg || `${ax.response.status} ${ax.response.statusText}`;
  }
  if (ax?.request) return 'Network error or no response from server.';
  return (ax as Error)?.message ?? 'Unknown error';
}

// --- Axios instance ---
const http: AxiosInstance = axios.create({
  baseURL: baseURL,
  withCredentials: false, // set to true after CORS is configured for cookies
  timeout: 20000,
  headers: { Accept: 'application/json' },
  validateStatus: (s) => s >= 200 && s < 300, // treat others as errors
});

// --- Lightweight JSON helpers ---
export async function getJson<T>(path: string, config?: object): Promise<T> {
  try {
    const res = await http.get<T>(path, { ...(config as any) });
    return res.data;
  } catch (e) {
    throw new Error(toMessage(e));
  }
}

export async function postJson<T>(path: string, body: unknown, config?: object): Promise<T> {
  try {
    const res = await http.post<T>(path, body, {
      headers: { 'Content-Type': 'application/json' },
      ...(config as any),
    });
    return res.data;
  } catch (e) {
    throw new Error(toMessage(e));
  }
}

export async function putJson<T>(path: string, body: unknown, config?: object): Promise<T> {
  try {
    const res = await http.put<T>(path, body, {
      headers: { 'Content-Type': 'application/json' },
      ...(config as any),
    });
    return res.data;
  } catch (e) {
    throw new Error(toMessage(e));
  }
}

export async function patchJson<T>(path: string, body: unknown, config?: object): Promise<T> {
  try {
    const res = await http.patch<T>(path, body, {
      headers: { 'Content-Type': 'application/json' },
      ...(config as any),
    });
    return res.data;
  } catch (e) {
    throw new Error(toMessage(e));
  }
}

export async function delJson<T>(path: string, config?: object): Promise<T> {
  try {
    const res = await http.delete<T>(path, { ...(config as any) });
    return res.data;
  } catch (e) {
    throw new Error(toMessage(e));
  }
}
