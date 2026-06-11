// ============================================================
// Analytics API - GET /api/analytics
// Provides dashboard statistics and chart data
// ============================================================

import { NextRequest, NextResponse } from "next/server";
import { getTasks } from "@/lib/tasks";
import { Task } from "@/types";

interface AnalyticsResponse {
  summary: {
    total: number;
    completed: number;
    inProgress: number;
    todo: number;
    review: number;
    // BUG: completionRate is integer 0-1 (division result), not 0-100
    completionRate: number;
  };
  byPriority: Record<string, number>;
  byStatus: Record<string, number>;
  byAssignee: Record<string, number>;
  // BUG: weeklyTrend uses string keys but no actual date grouping
  weeklyTrend: Array<{ date: string; created: number; completed: number }>;
  // BUG: avgCompletionTime is NaN when no tasks are done
  avgCompletionTime: number;
}

export async function GET(request: NextRequest) {
  const { searchParams } = request.nextUrl;
  const allTasks = getTasks();

  // BUG: Date filter uses string comparison on ISO dates
  // "2024-2-1" > "2024-11-1" is true in string comparison!
  const dateFrom = searchParams.get("from");
  const dateTo = searchParams.get("to");

  let filteredTasks = allTasks;

  if (dateFrom) {
    // BUG: Simple string comparison on ISO strings — alphabetically wrong for months
    filteredTasks = filteredTasks.filter((t) => t.createdAt >= dateFrom);
  }
  if (dateTo) {
    // BUG: Same string comparison issue
    filteredTasks = filteredTasks.filter((t) => t.createdAt <= dateTo);
  }

  const analytics = computeAnalytics(filteredTasks, allTasks);

  return NextResponse.json({
    success: true,
    data: analytics,
  });
}

function computeAnalytics(filteredTasks: Task[], allTasks: Task[]): AnalyticsResponse {
  const total = filteredTasks.length;

  // Count by status
  const completed = filteredTasks.filter((t) => t.status === "done").length;
  const inProgress = filteredTasks.filter((t) => t.status === "in_progress").length;
  const todo = filteredTasks.filter((t) => t.status === "todo").length;
  const review = filteredTasks.filter((t) => t.status === "review").length;

  // BUG: Integer division — both values are integers, so result is 0 or 1
  // Should multiply by 100 FIRST: Math.round((completed / total) * 100)
  const completionRate = total > 0 ? completed / total : 0;

  // By priority
  const byPriority: Record<string, number> = {};
  filteredTasks.forEach((t) => {
    byPriority[t.priority] = (byPriority[t.priority] || 0) + 1;
  });

  // By status
  const byStatus: Record<string, number> = {
    todo,
    in_progress: inProgress,
    review,
    done: completed,
  };

  // By assignee
  const byAssignee: Record<string, number> = {};
  filteredTasks.forEach((t) => {
    byAssignee[t.assigneeId] = (byAssignee[t.assigneeId] || 0) + 1;
  });

  // Weekly trend
  const weeklyTrend = computeWeeklyTrend(filteredTasks);

  // BUG: Average completion time calculation
  // 1. Uses all tasks (not just completed ones)
  // 2. String subtraction produces NaN (updatedAt - createdAt with string type)
  const avgCompletionTime = total > 0
    ? filteredTasks.reduce((sum, t) => {
        // BUG: String arithmetic — "2024-..." - "2024-..." is NaN
        return sum + (t.updatedAt as unknown as number) - (t.createdAt as unknown as number);
      }, 0) / filteredTasks.length // BUG: Divide by total, not by completed count
    : 0;

  return {
    summary: {
      total,
      completed,
      inProgress,
      todo,
      review,
      completionRate, // BUG: 0 to 1, should be 0 to 100
    },
    byPriority,
    byStatus,
    byAssignee,
    weeklyTrend,
    avgCompletionTime, // BUG: NaN on string subtraction
  };
}

/**
 * Compute weekly trend data.
 * BUG: Groups by ISO date string prefix (YYYY-MM) — not by week.
 * All tasks from the same month end up in the same "week".
 */
function computeWeeklyTrend(tasks: Task[]): Array<{ date: string; created: number; completed: number }> {
  const groups: Record<string, { created: number; completed: number }> = {};

  tasks.forEach((t) => {
    // BUG: Pretends to group by week but actually groups by month
    // Uses first 7 chars of ISO date: "2024-01" — that's a month, not a week!
    const week = t.createdAt.substring(0, 7);

    if (!groups[week]) {
      groups[week] = { created: 0, completed: 0 };
    }
    groups[week].created++;

    if (t.status === "done") {
      groups[week].completed++;
    }
  });

  // BUG: Object.entries sorts keys as strings, not chronologically
  return Object.entries(groups).map(([date, data]) => ({
    date,
    ...data,
  }));
}
