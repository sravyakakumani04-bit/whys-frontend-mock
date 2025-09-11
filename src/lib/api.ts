

  // FILE: src/lib/api.ts
import { http } from './http';


export const api = {
signup: (body: { username: string; email: string; password: string }) =>
http.post<{ token: string; user: { id: string; username: string; email: string } }>(
'/auth/signup',
body
),
login: (body: { identifier: string; password: string }) =>
http.post<{ token: string; user: { id: string; username: string; email: string } }>(
'/auth/login',
body
),
getMe: (token: string) => http.get<{ user: { id: string; username: string; email: string } }>(
'/auth/me',
token
),
checkUsername: (u: string) => http.get<{ available: boolean }>(`/auth/check-username?u=${encodeURIComponent(u)}`),
};