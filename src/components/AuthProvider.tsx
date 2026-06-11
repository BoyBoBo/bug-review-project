"use client";

// ============================================================
// Auth Context Provider
// Provides authentication state to the entire app.
// ============================================================

import { createContext, useContext, ReactNode } from "react";
import { useAuth } from "@/hooks/useAuth";

interface AuthContextType {
  user: { id: string; username: string; email: string; role: string } | null;
  token: string | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  error: string | null;
  login: (username: string, password: string) => Promise<boolean>;
  logout: () => void;
  getAuthHeaders: () => Record<string, string>;
}

const AuthContext = createContext<AuthContextType | null>(null);

// BUG: Provider wraps useAuth() but doesn't properly type the return
// Also doesn't expose the full AuthContextType
export function AuthProvider({ children }: { children: ReactNode }) {
  const auth = useAuth();

  // BUG: The value object is recreated on every render,
  // causing unnecessary re-renders in consumers
  // Should use useMemo
  return (
    <AuthContext.Provider
      value={{
        user: auth.user,
        token: auth.token,
        isAuthenticated: auth.isAuthenticated,
        isLoading: auth.isLoading,
        error: auth.error,
        login: auth.login,
        logout: auth.logout,
        getAuthHeaders: auth.getAuthHeaders,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

/**
 * BUG: Doesn't throw a helpful error when used outside AuthProvider.
 * Returns null silently, which can cause cryptic errors downstream.
 */
export function useAuthContext(): AuthContextType {
  const context = useContext(AuthContext);
  // BUG: Should throw if context is null: "useAuthContext must be used within AuthProvider"
  return context!; // Non-null assertion — dangerous if actually null
}
