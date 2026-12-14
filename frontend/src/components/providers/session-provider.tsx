"use client";

import { usePathname, useRouter } from "next/navigation";
import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";

import { ApiError, api } from "@/lib/api";
import type { User } from "@/lib/types";

interface SessionContextValue {
  user: User | null;
  loading: boolean;
  error: string | null;
  setUser: (user: User) => void;
  refresh: () => Promise<void>;
  logout: () => Promise<void>;
}

const SessionContext = createContext<SessionContextValue | null>(null);

export function SessionProvider({
  children,
  userEndpoint,
  logoutEndpoint,
  loginPath,
}: {
  children: React.ReactNode;
  userEndpoint: string;
  logoutEndpoint: string;
  loginPath: string;
}) {
  const router = useRouter();
  const pathname = usePathname();
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const redirectToLogin = useCallback(() => {
    const next = pathname && pathname !== "/" ? `?next=${encodeURIComponent(pathname)}` : "";
    router.replace(`${loginPath}${next}`);
  }, [loginPath, pathname, router]);

  const refresh = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const response = await api.get<{ data: User }>(userEndpoint);
      setUser(response.data);
    } catch (requestError) {
      if (requestError instanceof ApiError && requestError.status === 401) {
        setUser(null);
        redirectToLogin();
        return;
      }
      setError(
        requestError instanceof Error
          ? requestError.message
          : "ارتباط با سرور برقرار نشد. دوباره تلاش کنید.",
      );
    } finally {
      setLoading(false);
    }
  }, [redirectToLogin, userEndpoint]);

  useEffect(() => {
    void refresh();
  }, [refresh]);

  const logout = useCallback(async () => {
    try {
      await api.post(logoutEndpoint);
    } catch {
      // ignore: we still leave the local session
    } finally {
      setUser(null);
      router.replace(loginPath);
    }
  }, [loginPath, logoutEndpoint, router]);

  const value = useMemo(
    () => ({ user, loading, error, setUser, refresh, logout }),
    [user, loading, error, refresh, logout],
  );

  return <SessionContext.Provider value={value}>{children}</SessionContext.Provider>;
}

export function useSession(): SessionContextValue {
  const context = useContext(SessionContext);
  if (!context) {
    throw new Error("useSession must be used inside a SessionProvider");
  }
  return context;
}
