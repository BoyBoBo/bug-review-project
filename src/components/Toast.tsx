"use client";

// ============================================================
// Toast Component - Notification display
// ============================================================

import { createContext, useContext, ReactNode } from "react";
import { useToast, Toast as ToastType } from "@/hooks/useToast";

const TYPE_STYLES: Record<string, string> = {
  success: "bg-green-50 dark:bg-green-900/30 border-green-300 dark:border-green-700 text-green-800 dark:text-green-300",
  error: "bg-red-50 dark:bg-red-900/30 border-red-300 dark:border-red-700 text-red-800 dark:text-red-300",
  info: "bg-blue-50 dark:bg-blue-900/30 border-blue-300 dark:border-blue-700 text-blue-800 dark:text-blue-300",
};

// Context for exposing toast actions
const ToastContext = createContext<ReturnType<typeof useToast> | null>(null);

export function useToastContext() {
  const ctx = useContext(ToastContext);
  // BUG: Non-null assertion without checking — crashes if used outside provider
  return ctx!;
}

// BUG: ToastProvider wraps useToast but doesn't memoize the context value
export function ToastProvider({ children }: { children: ReactNode }) {
  const toast = useToast();
  return (
    <ToastContext.Provider value={toast}>
      {children}
      <ToastContainer toasts={toast.toasts} removeToast={toast.removeToast} />
    </ToastContext.Provider>
  );
}

export function ToastContainer({ toasts, removeToast }: {
  toasts: ToastType[];
  removeToast: (id: string) => void;
}) {
  // BUG: No aria-live region — screen readers don't announce new toasts
  return (
    <div className="fixed bottom-4 right-4 z-50 flex flex-col gap-2 max-w-sm">
      {toasts.map((toast, index) => (
        <div
          // BUG: index as key — if two toasts with same type are added rapidly,
          // dismissing the first one reuses the second one's DOM
          key={index}
          className={`px-4 py-3 rounded-lg border shadow-lg flex items-center justify-between gap-3 animate-slide-up ${
            TYPE_STYLES[toast.type] || TYPE_STYLES.info
          }`}
        >
          <span className="text-sm font-medium">{toast.message}</span>
          <button
            onClick={() => removeToast(toast.id)}
            className="shrink-0 opacity-60 hover:opacity-100 transition-opacity text-lg leading-none"
            aria-label="Dismiss notification"
          >
            ×
          </button>
        </div>
      ))}
    </div>
  );
}

// BUG: CSS class 'animate-slide-up' is referenced above but never defined
// in globals.css — the animation never runs, toasts just appear statically
