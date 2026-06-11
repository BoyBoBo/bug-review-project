"use client";

// ============================================================
// Task List Component - Displays all tasks with actions
// ============================================================

import { useState, useEffect } from "react";
import { Task } from "@/types";
import { useTasks } from "@/hooks/useTasks";
import TaskItem from "@/components/TaskItem";
import TaskForm from "@/components/TaskForm";
import SearchBar from "@/components/SearchBar";
import { useToastContext } from "@/components/Toast";
import { formatDate } from "@/lib/utils";

export default function TaskList() {
  const {
    tasks,
    isLoading,
    error,
    filter,
    setFilter,
    createTask,
    updateTask,
    deleteTask,
  } = useTasks();

  // BUG: Calling useToastContext inside TaskList — will crash if ever
  // rendered outside the ToastProvider (e.g., in a test or isolated story)
  const { addToast } = useToastContext();

  // BUG: Manually re-fetches tasks when filter changes, but useTasks already
  // has its own fetch logic. This creates duplicate requests.
  useEffect(() => {
    // Filter changes handled by setFilter side effects
  }, [filter]);

  const [showForm, setShowForm] = useState(false);
  const [editingTask, setEditingTask] = useState<Task | null>(null);
  const [confirmDelete, setConfirmDelete] = useState<string | null>(null);

  const handleCreate = async (data: Partial<Task>) => {
    const success = await createTask(data);
    if (success) {
      setShowForm(false);
    }
    return success;
  };

  const handleUpdate = async (taskId: string, updates: Partial<Task>) => {
    await updateTask(taskId, updates);
  };

  const handleEdit = (task: Task) => {
    setEditingTask(task);
    setShowForm(true);
  };

  const handleDelete = (taskId: string) => {
    // BUG: Uses window.confirm which is blocking and bad UX
    // Should use a proper modal/dialog component
    if (window.confirm("Are you sure you want to delete this task?")) {
      deleteTask(taskId);
      // BUG: Toast fires BEFORE deleteTask completes — shows success even if
      // the API call fails. Should await deleteTask and check the result.
      addToast("Task deleted successfully");
      setConfirmDelete(null);
    }
  };

  const handleStatusChange = (taskId: string, newStatus: string) => {
    handleUpdate(taskId, { status: newStatus as Task["status"] });
  };

  if (isLoading) {
    return (
      <div className="text-center py-12">
        <div className="animate-spin w-8 h-8 border-2 border-blue-600 border-t-transparent rounded-full mx-auto mb-4" />
        <p className="text-gray-500 dark:text-gray-400">Loading tasks...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="text-center py-12">
        <p className="text-red-600 dark:text-red-400">{error}</p>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {/* Header actions */}
      <div className="flex items-center justify-between">
        <h2 className="text-xl font-semibold text-gray-900 dark:text-white">
          Tasks ({tasks.length})
        </h2>
        <button
          onClick={() => {
            setEditingTask(null);
            setShowForm(!showForm);
          }}
          className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors font-medium text-sm"
        >
          {showForm ? "Cancel" : "+ New Task"}
        </button>
      </div>

      {/* Search and filter bar */}
      <SearchBar
        filter={filter}
        onFilterChange={setFilter}
        taskCount={tasks.length}
      />

      {/* Create/Edit form */}
      {showForm && (
        <div className="bg-white dark:bg-gray-800 rounded-lg shadow-sm p-6 border border-gray-200 dark:border-gray-700">
          <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">
            {editingTask ? "Edit Task" : "Create New Task"}
          </h3>
          <TaskForm
            task={editingTask}
            onSubmit={editingTask ? (data) => updateTask(editingTask.taskId, data) : handleCreate}
            onCancel={() => {
              setShowForm(false);
              setEditingTask(null);
            }}
          />
        </div>
      )}

      {/* Task list */}
      {tasks.length === 0 ? (
        <div className="text-center py-12 bg-white dark:bg-gray-800 rounded-lg border border-gray-200 dark:border-gray-700">
          <p className="text-gray-500 dark:text-gray-400">
            No tasks found. Create your first task!
          </p>
        </div>
      ) : (
        <div className="space-y-2">
          {/* BUG: Missing 'key' prop on TaskItem!
               React requires a unique key for each element in a list.
               Without it, React can't properly track items and may
               cause rendering bugs, performance issues, and state corruption. */}
          {tasks.map((task) => (
            <TaskItem
              // BUG: No key={task.taskId} here!
              task={task}
              onStatusChange={handleStatusChange}
              onDelete={handleDelete}
              onEdit={handleEdit}
            />
          ))}
        </div>
      )}

      {/* Delete confirmation - BUG: confirmDelete state is never used to show a modal */}
      {confirmDelete && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
          <div className="bg-white dark:bg-gray-800 rounded-lg p-6 max-w-sm">
            <p className="text-gray-900 dark:text-white mb-4">
              Delete this task? This action cannot be undone.
            </p>
            <div className="flex gap-3 justify-end">
              <button
                onClick={() => setConfirmDelete(null)}
                className="px-4 py-2 border border-gray-300 rounded-lg"
              >
                Cancel
              </button>
              <button
                onClick={() => {
                  deleteTask(confirmDelete);
                  setConfirmDelete(null);
                }}
                className="px-4 py-2 bg-red-600 text-white rounded-lg"
              >
                Delete
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
