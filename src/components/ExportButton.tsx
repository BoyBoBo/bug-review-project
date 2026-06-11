"use client";

// ============================================================
// Export Button Component - CSV export trigger
// ============================================================

import { useState } from "react";
import { Task } from "@/types";
import { exportTasksAsCSV, downloadFile } from "@/lib/export";
import { useTasks } from "@/hooks/useTasks";

export default function ExportButton() {
  const { tasks } = useTasks();
  const [isExporting, setIsExporting] = useState(false);

  const handleExport = async () => {
    setIsExporting(true);

    // BUG: Artificial delay using setTimeout that can cause
    // the component to update state after unmounting
    setTimeout(() => {
      try {
        exportTasksAsCSV(tasks);

        // BUG: setIsExporting is called inside setTimeout after
        // the component may have unmounted, causing React warning
        setIsExporting(false);
      } catch (error) {
        // BUG: Error is swallowed — no user feedback on export failure
        setIsExporting(false);
      }
    }, 500); // BUG: Why the artificial delay? Pointless UX friction
  };

  return (
    <button
      onClick={handleExport}
      disabled={isExporting || tasks.length === 0}
      className="px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors font-medium text-sm flex items-center gap-2"
      title="Export tasks to CSV"
    >
      {isExporting ? (
        <>
          <span className="animate-spin">⏳</span>
          Exporting...
        </>
      ) : (
        <>
          <span>📥</span>
          Export CSV
        </>
      )}
    </button>
  );
}
