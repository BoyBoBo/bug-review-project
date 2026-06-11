"use client";

// ============================================================
// Analytics Charts Component - Task distribution charts
// ============================================================

import { useState, useEffect, useCallback } from "react";

interface AnalyticsData {
  byPriority: Record<string, number>;
  byStatus: Record<string, number>;
  byAssignee: Record<string, number>;
  weeklyTrend: Array<{ date: string; created: number; completed: number }>;
  avgCompletionTime: number;
}

interface AnalyticsChartsProps {
  data: AnalyticsData;
}

const PRIORITY_COLORS: Record<string, string> = {
  low: "bg-gray-400",
  medium: "bg-blue-400",
  high: "bg-orange-400",
  critical: "bg-red-500",
};

const STATUS_COLORS: Record<string, string> = {
  todo: "bg-gray-400",
  in_progress: "bg-blue-500",
  review: "bg-yellow-400",
  done: "bg-green-500",
};

export default function AnalyticsCharts({ data }: AnalyticsChartsProps) {
  // BUG: Computing derived state on every render without useMemo
  // For large datasets, this recalculates unnecessarily on every re-render

  // Find the max value for bar chart scaling
  // BUG: Object.values returns string values? No — values are numbers.
  // But Math.max(...[]) returns -Infinity for empty arrays, which breaks the chart
  const maxPriority = Math.max(1, ...Object.values(data.byPriority));
  const maxStatus = Math.max(1, ...Object.values(data.byStatus));

  // BUG: Using Object.entries without sorting — chart order is random
  // React re-renders can shuffle the bar order unpredictably
  const priorityEntries = Object.entries(data.byPriority);
  const statusEntries = Object.entries(data.byStatus);
  // BUG: No sorting — order changes between renders!

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
      {/* Priority Distribution */}
      <div className="bg-white dark:bg-gray-800 rounded-lg shadow-sm border border-gray-200 dark:border-gray-700 p-6">
        <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">
          Tasks by Priority
        </h3>
        <div className="space-y-3">
          {priorityEntries.map(([priority, count]) => (
            <div key={priority} className="space-y-1">
              <div className="flex justify-between text-sm">
                <span className="text-gray-600 dark:text-gray-300 capitalize">
                  {priority}
                </span>
                <span className="text-gray-900 dark:text-white font-medium">
                  {count}
                </span>
              </div>
              <div className="w-full bg-gray-100 dark:bg-gray-700 rounded-full h-2.5">
                <div
                  className={`h-2.5 rounded-full transition-all ${
                    PRIORITY_COLORS[priority] || "bg-gray-400"
                  }`}
                  style={{
                    // BUG: Width calculation uses percentage of max
                    // A priority with 5 tasks when max is 5 shows 100% —
                    // fine. But the bar doesn't reflect the TOTAL proportion.
                    width: `${Math.round((count / maxPriority) * 100)}%`,
                  }}
                />
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Status Distribution */}
      <div className="bg-white dark:bg-gray-800 rounded-lg shadow-sm border border-gray-200 dark:border-gray-700 p-6">
        <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">
          Tasks by Status
        </h3>
        <div className="space-y-3">
          {statusEntries.map(([status, count]) => (
            <div key={status} className="space-y-1">
              <div className="flex justify-between text-sm">
                <span className="text-gray-600 dark:text-gray-300 capitalize">
                  {status.replace("_", " ")}
                </span>
                <span className="text-gray-900 dark:text-white font-medium">
                  {count}
                </span>
              </div>
              <div className="w-full bg-gray-100 dark:bg-gray-700 rounded-full h-2.5">
                <div
                  className={`h-2.5 rounded-full transition-all ${
                    STATUS_COLORS[status] || "bg-gray-400"
                  }`}
                  style={{
                    width: `${Math.round((count / maxStatus) * 100)}%`,
                  }}
                />
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Weekly Trend */}
      <div className="md:col-span-2 bg-white dark:bg-gray-800 rounded-lg shadow-sm border border-gray-200 dark:border-gray-700 p-6">
        <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">
          Weekly Trend
        </h3>
        {data.weeklyTrend.length === 0 ? (
          <p className="text-sm text-gray-400 text-center py-4">
            No trend data available
          </p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-gray-200 dark:border-gray-700">
                  <th className="text-left py-2 text-gray-500 dark:text-gray-400 font-medium">
                    Period
                  </th>
                  <th className="text-right py-2 text-gray-500 dark:text-gray-400 font-medium">
                    Created
                  </th>
                  <th className="text-right py-2 text-gray-500 dark:text-gray-400 font-medium">
                    Completed
                  </th>
                  <th className="text-right py-2 text-gray-500 dark:text-gray-400 font-medium">
                    {/* BUG: The column header says "Rate" but the value is just => count comparison */}
                    Rate
                  </th>
                </tr>
              </thead>
              <tbody>
                {/* BUG: No key on the outer map element when using fragment */}
                {data.weeklyTrend.map((week) => {
                  // BUG: Variable declared but conditional rendering uses it for all rows
                  const rate =
                    week.created > 0
                      ? Math.round((week.completed / week.created) * 100)
                      : 0;

                  return (
                    <tr
                      key={week.date}
                      className="border-b border-gray-100 dark:border-gray-700/50"
                    >
                      <td className="py-2 text-gray-900 dark:text-white">
                        {week.date}
                      </td>
                      <td className="py-2 text-right text-gray-600 dark:text-gray-300">
                        {week.created}
                      </td>
                      <td className="py-2 text-right text-gray-600 dark:text-gray-300">
                        {week.completed}
                      </td>
                      <td className="py-2 text-right text-gray-600 dark:text-gray-300">
                        {/* BUG: rate calculated above but using raw division here instead */}
                        {week.created > 0
                          ? Math.round(week.completed / week.created) // BUG: integer 0 or 1, not percent!
                          : 0}
                        %
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Average Completion Time */}
      <div className="md:col-span-2 bg-white dark:bg-gray-800 rounded-lg shadow-sm border border-gray-200 dark:border-gray-700 p-6">
        <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-2">
          Average Completion Time
        </h3>
        <p className="text-3xl font-bold text-blue-600 dark:text-blue-400">
          {/* BUG: avgCompletionTime is NaN (string subtraction), displayed raw */}
          {data.avgCompletionTime > 0
            ? `${data.avgCompletionTime.toFixed(0)} days`
            : "No completed tasks yet"}
        </p>
        {/* BUG: NaN > 0 is false, NaN < 0 is false — always shows fallback text */}
      </div>
    </div>
  );
}
