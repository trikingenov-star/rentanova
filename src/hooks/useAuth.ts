import { useState } from "react";

interface AuthUser {
  email: string;
  name: string;
}

export const AUTH_KEY = "rentscz_auth";

export function getStoredUser(): AuthUser | null {
  try {
    const stored = localStorage.getItem(AUTH_KEY);
    return stored ? JSON.parse(stored) : null;
  } catch {
    return null;
  }
}

export function useAuth() {
  const [user, setUser] = useState<AuthUser | null>(() => getStoredUser());

  const login = (email: string, _password: string): boolean => {
    const mockUser: AuthUser = {
      email: email.trim().toLowerCase(),
      name: email.split("@")[0].replace(/\./g, " ").replace(/\b\w/g, c => c.toUpperCase()),
    };
    try { localStorage.setItem(AUTH_KEY, JSON.stringify(mockUser)); } catch { /* private mode */ }
    setUser(mockUser);
    return true;
  };

  const logout = () => {
    try { localStorage.removeItem(AUTH_KEY); } catch { /* ignore */ }
    setUser(null);
  };

  return { user, login, logout, isAuthenticated: !!user };
}
