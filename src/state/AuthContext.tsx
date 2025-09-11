// FILE: src/context/AuthContext.tsx
import React, { createContext, useContext, useEffect, useMemo, useState } from 'react';
import * as SecureStore from 'expo-secure-store';
import { api } from '../lib/api';


export type User = { id: string; username: string; email: string };


type AuthStatus = 'checking' | 'signedIn' | 'signedOut';


type AuthContextType = {
status: AuthStatus;
user: User | null;
signIn: (identifier: string, password: string) => Promise<void>;
signUp: (username: string, email: string, password: string) => Promise<void>;
signOut: () => Promise<void>;
checkUsername: (u: string) => Promise<{ available: boolean }>;
};


const AuthContext = createContext<AuthContextType | null>(null);


const TOKEN_KEY = 'whys_auth_token_v1';


export function AuthProvider({ children }: { children: React.ReactNode }) {
const [status, setStatus] = useState<AuthStatus>('checking');
const [user, setUser] = useState<User | null>(null);


useEffect(() => {
(async () => {
try {
const token = await SecureStore.getItemAsync(TOKEN_KEY);
if (!token) throw new Error('no token');
const me = await api.getMe(token);
setUser(me.user);
setStatus('signedIn');
} catch (e) {
setStatus('signedOut');
}
})();
}, []);


const value = useMemo<AuthContextType>(() => ({
status,
user,
signIn: async (identifier, password) => {
const res = await api.login({ identifier, password });
await SecureStore.setItemAsync(TOKEN_KEY, res.token);
setUser(res.user);
setStatus('signedIn');
},
signUp: async (username, email, password) => {
const res = await api.signup({ username, email, password });
await SecureStore.setItemAsync(TOKEN_KEY, res.token);
setUser(res.user);
setStatus('signedIn');
},
signOut: async () => {
await SecureStore.deleteItemAsync(TOKEN_KEY);
setUser(null);
setStatus('signedOut');
},
checkUsername: (u: string) => api.checkUsername(u),
}), [status, user]);


return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}


export function useAuth() {
const ctx = useContext(AuthContext);
if (!ctx) throw new Error('useAuth must be used inside AuthProvider');
return ctx;
}