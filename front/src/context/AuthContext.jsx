import { createContext, useContext, useMemo, useState, useCallback } from "react";

const AuthContext = createContext(null);

const TOKEN_KEY = "gt_token";
const USER_KEY = "gt_user";

export function AuthProvider({ children }) {
  const [token, setTokenState] = useState(() => localStorage.getItem(TOKEN_KEY));
  const [user, setUserState] = useState(() => {
    const raw = localStorage.getItem(USER_KEY);
    if (!raw) return null;
    try {
      return JSON.parse(raw);
    } catch {
      return null;
    }
  });

  const setSession = useCallback((nextToken, nextUser) => {
    setTokenState(nextToken);
    setUserState(nextUser);
    if (nextToken) localStorage.setItem(TOKEN_KEY, nextToken);
    else localStorage.removeItem(TOKEN_KEY);
    if (nextUser) localStorage.setItem(USER_KEY, JSON.stringify(nextUser));
    else localStorage.removeItem(USER_KEY);
  }, []);

  const logout = useCallback(() => {
    setSession(null, null);
  }, [setSession]);

  const value = useMemo(
    () => ({
      token,
      user,
      setSession,
      logout,
      isAdmin: user?.role === "ADMIN",
    }),
    [token, user, setSession, logout]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth dentro de AuthProvider");
  return ctx;
}
