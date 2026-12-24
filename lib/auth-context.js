"use client";

// Login state for the site. Accounts live in the backend (PostgreSQL);
// the browser only keeps the login token.
import { createContext, useCallback, useContext, useEffect, useState } from "react";
import { api, getToken, setToken } from "./api";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [isLoaded, setIsLoaded] = useState(false);

  // Restore the session on page load.
  useEffect(() => {
    let cancelled = false;
    async function restore() {
      if (!getToken()) {
        setIsLoaded(true);
        return;
      }
      try {
        const { user } = await api("/auth/me");
        if (!cancelled) setUser(user);
      } catch (err) {
        if (err.status === 401) setToken(null); // expired / disabled
      } finally {
        if (!cancelled) setIsLoaded(true);
      }
    }
    restore();
    return () => {
      cancelled = true;
    };
  }, []);

  // Any API call that gets a 401 logs the user out.
  useEffect(() => {
    const onExpired = () => {
      setToken(null);
      setUser(null);
    };
    window.addEventListener("rpm:session-expired", onExpired);
    return () => window.removeEventListener("rpm:session-expired", onExpired);
  }, []);

  const startSession = useCallback(({ user, token }) => {
    setToken(token);
    setUser(user);
    return user;
  }, []);

  const value = {
    user,
    isLoaded,
    isLoggedIn: !!user,
    isAdmin: user?.role === "admin",
    // Sign up in two steps: this emails a 6-digit code; verifySignup creates the account.
    signup: (data) =>
      api("/auth/signup", {
        method: "POST",
        auth: false,
        body: { name: data.name.trim(), phone: data.phone, email: data.email.trim(), password: data.password },
      }),
    verifySignup: async ({ signupId, code }) =>
      startSession(await api("/auth/signup/verify", { method: "POST", auth: false, body: { signupId, code } })),
    resendSignupCode: (signupId) => api("/auth/signup/resend", { method: "POST", auth: false, body: { signupId } }),
    login: async ({ identifier, password }) =>
      startSession(await api("/auth/login", { method: "POST", auth: false, body: { identifier, password } })),
    logout: () => {
      setToken(null);
      setUser(null);
    },
    updateProfile: async (changes) => {
      const { user } = await api("/auth/me", { method: "PATCH", body: changes });
      setUser(user);
      return user;
    },
    // Forgot password: email a 6-digit code, then set a new password (logs in).
    requestPasswordReset: (identifier) =>
      api("/auth/forgot-password", { method: "POST", auth: false, body: { identifier } }),
    resetPassword: async ({ identifier, code, password }) =>
      startSession(await api("/auth/reset-password", { method: "POST", auth: false, body: { identifier, code, password } })),
    changePassword: (currentPassword, newPassword) =>
      api("/auth/change-password", { method: "POST", body: { currentPassword, newPassword } }),
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used within an AuthProvider");
  return ctx;
}
