import { createContext, useContext, useState, useEffect } from "react";
import api from "../api/client";

const AuthContext = createContext(null);

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth must be used within AuthProvider");
  }
  return context;
};

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [account, setAccount] = useState(null);
  const [loading, setLoading] = useState(true);
  const [token, setToken] = useState(localStorage.getItem("token"));

  // Set auth token in API client
  useEffect(() => {
    if (token) {
      api.defaults.headers.common["Authorization"] = `Bearer ${token}`;
      localStorage.setItem("token", token);
      fetchCurrentUser();
    } else {
      delete api.defaults.headers.common["Authorization"];
      localStorage.removeItem("token");
      setUser(null);
      setAccount(null);
      setLoading(false);
    }
  }, [token]);

  const fetchCurrentUser = async () => {
    try {
      const response = await api.get("/auth/me");
      setUser(response.data.data.user);
      setAccount(response.data.data.account);
    } catch (error) {
      console.error("Failed to fetch user:", error);
      setToken(null);
    } finally {
      setLoading(false);
    }
  };

  const login = async (email, password) => {
    const response = await api.post("/auth/login", { email, password });
    const { user, account, token } = response.data.data;
    setUser(user);
    setAccount(account);
    setToken(token);
    return response.data;
  };

  const signup = async (userData) => {
    const response = await api.post("/auth/signup", userData);
    const { user, account, token } = response.data.data;
    setUser(user);
    setAccount(account);
    setToken(token);
    return response.data;
  };

  const logout = () => {
    setToken(null);
    setUser(null);
    setAccount(null);
  };

  const value = {
    user,
    account,
    loading,
    isAuthenticated: !!user,
    login,
    signup,
    logout,
    refreshUser: fetchCurrentUser
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};
