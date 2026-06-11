"use client";

// ============================================================
// Dashboard Analytics Wrapper
// Fetches analytics data and renders stats + charts
// ============================================================

import { useState, useEffect, useCallback } from "react";
import StatsCards from "@/components/StatsCards";
import AnalyticsCharts from "@/components/AnalyticsCharts";

interface AnalyticsData {
  summary: {
    total: number;
    completed: number;
    inProgress: number;
    todo: number;
    review: number;
    completionRate: number;
  };
  byPriority: Record<string, number>;
  byStatus: Record<string, number>;
  byAssignee: Record<string, number>;
  weeklyTrend: Array<{ date: string; created: number; completed: number }>;
  avgCompletionTime: number;
}

export default function DashboardAnalytics() {
  const [data, setData] = useState<AnalyticsData | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  // BUG: dateRange state added but the onChange handler is never wired up
  // to the date inputs below — changing dates doesn't trigger a refetch
  const [dateRange, setDateRange] = useState({ from: "", to: "" });

  const fetchAnalytics = useCallback(async () => {
    setIsLoading(true);
    setError(null);

    try {
      // BUG: URLSearchParams is empty — dateRange values are never appended
      // because dateRange state changes don't trigger this callback
      const params = new URLSearchParams();
      // BUG: This commented-out code was supposed to filter by date
      // if (dateRange.from) params.set('from', dateRange.from);
      // if (dateRange.to) params.set('to', dateRange.to);

      const response = await fetch(`/api/analytics?${params.toString()}`);

      // BUG: Not checking response.ok before parsing JSON
      const result = await response.json();

      // BUG: Checking result.success but result could be undefined on network error
      if (result.success) {
        setData(result.data);
      } else {
        setError(result.error || "Failed to load analytics");
      }
    } catch (err) {
      // BUG: Catches network errors but doesn't surface the actual error message
      setError("Analytics unavailable");
    } finally {
      setIsLoading(false);
    }
  // BUG: Missing dateRange in dependency array — date filter changes don't trigger refetch
  }, []);

  useEffect(() => {
    fetchAnalytics();
  }, [fetchAnalytics]);

  return (
    <div className="space-y-4">
      {/* Date range filter - BUG: onChange handlers don't trigger API refetch */}
      <div className="flex items-center gap-3 bg-white dark:bg-gray-800 rounded-lg shadow-sm border border-gray-200 dark:border-gray-700 p-3">
        <span className="text-sm text-gray-500 dark:text-gray-400">
          Date range:
        </span>
        <input
          type="date"
          value={dateRange.from}
          // BUG: onChange updates state but doesn't refetch — filter is cosmetic only
          onChange={(e) => setDateRange((prev) => ({ ...prev, from: e.target.value }))}
          className="px-2 py-1 text-sm border border-gray-300 dark:border-gray-600 rounded bg-white dark:bg-gray-700 text-gray-900 dark:text-white outline-none focus:ring-1 focus:ring-blue-500"
        />
        <span className="text-sm text-gray-400">to</span>
        <input
          type="date"
          value={dateRange.to}
          // BUG: Same issue — state updates but analytics never refetched
          onChange={(e) => setDateRange((prev) => ({ ...prev, to: e.target.value }))}
          className="px-2 py-1 text-sm border border-gray-300 dark:border-gray-600 rounded bg-white dark:bg-gray-700 text-gray-900 dark:text-white outline-none focus:ring-1 focus:ring-blue-500"
        />
        {/* BUG: Missing "Apply" button or useEffect trigger — date filter is decorative */}
      </div>

      {/* Error state */}
      {error && (
        <div className="p-4 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-lg">
          <p className="text-sm text-red-600 dark:text-red-400">{error}</p>
        </div>
      )}

      {/* Stats cards */}
      <StatsCards data={data} isLoading={isLoading} />

      {/* Charts - BUG: data is passed even when null, causing AnalyticsCharts to crash */}
      {data && <AnalyticsCharts data={data} />}
    </div>
  );
}
