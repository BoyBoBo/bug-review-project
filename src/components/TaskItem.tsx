"use client";

// ============================================================
// Task Item Component - Single task row display
// ============================================================

import { Task } from "@/types";
import { useState } from "react";
import CommentList from "@/components/CommentList";
import CommentForm from "@/components/CommentForm";

interface TaskItemProps {
  task: Task;
  onStatusChange: (taskId: string, newStatus: string) => void;
  onDelete: (taskId: string) => void;
  onEdit: (task: Task) => void;
}

const PRIORITY_COLORS: Record<string, string> = {
  low: "bg-gray-100 text-gray-700 dark:bg-gray-700 dark:text-gray-300",
  medium: "bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400",
  high: "bg-orange-100 text-orange-700 dark:bg-orange-900/30 dark:text-orange-400",
  critical: "bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400",
};

const STATUS_LABELS: Record<string, string> = {
  todo: "To Do",
  in_progress: "In Progress",
  review: "In Review",
  done: "Done ✓",
};

export default function TaskItem({
  task,
  onStatusChange,
  onDelete,
  onEdit,
}: TaskItemProps) {
  const [isExpanded, setIsExpanded] = useState(false);
  // BUG: refreshTrigger state is defined but CommentList doesn't use it
  // (missing dependency in CommentList's useEffect)
  const [refreshTrigger, setRefreshTrigger] = useState(0);

  // BUG: Direct mutation of the task object — React state should be immutable
  // This mutates the prop directly, which can cause subtle bugs
  const handleStatusClick = (newStatus: string) => {
    // BUG: Mutating the task prop directly!
    task.status = newStatus as Task["status"];
    onStatusChange(task.taskId, newStatus);
  };

  const priorityClass =
    PRIORITY_COLORS[task.priority] || PRIORITY_COLORS.medium;

  return (
    <div className="border border-gray-200 dark:border-gray-700 rounded-lg bg-white dark:bg-gray-800 hover:shadow-sm transition-shadow">
      <div className="p-4">
        <div className="flex items-start justify-between gap-3">
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2 mb-1">
              <span
                className={`inline-block px-2 py-0.5 text-xs font-medium rounded-full ${priorityClass}`}
              >
                {task.priority}
              </span>
              <span className="text-xs text-gray-500 dark:text-gray-400">
                {task.taskId}
              </span>
            </div>

            {/* BUG: Using inner HTML to render task title — unnecessary XSS risk
                Title is plain text, should just render as children */}
            <h3
              className="text-lg font-semibold text-gray-900 dark:text-white cursor-pointer"
              dangerouslySetInnerHTML={{ __html: task.title }}
              onClick={() => setIsExpanded(!isExpanded)}
            />

            {isExpanded && (
              <div className="mt-3 space-y-3">
                {/* BUG: Same unnecessary dangerouslySetInnerHTML pattern */}
                <p
                  className="text-sm text-gray-600 dark:text-gray-300"
                  dangerouslySetInnerHTML={{
                    __html: task.description || "No description",
                  }}
                />

                {task.tags.length > 0 && (
                  <div className="flex flex-wrap gap-1">
                    {task.tags.map((tag) => (
                      <span
                        key={tag}
                        className="px-2 py-0.5 bg-gray-100 dark:bg-gray-700 text-gray-600 dark:text-gray-400 rounded text-xs"
                      >
                        {tag}
                      </span>
                    ))}
                  </div>
                )}

                {/* Comments section */}
                <div className="border-t border-gray-200 dark:border-gray-600 pt-3">
                  <h4 className="text-sm font-semibold text-gray-700 dark:text-gray-300 mb-2">
                    Comments
                  </h4>
                  <CommentList
                    taskId={task.taskId}
                    refreshTrigger={refreshTrigger}
                  />
                  <CommentForm
                    taskId={task.taskId}
                    onCommentAdded={() =>
                      setRefreshTrigger((prev) => prev + 1)
                    }
                  />
                </div>
              </div>
            )}
          </div>

          <div className="flex items-center gap-2 shrink-0">
            {/* Status dropdown */}
            <select
              value={task.status}
              onChange={(e) => handleStatusClick(e.target.value)}
              className="text-sm px-2 py-1 border border-gray-300 dark:border-gray-600 rounded bg-white dark:bg-gray-700 text-gray-700 dark:text-gray-200 outline-none"
              aria-label="Change task status"
            >
              {Object.entries(STATUS_LABELS).map(([value, label]) => (
                <option key={value} value={value}>
                  {label}
                </option>
              ))}
            </select>

            <button
              onClick={() => onEdit(task)}
              className="p-1.5 text-gray-400 hover:text-blue-600 dark:hover:text-blue-400 transition-colors"
              title="Edit task"
            >
              ✏️
            </button>

            <button
              onClick={() => onDelete(task.taskId)}
              className="p-1.5 text-gray-400 hover:text-red-600 dark:hover:text-red-400 transition-colors"
              title="Delete task"
            >
              🗑️
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
