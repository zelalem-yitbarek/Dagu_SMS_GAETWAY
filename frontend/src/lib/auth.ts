import { isAxiosError } from "axios";
import toast from "react-hot-toast";
import { api, type ApiResponse } from "./api";

/** The user object the backend returns (the password is never included) */
export type AuthUser = {
  _id: string;
  firstName: string;
  lastName: string;
  userName: string;
  email: string;
  phoneNumber: string;
  role: "admin" | "user";
  status: "active" | "inactive" | "blocked";
  createdAt: string;
  updatedAt: string;
};

export type Session = { token: string; user: AuthUser };

export type RegisterInput = {
  firstName: string;
  lastName: string;
  userName: string;
  email: string;
  phoneNumber: string;
  password: string;
  confirmPassword: string;
};

export type LoginInput = { email: string; password: string };

// ---------------------------------------------------------------------------
// API calls
// ---------------------------------------------------------------------------

export async function registerRequest(input: RegisterInput) {
  const res = await api.post<ApiResponse<AuthUser>>("/auth/register", input);
  return res.data;
}

export async function loginRequest(input: LoginInput) {
  const res = await api.post<ApiResponse<Session>>("/auth/login", input);
  return res.data;
}

export async function meRequest() {
  const res = await api.get<ApiResponse<AuthUser>>("/auth/me");
  return res.data.data;
}

// ---------------------------------------------------------------------------
// Session store: kept in localStorage so a login survives reloads and new tabs.
// Components read it through useSyncExternalStore (see AuthProvider).
// ---------------------------------------------------------------------------

const STORAGE_KEY = "dagu.session";

/** Seconds since epoch at which the token expires, read from the JWT itself */
export function tokenExpiry(token: string): number | null {
  try {
    const payload = JSON.parse(atob(token.split(".")[1].replace(/-/g, "+").replace(/_/g, "/")));
    return typeof payload.exp === "number" ? payload.exp : null;
  } catch {
    return null;
  }
}

function isExpired(token: string) {
  const exp = tokenExpiry(token);
  return exp !== null && exp * 1000 <= Date.now();
}

function readStorage(): Session | null {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    const session = JSON.parse(raw) as Session;
    if (!session?.token || !session?.user || isExpired(session.token)) {
      localStorage.removeItem(STORAGE_KEY);
      return null;
    }
    return session;
  } catch {
    return null;
  }
}

/** undefined = not read yet (server render / before hydration) */
let cache: Session | null | undefined;
const listeners = new Set<() => void>();
const emit = () => listeners.forEach((listener) => listener());

export function getSession(): Session | null {
  if (cache === undefined) cache = readStorage();
  return cache;
}

/** On the server there is no localStorage: report "still loading" */
export const getServerSession = (): undefined => undefined;

export function setSession(session: Session | null) {
  cache = session;
  try {
    if (session) localStorage.setItem(STORAGE_KEY, JSON.stringify(session));
    else localStorage.removeItem(STORAGE_KEY);
  } catch {
    // Private mode / storage full: the session still works until the tab closes
  }
  emit();
}

/** Ends the session and tells the user why (expired token, blocked account, ...) */
export function expireSession(message = "Your session has expired, please log in again") {
  if (!getSession()) return;
  setSession(null);
  toast.error(message, { id: "session-expired" });
}

function onStorage(event: StorageEvent) {
  // Logging in or out in another tab updates this tab too
  if (event.key === STORAGE_KEY || event.key === null) {
    cache = readStorage();
    emit();
  }
}

export function subscribeSession(listener: () => void) {
  if (listeners.size === 0) window.addEventListener("storage", onStorage);
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
    if (listeners.size === 0) window.removeEventListener("storage", onStorage);
  };
}

// ---------------------------------------------------------------------------
// Send the token with every API request, and drop the session when the
// backend says it is no longer valid.
// ---------------------------------------------------------------------------

api.interceptors.request.use((config) => {
  const token = typeof window === "undefined" ? null : getSession()?.token;
  if (token && !config.headers.Authorization) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

api.interceptors.response.use(undefined, (error) => {
  if (isAxiosError(error) && error.config?.headers?.Authorization) {
    const status = error.response?.status;
    const message = (error.response?.data as { message?: string } | undefined)?.message;
    // 401 = token expired/invalid, 403 from /auth/me = account blocked or inactive
    if (status === 401 || (status === 403 && error.config.url === "/auth/me")) {
      expireSession(message);
    }
  }
  return Promise.reject(error);
});

/** Only follow ?next=/some/page links that stay on this site */
export function safeNextPath(next: string | null) {
  return next && next.startsWith("/") && !next.startsWith("//") ? next : null;
}
