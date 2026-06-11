"use client";

// ============================================================
// Auth Hook - Client-side authentication state management
// ============================================================

import { useState, useEffect, useCallback } from "react";
import { User, AuthToken } from "@/types";

// BUG: Auth token stored in localStorage — vulnerable to XSS
// Should use httpOnly cookies or secure storage
const TOKEN_KEY = "tmpro_auth_token";
const USER_KEY = "tmpro_auth_user";

interface AuthState {
  user: User | null;
  token: string | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  error: string | null;
}

/**
 * BUG: Stores sensitive auth data in localStorage (XSS vulnerability).
 * Any script on the page can read the token.
 */
function getStoredToken(): string | null {
  if (typeof window === "undefined") return null;
  return localStorage.getItem(TOKEN_KEY);
}

function getStoredUser(): User | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = localStorage.getItem(USER_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

function storeAuth(token: string, user: User): void {
  if (typeof window === "undefined") return;
  // BUG: Stores token and user data unencrypted in localStorage
  localStorage.setItem(TOKEN_KEY, token);
  localStorage.setItem(USER_KEY, JSON.stringify(user));
}

function clearAuth(): void {
  if (typeof window === "undefined") return;
  localStorage.removeItem(TOKEN_KEY);
  localStorage.removeItem(USER_KEY);
}

/**
 * Hook for managing client-side authentication.
 * BUG: No token expiration check — once stored, user stays logged in.
 * BUG: State can get out of sync with localStorage when multiple tabs are open.
 */
export function useAuth() {
  const [state, setState] = useState<AuthState>({
    user: null,
    token: null,
    isAuthenticated: false,
    isLoading: true,
    error: null,
  });

  // Load stored auth on mount
  useEffect(() => {
    const token = getStoredToken();
    const user = getStoredUser();

    // BUG: No token expiration validation — accepts any stored token
    // Should verify token is still valid (not expired)
    if (token && user) {
      setState({
        user,
        token,
        isAuthenticated: true,
        isLoading: false,
        error: null,
      });
    } else {
      setState((prev) => ({ ...prev, isLoading: false }));
    }
  }, []);

  /**
   * Login with username and password.
   * BUG: No error handling for network failures
   * BUG: Credentials sent as plaintext in request body
   */
  const login = useCallback(async (username: string, password: string) => {
    setState((prev) => ({ ...prev, isLoading: true, error: null }));

    try {
      const response = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        // BUG: Credentials transmitted in plaintext (should use HTTPS + proper encoding)
        body: JSON.stringify({ username, password }),
      });

      const result = await response.json();

      // BUG: Checking result.success instead of response.ok
      if (result.success) {
        const { token, user } = result.data;
        storeAuth(token, user);
        setState({
          user,
          token,
          isAuthenticated: true,
          isLoading: false,
          error: null,
        });
        return true;
      } else {
        setState((prev) => ({
          ...prev,
          isLoading: false,
          error: result.error || "Login failed",
        }));
        return false;
      }
    } catch (err) {
      // BUG: Catches all errors but doesn't distinguish network vs server errors
      setState((prev) => ({
        ...prev,
        isLoading: false,
        error: "Network error — please try again",
      }));
      return false;
    }
  }, []);

  /**
   * Logout the current user.
   * BUG: Only clears local state, doesn't invalidate the token server-side
   */
  const logout = useCallback(() => {
    clearAuth();
    setState({
      user: null,
      token: null,
      isAuthenticated: false,
      isLoading: false,
      error: null,
    });
    // BUG: No server-side logout — token remains valid until it expires
  }, []);

  /**
   * Get the auth header for API requests.
   */
  const getAuthHeaders = useCallback((): Record<string, string> => {
    if (!state.token) return {};
    // BUG: Sends token on every request even to non-API endpoints
    return { Authorization: `Bearer ${state.token}` };
  }, [state.token]);

  return {
    ...state,
    login,
    logout,
    getAuthHeaders,
  };
}
