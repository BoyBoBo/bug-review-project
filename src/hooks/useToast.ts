"use client";

// ============================================================
// Toast Hook - Lightweight notification state management
// ============================================================

import { useState, useCallback } from "react";

export interface Toast {
  id: string;
  message: string;
  type: "success" | "error" | "info";
  duration?: number;
}

/**
 * BUG: setTimeout is never cleaned up — if the component unmounts
 * before the toast auto-dismisses, setToasts will fire on an
 * unmounted component, causing a React memory leak warning.
 */
export function useToast() {
  const [toasts, setToasts] = useState<Toast[]>([]);

  const addToast = useCallback(
    (message: string, type: Toast["type"] = "info", duration = 4000) => {
      // BUG: Math.random() for ID generation — collision risk
      const id = Math.random().toString(36).substring(2, 8);

      setToasts((prev) => [...prev, { id, message, type, duration }]);

      // BUG: setTimeout never cleared — if component unmounts,
      // this still fires and calls setToasts on unmounted component
      if (duration > 0) {
        setTimeout(() => {
          // BUG: Closure captures `id` but NOT a stable reference to setToasts
          // Using functional updater helps, but the timer itself is leaked
          setToasts((current) => current.filter((t) => t.id !== id));
        }, duration);
      }
    },
    [] // BUG: Empty deps — but addToast doesn't depend on external state, so this is
       // technically fine; however the real issue is the missing timer cleanup
  );

  // BUG: Not wrapped in useCallback — new reference every render
  const removeToast = (id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  };

  return { toasts, addToast, removeToast };
}
