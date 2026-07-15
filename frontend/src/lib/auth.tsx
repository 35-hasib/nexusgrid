"use client";

import { createContext, useContext, useState, useEffect, useCallback, ReactNode } from "react";
import api from "./api";

interface User {
  id: string;
  email: string;
  name: string;
  avatar: string | null;
  bio: string | null;
  location: string | null;
  timeCredits: number;
  createdAt?: string;
}

interface AuthContextType {
  user: User | null;
  loading: boolean;
  login: (email: string, password: string) => Promise<void>;
  register: (email: string, name: string, password: string) => Promise<void>;
  logout: () => void;
  refresh: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  const fetchUser = useCallback(async () => {
    try {
      const data = await api.get("/auth/me");
      setUser(data);
    } catch {
      setUser(null);
      if (typeof window !== "undefined") localStorage.removeItem("nexusgrid_token");
    }
  }, []);

  useEffect(() => {
    const token = localStorage.getItem("nexusgrid_token");
    if (token) {
      fetchUser().finally(() => setLoading(false));
    } else {
      setLoading(false);
    }
  }, [fetchUser]);

  const login = async (email: string, password: string) => {
    const data = await api.post("/auth/login", { email, password });
    localStorage.setItem("nexusgrid_token", data.token);
    setUser(data.user);
  };

  const register = async (email: string, name: string, password: string) => {
    const data = await api.post("/auth/register", { email, name, password });
    localStorage.setItem("nexusgrid_token", data.token);
    setUser(data.user);
  };

  const logout = () => {
    localStorage.removeItem("nexusgrid_token");
    setUser(null);
  };

  const refresh = async () => {
    await fetchUser();
  };

  return (
    <AuthContext.Provider value={{ user, loading, login, register, logout, refresh }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used within AuthProvider");
  return ctx;
}
