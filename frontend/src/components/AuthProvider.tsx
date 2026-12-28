"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useSyncExternalStore, type ReactNode } from "react";
import { isAxiosError } from "axios";
import toast from "react-hot-toast";
import {
  expireSession,
  getServerSession,
  getSession,
  loginRequest,
  meRequest,
  registerRequest,
  setSession,
  subscribeSession,
  tokenExpiry,
  type AuthUser,
  type LoginInput,
  type RegisterInput,
} from "@/lib/auth";

type AuthStatus = "loading" | "authenticated" | "guest";

type AuthContextValue = {
  status: AuthStatus;
  user: AuthUser | null;
  token: string | null;
  login: (input: LoginInput) => Promise<{ user: AuthUser; message: string }>;
  register: (input: RegisterInput) => Promise<{ user: AuthUser; message: string }>;
  logout: () => void;
};

const AuthContext = createContext<AuthContextValue | null>(null);

// setTimeout can't wait longer than ~24.8 days
const MAX_TIMEOUT = 2_147_483_647;

export function AuthProvider({ children }: { children: ReactNode }) {
  const session = useSyncExternalStore(subscribeSession, getSession, getServerSession);
  const token = session?.token ?? null;

  // When the page opens with a saved session, ask the backend if it is still good
  // (the user may have been blocked or deleted since). The interceptor in lib/auth
  // ends the session on 401/403; network errors keep it, so a sleeping server
  // doesn't log anyone out.
  useEffect(() => {
    if (!token) return;
    let cancelled = false;
    meRequest()
      .then((user) => {
        if (!cancelled && getSession()?.token === token) setSession({ token, user });
      })
      .catch((err) => {
        if (!isAxiosError(err)) console.error(err);
      });
    return () => {
      cancelled = true;
    };
    // Only re-check when the token changes, not when the stored user is refreshed
  }, [token]);

  // Log out automatically the moment the token expires
  useEffect(() => {
    if (!token) return;
    const exp = tokenExpiry(token);
    if (exp === null) return;
    const timer = setTimeout(() => expireSession(), Math.min(Math.max(exp * 1000 - Date.now(), 0), MAX_TIMEOUT));
    return () => clearTimeout(timer);
  }, [token]);

  const login = useCallback(async (input: LoginInput) => {
    const res = await loginRequest(input);
    setSession(res.data);
    return { user: res.data.user, message: res.message };
  }, []);

  // The backend's register doesn't return a token, so sign in right after
  const register = useCallback(async (input: RegisterInput) => {
    const created = await registerRequest(input);
    const res = await loginRequest({ email: input.email, password: input.password });
    setSession(res.data);
    return { user: res.data.user, message: created.message };
  }, []);

  const logout = useCallback(() => {
    setSession(null);
    toast.success("You have been logged out");
  }, []);

  const value = useMemo<AuthContextValue>(
    () => ({
      status: session === undefined ? "loading" : session ? "authenticated" : "guest",
      user: session?.user ?? null,
      token,
      login,
      register,
      logout,
    }),
    [session, token, login, register, logout],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) throw new Error("useAuth must be used inside <AuthProvider>");
  return context;
}
