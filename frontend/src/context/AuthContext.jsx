import { createContext, useContext, useEffect, useMemo, useState } from "react";
import toast from "react-hot-toast";

import { authService } from "../services/appService";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(Boolean(localStorage.getItem("resumeAnalyzerToken")));

  useEffect(() => {
    const token = localStorage.getItem("resumeAnalyzerToken");
    if (!token) return;
    authService
      .profile()
      .then(({ data }) => setUser(data))
      .catch(() => localStorage.removeItem("resumeAnalyzerToken"))
      .finally(() => setLoading(false));
  }, []);

  const value = useMemo(
    () => ({
      user,
      loading,
      login: async (payload) => {
        const { data } = await authService.login(payload);
        localStorage.setItem("resumeAnalyzerToken", data.access_token);
        const profile = await authService.profile();
        setUser(profile.data);
        toast.success("Welcome back");
      },
      register: async (payload) => {
        await authService.register(payload);
        toast.success("Account created. Please log in.");
      },
      logout: () => {
        localStorage.removeItem("resumeAnalyzerToken");
        setUser(null);
      }
    }),
    [user, loading]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  return useContext(AuthContext);
}
