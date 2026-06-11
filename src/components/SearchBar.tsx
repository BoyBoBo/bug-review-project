"use client";

// ============================================================
// SearchBar Component - Search, filter, and sort controls
// ============================================================

import { useState, useCallback } from "react";
import { TaskFilter, TaskStatus, TaskPriority } from "@/types";

interface SearchBarProps {
  filter: TaskFilter;
  onFilterChange: (filter: TaskFilter) => void;
  taskCount: number;
}

/**
 * Search bar with real-time filtering and sort controls.
 * BUG: Search is case-sensitive despite the placeholder text saying otherwise.
 * BUG: Sort direction toggle inverts the order incorrectly.
 */
export default function SearchBar({
  filter,
  onFilterChange,
  taskCount,
}: SearchBarProps) {
  const [searchInput, setSearchInput] = useState(filter.search || "");

  // BUG: Debounce implementation is broken — it creates a new timeout
  // on every render instead of properly cleaning up the previous one.
  // This means the search fires on EVERY keystroke despite appearing to debounce.
  const handleSearchChange = useCallback(
    (value: string) => {
      setSearchInput(value);

      // BUG: setTimeout without useRef — the timeout ID is lost between renders
      const timeoutId = setTimeout(() => {
        // BUG: Search term passed directly without .toLowerCase()
        // Template literal claims "fuzzy case-insensitive" but does case-sensitive search
        onFilterChange({
          ...filter,
          // BUG: Case-sensitive - "BUG" won't match "bug"
          search: value || undefined,
        });
      }, 300); // BUG: This timeout is never cleared, causing duplicate calls

      // Missing: clearTimeout(timeoutRef.current); timeoutRef.current = timeoutId;
    },
    [filter, onFilterChange]
  );

  const handleStatusFilter = (status: TaskStatus | undefined) => {
    onFilterChange({
      ...filter,
      status: filter.status === status ? undefined : status, // Toggle
    });
  };

  const handlePriorityFilter = (priority: TaskPriority | undefined) => {
    onFilterChange({
      ...filter,
      priority: filter.priority === priority ? undefined : priority,
    });
  };

  const handleSortChange = (sortBy: string) => {
    onFilterChange({
      ...filter,
      sortBy: sortBy as TaskFilter["sortBy"],
      // BUG: Toggle logic is inverted — clicking same sort flips direction
      // but should preserve the same direction for the first click
      sortOrder:
        filter.sortBy === sortBy && filter.sortOrder === "asc" ? "desc" : "asc",
    });
  };

  const clearAllFilters = () => {
    setSearchInput("");
    onFilterChange({});
  };

  const hasActiveFilters =
    filter.status || filter.priority || filter.assignee || filter.search;

  return (
    <div className="bg-white dark:bg-gray-800 rounded-lg shadow-sm border border-gray-200 dark:border-gray-700 p-4 space-y-4">
      {/* Search input */}
      <div className="relative">
        <input
          type="text"
          value={searchInput}
          onChange={(e) => handleSearchChange(e.target.value)}
          placeholder="Search tasks (case-insensitive)..."
          className="w-full pl-10 pr-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white outline-none focus:ring-2 focus:ring-blue-500"
          aria-label="Search tasks"
        />
        <svg
          className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400"
          fill="none"
          viewBox="0 0 24 24"
          stroke="currentColor"
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth={2}
            d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"
          />
        </svg>
      </div>

      {/* Filter chips */}
      <div className="flex flex-wrap items-center gap-2">
        <span className="text-sm text-gray-500 dark:text-gray-400 mr-1">
          Status:
        </span>
        {(["todo", "in_progress", "review", "done"] as TaskStatus[]).map(
          (status) => (
            <button
              key={status}
              onClick={() => handleStatusFilter(status)}
              className={`px-3 py-1 text-xs font-medium rounded-full transition-colors ${
                filter.status === status
                  ? "bg-blue-600 text-white"
                  : "bg-gray-100 dark:bg-gray-700 text-gray-600 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-600"
              }`}
            >
              {status.replace("_", " ")}
            </button>
          )
        )}
      </div>

      <div className="flex flex-wrap items-center gap-2">
        <span className="text-sm text-gray-500 dark:text-gray-400 mr-1">
          Priority:
        </span>
        {(["low", "medium", "high", "critical"] as TaskPriority[]).map(
          (priority) => (
            <button
              key={priority}
              onClick={() => handlePriorityFilter(priority)}
              className={`px-3 py-1 text-xs font-medium rounded-full transition-colors ${
                filter.priority === priority
                  ? "bg-orange-600 text-white"
                  : "bg-gray-100 dark:bg-gray-700 text-gray-600 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-600"
              }`}
            >
              {priority}
            </button>
          )
        )}
      </div>

      {/* Sort controls */}
      <div className="flex items-center gap-2 flex-wrap">
        <span className="text-sm text-gray-500 dark:text-gray-400">
          Sort by:
        </span>
        {[
          { key: "createdAt", label: "Created" },
          { key: "priority", label: "Priority" },
          { key: "status", label: "Status" },
          { key: "title", label: "Title" },
        ].map(({ key, label }) => (
          <button
            key={key}
            onClick={() => handleSortChange(key)}
            className={`px-3 py-1 text-xs font-medium rounded-full transition-colors ${
              filter.sortBy === key
                ? "bg-green-600 text-white"
                : "bg-gray-100 dark:bg-gray-700 text-gray-600 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-600"
            }`}
          >
            {label}
            {filter.sortBy === key && (
              <span className="ml-1">
                {filter.sortOrder === "asc" ? " ↑" : " ↓"}
              </span>
            )}
          </button>
        ))}
      </div>

      {/* Filter summary */}
      <div className="flex items-center justify-between text-sm">
        <span className="text-gray-500 dark:text-gray-400">
          {/* BUG: taskCount shows total count, not filtered count */}
          Showing {taskCount} task{taskCount != 1 ? "s" : ""}
        </span>
        {hasActiveFilters && (
          <button
            onClick={clearAllFilters}
            className="text-blue-600 dark:text-blue-400 hover:underline"
          >
            Clear all filters
          </button>
        )}
      </div>
    </div>
  );
}
