import { createContext, useContext, useEffect, useMemo, useState } from "react";
import api from "../services/api";

const AuthContext = createContext(null);

function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(() => {
    if (typeof window === "undefined") return null;
    return localStorage.getItem("auth_token");
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let isActive = true;

    async function restoreSession() {
      if (!token) {
        setUser(null);
        setLoading(false);
        return;
      }

      try {
        const response = await api.get("/auth/me");
        if (isActive) {
          setUser(response.data?.user || null);
        }
      } catch {
        if (isActive) {
          setUser(null);
          localStorage.removeItem("auth_token");
          setToken(null);
        }
      } finally {
        if (isActive) {
          setLoading(false);
        }
      }
    }

    restoreSession();

    return () => {
      isActive = false;
    };
  }, [token]);

  async function login(credentials) {
    const response = await api.post("/auth/login", credentials);
    const authToken = response.data?.token;
    const authUser = response.data?.user || null;

    if (authToken) {
      localStorage.setItem("auth_token", authToken);
      setToken(authToken);
    }

    setUser(authUser);
    return response.data;
  }

  async function register(userData) {
    const response = await api.post("/auth/register", userData);
    const authToken = response.data?.token;
    const authUser = response.data?.user || null;

    if (authToken) {
      localStorage.setItem("auth_token", authToken);
      setToken(authToken);
    }

    setUser(authUser);
    return response.data;
  }

  function logout() {
    localStorage.removeItem("auth_token");
    setToken(null);
    setUser(null);
  }

  const value = useMemo(
    () => ({
      user,
      token,
      loading,
      login,
      register,
      logout,
      isAuthenticated: Boolean(user && token),
    }),
    [loading, token, user],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
}

export { AuthProvider, useAuth };
