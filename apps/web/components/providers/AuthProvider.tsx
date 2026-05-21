"use client";

import type { AuthResponse, LoginDto, RegisterDto, User } from "@task-manager/shared";
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";
import { apiFetch } from "@/lib/api";
import {
  clearStoredAuth,
  getStoredToken,
  getStoredUser,
  setStoredAuth,
} from "@/lib/auth-storage";

interface AuthContextValue {
  user: User | null;
  token: string | null;
  isReady: boolean;
  login: (input: LoginDto) => Promise<void>;
  register: (input: RegisterDto) => Promise<void>;
  logout: () => void;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [token, setToken] = useState<string | null>(null);
  const [isReady, setIsReady] = useState(false);

  useEffect(() => {
    setToken(getStoredToken());
    setUser(getStoredUser());
    setIsReady(true);
  }, []);

  const applyAuth = useCallback((response: AuthResponse) => {
    setStoredAuth(response.token, response.user);
    setToken(response.token);
    setUser(response.user);
  }, []);

  const login = useCallback(
    async (input: LoginDto) => {
      const response = await apiFetch<AuthResponse>("/auth/login", {
        method: "POST",
        body: JSON.stringify(input),
      });
      applyAuth(response);
    },
    [applyAuth],
  );

  const register = useCallback(
    async (input: RegisterDto) => {
      const response = await apiFetch<AuthResponse>("/auth/register", {
        method: "POST",
        body: JSON.stringify(input),
      });
      applyAuth(response);
    },
    [applyAuth],
  );

  const logout = useCallback(() => {
    clearStoredAuth();
    setToken(null);
    setUser(null);
  }, []);

  const value = useMemo(
    () => ({ user, token, isReady, login, register, logout }),
    [user, token, isReady, login, register, logout],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error("useAuth must be used within AuthProvider");
  }
  return ctx;
}
