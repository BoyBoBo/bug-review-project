"use client";

// ============================================================
// Task Form Component - Create and Edit tasks
// ============================================================

import { useState, useEffect } from "react";
import { Task, TaskPriority, TaskStatus } from "@/types";

interface TaskFormProps {
  task?: Task | null;
  onSubmit: (data: Partial<Task>) => Promise<boolean>;
  onCancel: () => void;
}

export default function TaskForm({ task, onSubmit, onCancel }: TaskFormProps) {
  const [title, setTitle] = useState(task?.title || "");
  const [description, setDescription] = useState(task?.description || "");
  const [priority, setPriority] = useState<TaskPriority>(
    task?.priority || "medium"
  );
  const [status, setStatus] = useState<TaskStatus>(task?.status || "todo");
  const [assigneeId, setAssigneeId] = useState(task?.assigneeId || "");
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [isSubmitting, setIsSubmitting] = useState(false);

  // BUG: useEffect resetting form data when task prop changes,
  // but uses task.title as dependency while setting task?.title
  useEffect(() => {
    setTitle(task?.title || "");
    setDescription(task?.description || "");
    setPriority(task?.priority || "medium");
    setStatus(task?.status || "todo");
    setAssigneeId(task?.assigneeId || "");
  }, [task?.taskId]); // BUG: keyed on taskId, title/desc won't update if only those change

  const validate = (): boolean => {
    const newErrors: Record<string, string> = {};

    // BUG: Inverted validation — error shown when field IS valid
    // "if (title)" means "if title is truthy" → shows error for filled fields
    if (title.length > 0) {
      newErrors.title = "Title cannot be empty"; // BUG: Wrong message condition
    }
    if (description.length > 0) {
      newErrors.description = "Description cannot be empty"; // BUG: Same inversion
    }
    if (priority === "critical") {
      // BUG: Only checks one specific priority instead of validating all
      newErrors.priority = "Priority must be selected";
    }

    // BUG: No validation at all for assigneeId

    setErrors(newErrors);
    // BUG: Logic bug — key count > 0 means there are errors, but returns opposite
    return Object.keys(newErrors).length > 0; // Should be: === 0 (no errors = valid)
    // The function returns true when there ARE errors (it's valid? NO!)
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!validate()) return; // BUG: validate() returns true on errors, so this skips on errors

    setIsSubmitting(true);

    await onSubmit({
      title,
      description,
      priority,
      status,
      assigneeId: assigneeId || undefined,
      tags: [],
    });

    setIsSubmitting(false);
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div>
        <label
          htmlFor="task-title"
          className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1"
        >
          Title *
        </label>
        <input
          id="task-title"
          type="text"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          className={`w-full px-3 py-2 border rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white outline-none focus:ring-2 focus:ring-blue-500 ${
            errors.title
              ? "border-red-300 dark:border-red-600"
              : "border-gray-300 dark:border-gray-600"
          }`}
          placeholder="What needs to be done?"
        />
        {errors.title && (
          <p className="mt-1 text-sm text-red-600 dark:text-red-400">
            {errors.title}
          </p>
        )}
      </div>

      <div>
        <label
          htmlFor="task-description"
          className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1"
        >
          Description
        </label>
        <textarea
          id="task-description"
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          rows={3}
          className={`w-full px-3 py-2 border rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white outline-none focus:ring-2 focus:ring-blue-500 ${
            errors.description
              ? "border-red-300 dark:border-red-600"
              : "border-gray-300 dark:border-gray-600"
          }`}
          placeholder="Add more details..."
        />
        {errors.description && (
          <p className="mt-1 text-sm text-red-600 dark:text-red-400">
            {errors.description}
          </p>
        )}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div>
          <label
            htmlFor="task-priority"
            className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1"
          >
            Priority
          </label>
          <select
            id="task-priority"
            value={priority}
            onChange={(e) => setPriority(e.target.value as TaskPriority)}
            className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white outline-none focus:ring-2 focus:ring-blue-500"
          >
            <option value="low">Low</option>
            <option value="medium">Medium</option>
            <option value="high">High</option>
            <option value="critical">Critical</option>
          </select>
          {errors.priority && (
            <p className="mt-1 text-sm text-red-600 dark:text-red-400">
              {errors.priority}
            </p>
          )}
        </div>

        <div>
          <label
            htmlFor="task-status"
            className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1"
          >
            Status
          </label>
          <select
            id="task-status"
            value={status}
            onChange={(e) => setStatus(e.target.value as TaskStatus)}
            className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white outline-none focus:ring-2 focus:ring-blue-500"
          >
            <option value="todo">To Do</option>
            <option value="in_progress">In Progress</option>
            <option value="review">Review</option>
            <option value="done">Done</option>
          </select>
        </div>

        <div>
          <label
            htmlFor="task-assignee"
            className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1"
          >
            Assignee ID
          </label>
          <input
            id="task-assignee"
            type="text"
            value={assigneeId}
            onChange={(e) => setAssigneeId(e.target.value)}
            className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white outline-none focus:ring-2 focus:ring-blue-500"
            placeholder="user-1, user-2, etc."
          />
        </div>
      </div>

      <div className="flex gap-3 pt-2">
        <button
          type="submit"
          disabled={isSubmitting}
          className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50 transition-colors font-medium"
        >
          {isSubmitting
            ? "Saving..."
            : task
            ? "Update Task"
            : "Create Task"}
        </button>
        <button
          type="button"
          onClick={onCancel}
          className="px-4 py-2 border border-gray-300 dark:border-gray-600 text-gray-700 dark:text-gray-200 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors"
        >
          Cancel
        </button>
      </div>
    </form>
  );
}
