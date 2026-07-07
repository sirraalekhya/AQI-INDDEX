import { createContext, useContext, useEffect, useState, type ReactNode } from "react";

export type User = { id: string; name: string; email: string; role: "citizen" | "municipal" | "admin"; points: number };

type AuthCtx = {
  user: User | null;
  isAuthenticated: boolean;
  login: (email: string, password: string) => Promise<User>;
  signup: (name: string, email: string, password: string) => Promise<User>;
  logout: () => void;
  requestReset: (email: string) => Promise<void>;
};

const Ctx = createContext<AuthCtx | null>(null);
const KEY = "airguard.user";

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);

  useEffect(() => {
    try {
      const raw = localStorage.getItem(KEY);
      if (raw) setUser(JSON.parse(raw));
    } catch {}
  }, []);

  const persist = (u: User | null) => {
    setUser(u);
    if (u) localStorage.setItem(KEY, JSON.stringify(u));
    else localStorage.removeItem(KEY);
  };

  const value: AuthCtx = {
    user,
    isAuthenticated: !!user,
    async login(email) {
      await new Promise((r) => setTimeout(r, 600));
      const u: User = { id: crypto.randomUUID(), name: email.split("@")[0], email, role: "citizen", points: 1240 };
      persist(u);
      return u;
    },
    async signup(name, email) {
      await new Promise((r) => setTimeout(r, 700));
      const u: User = { id: crypto.randomUUID(), name, email, role: "citizen", points: 0 };
      persist(u);
      return u;
    },
    logout() {
      persist(null);
    },
    async requestReset() {
      await new Promise((r) => setTimeout(r, 700));
    },
  };

  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function useAuth() {
  const ctx = useContext(Ctx);
  if (!ctx) throw new Error("useAuth must be used within AuthProvider");
  return ctx;
}