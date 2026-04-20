import React, { createContext, useContext, useEffect, useState, useCallback } from "react";
import api from "../lib/api";

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [email, setEmail] = useState(null);
  const [loading, setLoading] = useState(true);

  const bootstrap = useCallback(async () => {
    const token = localStorage.getItem("skye_token");
    if (!token) {
      setLoading(false);
      return;
    }
    try {
      const { data } = await api.get("/admin/me");
      setEmail(data.email);
    } catch {
      localStorage.removeItem("skye_token");
      setEmail(null);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    bootstrap();
  }, [bootstrap]);

  const login = async (emailVal, password) => {
    const { data } = await api.post("/admin/login", { email: emailVal, password });
    localStorage.setItem("skye_token", data.token);
    setEmail(data.email);
    return data;
  };

  const logout = () => {
    localStorage.removeItem("skye_token");
    setEmail(null);
  };

  return (
    <AuthContext.Provider value={{ email, loading, login, logout, isAuthenticated: !!email }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used inside AuthProvider");
  return ctx;
};
