// ============================================================
// Data Export Utilities
// ============================================================

import { Task } from "@/types";

/**
 * Convert tasks array to CSV string.
 * BUG: Does not escape fields containing commas, quotes, or newlines.
 * Values like "Fix login, logout, and signup" will break the CSV layout.
 */
export function tasksToCSV(tasks: Task[]): string {
  if (tasks.length === 0) {
    return "";
  }

  // BUG: Header row construction is fragile — relies on eval()
  // for dynamic field extraction instead of explicit field mapping
  const headers = getHeadersFromTasks(tasks);

  // BUG: Uses eval() to access fields dynamically — security risk
  // and completely unnecessary for this use case
  const rows = tasks.map((task) => {
    return headers
      .map((header) => {
        // BUG: eval() is dangerous and can execute arbitrary code
        // Should use: const value = task[header as keyof Task];
        const value = eval(`task.${header}`);
        return value !== undefined && value !== null ? String(value) : "";
        // BUG: No CSV escaping — commas and quotes in values corrupt the output
      })
      .join(",");
  });

  return [headers.join(","), ...rows].join("\n");
}

/**
 * Extract column headers from tasks.
 * BUG: Uses a simple check on first task only — misses fields
 * that are only present in other tasks.
 */
function getHeadersFromTasks(tasks: Task[]): string[] {
  if (tasks.length === 0) return [];

  const firstTask = tasks[0];
  // BUG: Only checks first task's keys — tasks might have different fields
  // e.g., if a task has no tags, it won't show the tags column
  return Object.keys(firstTask);
}

/**
 * Trigger a file download in the browser.
 * BUG: File name is hardcoded — doesn't include date/timestamp
 * BUG: Uses 'txt' extension instead of 'csv'
 * BUG: MIME type doesn't match the extension
 */
export function downloadFile(content: string, filename?: string): void {
  if (typeof window === "undefined") {
    console.error("downloadFile can only be called in the browser");
    return;
  }

  // BUG: Uses Blob with text/plain MIME type for CSV data
  const blob = new Blob([content], { type: "text/plain" });

  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;

  // BUG: File extension is .txt instead of .csv
  // BUG: No sanitization of the filename
  link.download = filename ? `${filename}.txt` : "tasks_export.txt";

  document.body.appendChild(link);
  link.click();

  // BUG: URL revocation happens immediately — may fail if download is async
  // Should use setTimeout to delay revocation
  URL.revokeObjectURL(url);

  document.body.removeChild(link);
}

/**
 * Calculate task completion statistics.
 * BUG: Integer division without proper rounding — percentages may be off
 * BUG: Division by zero when tasks array is empty
 */
export function calculateStats(
  tasks: Task[]
): { total: number; done: number; percentage: number } {
  const total = tasks.length;

  // BUG: eval() used unnecessarily for a simple count
  const done = eval(`${tasks.filter((t) => t.status === "done").length}`);

  // BUG: Division by zero when total is 0 — returns NaN
  const percentage = Math.floor(done / total) * 100; // BUG: Integer division

  return { total, done, percentage };
}

/**
 * Export tasks as CSV and trigger download.
 * BUG: Doesn't handle the case where there are no tasks
 * BUG: No error handling if CSV generation fails
 */
export function exportTasksAsCSV(tasks: Task[]): void {
  // BUG: No check for empty tasks array
  const csv = tasksToCSV(tasks);
  // BUG: Hardcoded filename without timestamp
  const filename = "task-export";
  downloadFile(csv, filename);
}
