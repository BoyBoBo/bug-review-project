// ============================================================
// Core type definitions for Task Manager Pro
// ============================================================

export interface User {
  id: string;
  username: string;
  email: string;
  role: "admin" | "user" | "viewer";
  avatarUrl?: string;
}

// BUG: Inconsistent naming - uses 'taskId' instead of 'id'
// Other types use 'id', but Task uses 'taskId' for the same concept
export interface Task {
  taskId: string;
  title: string;
  description: string;
  status: TaskStatus;
  priority: TaskPriority;
  assigneeId: string;
  createdAt: string;
  updatedAt: string;
  tags: string[];
}

export type TaskStatus = "todo" | "in_progress" | "review" | "done";
export type TaskPriority = "low" | "medium" | "high" | "critical";

// BUG: Inconsistent date type - uses string instead of Date,
// but the rest of the codebase uses Date objects
export interface TaskComment {
  id: string;
  taskId: string;
  authorId: string;
  content: string;
  createdAt: Date; // Different from Task which uses string
}

export interface AuthToken {
  token: string;
  user: User;
  expiresAt: number;
}

export interface ApiResponse<T> {
  success: boolean;
  data?: T;
  error?: string;
  message?: string;
}

export interface TaskFilter {
  status?: TaskStatus;
  priority?: TaskPriority;
  assignee?: string;
  search?: string;
  sortBy?: "title" | "createdAt" | "priority" | "status";
  sortOrder?: "asc" | "desc";
}

// Re-export for convenience
export type { User as UserType, Task as TaskType };
