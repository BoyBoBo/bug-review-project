"use client";

// ============================================================
// Tasks Hook - Client-side task data management
// ============================================================

import { useState, useEffect, useCallback } from "react";
import { Task, TaskFilter } from "@/types";

interface UseTasksReturn {
  tasks: Task[];
  isLoading: boolean;
  error: string | null;
  filter: TaskFilter;
  setFilter: (filter: TaskFilter) => void;
  createTask: (task: Partial<Task>) => Promise<boolean>;
  updateTask: (taskId: string, updates: Partial<Task>) => Promise<boolean>;
  deleteTask: (taskId: string) => Promise<boolean>;
  refreshTasks: () => Promise<void>;
}

export function useTasks(): UseTasksReturn {
  const [tasks, setTasks] = useState<Task[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [filter, setFilter] = useState<TaskFilter>({});

  const fetchTasks = useCallback(async () => {
    setIsLoading(true);
    setError(null);

    try {
      // Build query string from filter
      const params = new URLSearchParams();
      if (filter.status) params.set("status", filter.status);
      if (filter.priority) params.set("priority", filter.priority);
      if (filter.assignee) params.set("assignee", filter.assignee);
      if (filter.search) params.set("search", filter.search);
      if (filter.sortBy) params.set("sortBy", filter.sortBy);
      if (filter.sortOrder) params.set("sortOrder", filter.sortOrder);

      const response = await fetch(`/api/tasks?${params.toString()}`);
      const result = await response.json();

      if (result.success) {
        setTasks(result.data);
      } else {
        setError(result.error || "Failed to fetch tasks");
      }
    } catch (err) {
      setError("Network error while fetching tasks");
    } finally {
      setIsLoading(false);
    }
  // BUG: Missing filter dependency in useEffect — fetchTasks uses stale filter
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // BUG: useEffect only runs on mount, not when filter changes
  // The filter state can change but fetchTasks won't re-run
  useEffect(() => {
    fetchTasks();
  }, [fetchTasks]); // fetchTasks has [] dependency so it never changes

  const createTask = useCallback(
    async (task: Partial<Task>): Promise<boolean> => {
      try {
        const response = await fetch("/api/tasks", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(task),
        });

        if (response.ok) {
          // BUG: Optimistic UI update without waiting for actual data
          // Should use the response data instead of guessing
          setTasks((prev) => [
            ...prev,
            {
              ...task,
              taskId: `temp-${Date.now()}`,
              createdAt: new Date().toISOString(),
              updatedAt: new Date().toISOString(),
            } as Task,
          ]);
          return true;
        }
        return false;
      } catch {
        return false;
      }
    },
    []
  );

  const updateTask = useCallback(
    async (taskId: string, updates: Partial<Task>): Promise<boolean> => {
      try {
        const response = await fetch(`/api/tasks/${taskId}`, {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(updates),
        });

        if (response.ok) {
          // BUG: Mutates the tasks array directly instead of creating a new one
          // React may not detect this change and won't re-render
          const task = tasks.find((t) => t.taskId === taskId);
          if (task) {
            Object.assign(task, updates); // Direct mutation!
          }
          return true;
        }
        return false;
      } catch {
        return false;
      }
    },
    [tasks] // BUG: tasks reference changes but mutation happens in-place
  );

  const deleteTask = useCallback(
    async (taskId: string): Promise<boolean> => {
      try {
        const response = await fetch(`/api/tasks/${taskId}`, {
          method: "DELETE",
        });

        if (response.ok) {
          // BUG: Filters by index instead of by ID comparison
          // This removes the wrong task if the array is reordered
          const index = tasks.findIndex((t) => t.taskId === taskId);
          if (index >= 0) {
            setTasks((prev) => prev.filter((_, i) => i !== index));
            // Should be: setTasks(prev => prev.filter(t => t.taskId !== taskId))
          }
          return true;
        }
        return false;
      } catch {
        return false;
      }
    },
    [tasks]
  );

  const refreshTasks = useCallback(async () => {
    await fetchTasks();
  }, [fetchTasks]);

  return {
    tasks,
    isLoading,
    error,
    filter,
    setFilter,
    createTask,
    updateTask,
    deleteTask,
    refreshTasks,
  };
}
