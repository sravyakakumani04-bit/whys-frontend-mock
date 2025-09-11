export const API_BASE = process.env.EXPO_PUBLIC_API_URL || "192.168.186.141:5001";


type HttpOptions = { method?: 'GET'|'POST'; body?: any; token?: string };


async function request<T>(path: string, opts: HttpOptions = {}): Promise<T> {
const headers: Record<string, string> = { 'Content-Type': 'application/json' };
if (opts.token) headers['Authorization'] = `Bearer ${opts.token}`;


const res = await fetch(`${API_BASE}${path}`, {
method: opts.method || 'GET',
headers,
body: opts.body ? JSON.stringify(opts.body) : undefined,
});


const data = await res.json().catch(() => ({}));
if (!res.ok) {
const message = (data && data.error) || `HTTP ${res.status}`;
throw new Error(message);
}
return data as T;
}


export const http = {
get: <T>(path: string, token?: string) => request<T>(path, { method: 'GET', token }),
post: <T>(path: string, body?: any, token?: string) => request<T>(path, { method: 'POST', body, token }),
};