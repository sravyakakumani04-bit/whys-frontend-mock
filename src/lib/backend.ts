import { http } from './http';

export type User = { id: string; name: string; email: string|null; username: string };
export function lookupUserByEmail(email: string) {
  return http.post<{ user: User }>('/users/dev-login', { email });  // returns 404 if not found
}
export function lookupUserByUsername(username: string) {
  return http.post<{ user: User }>('/users/dev-login', { username });
}
export function initUpload(body: { userId: string; contentType: string; durationMs?: number }) {
  return http.post<{ uploadUrl: string; key: string }>('/uploads/init', body);
}
export function completeUpload(body: { key: string; size?: number }) {
  return http.post<{ ok: boolean }>('/uploads/complete', body);
}
