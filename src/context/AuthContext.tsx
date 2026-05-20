import React, { createContext, useContext, useState, useEffect } from "react";
import { User, Role } from "../types";

interface AuthContextType {
  user: User | null;
  loading: boolean;
  login: (role: Role) => void;
  logout: () => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  // Simulated local persistence for mockup
  useEffect(() => {
    const storedUser = localStorage.getItem("smartedu_auth");
    if (storedUser) {
      setUser(JSON.parse(storedUser));
    }
    setLoading(false);
  }, []);

  const login = (role: Role) => {
    const newUser: User = {
      uid: Math.random().toString(36).substring(7),
      email: role === "admin" ? "admin@smartedu.com" : "student@example.com",
      role,
      isActivated: true, // Auto activate for demo purposes
      name: role === "admin" ? "Dr. Admin" : "Ahmed Student"
    };
    setUser(newUser);
    localStorage.setItem("smartedu_auth", JSON.stringify(newUser));
  };

  const logout = () => {
    setUser(null);
    localStorage.removeItem("smartedu_auth");
  };

  return (
    <AuthContext.Provider value={{ user, loading, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
}
