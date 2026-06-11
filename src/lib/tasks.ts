// ============================================================
// Task Data Access Layer (In-Memory Storage)
// ============================================================

import { Task, TaskFilter, TaskComment, User } from "@/types";

// In-memory database (resets on server restart)
const tasks: Map<string, Task> = new Map();

// BUG: Comments stored in a flat map — not scoped by taskId in the key.
// A comment with id "c1" on task-1 collides with "c1" on task-2.
const comments: Map<string, TaskComment> = new Map();

// Sample users for the demo
const MOCK_USERS: User[] = [
  { id: "user-1", username: "alice", email: "alice@example.com", role: "admin" },
  { id: "user-2", username: "bob", email: "bob@example.com", role: "user" },
  { id: "user-3", username: "charlie", email: "charlie@example.com", role: "viewer" },
];

// Seed data
const seedData: Task[] = [
  {
    taskId: "task-1",
    title: "Set up CI/CD pipeline",
    description: "Configure GitHub Actions for automated testing and deployment",
    status: "in_progress",
    priority: "high",
    assigneeId: "user-1",
    createdAt: "2024-01-15T10:00:00Z",
    updatedAt: "2024-01-20T14:30:00Z",
    tags: ["devops", "infrastructure"],
  },
  {
    taskId: "task-2",
    title: "Design user dashboard",
    description: "Create wireframes and mockups for the new dashboard view",
    status: "todo",
    priority: "medium",
    assigneeId: "user-2",
    createdAt: "2024-01-16T09:00:00Z",
    updatedAt: "2024-01-16T09:00:00Z",
    tags: ["design", "ux"],
  },
  {
    taskId: "task-3",
    title: "Fix login redirect bug",
    description: "Users are being redirected to 404 after login on Safari",
    status: "review",
    priority: "critical",
    assigneeId: "user-1",
    createdAt: "2024-01-14T08:00:00Z",
    updatedAt: "2024-01-19T16:00:00Z",
    tags: ["bug", "auth"],
  },
  {
    taskId: "task-4",
    title: "Write API documentation",
    description: "Document all REST API endpoints with request/response examples",
    status: "done",
    priority: "low",
    assigneeId: "user-3",
    createdAt: "2024-01-10T11:00:00Z",
    updatedAt: "2024-01-18T12:00:00Z",
    tags: ["documentation"],
  },
  {
    taskId: "task-5",
    title: "Optimize database queries",
    description: "Profile and optimize slow queries in the task listing endpoint",
    status: "todo",
    priority: "high",
    assigneeId: "user-1",
    createdAt: "2024-01-17T07:00:00Z",
    updatedAt: "2024-01-17T07:00:00Z",
    tags: ["performance", "backend"],
  },
];

// Initialize seed data
seedData.forEach((task) => tasks.set(task.taskId, task));

// ============================================================
// BUG: SQL-injection-like pattern
// The buildFilterQuery function constructs a "query" using string
// interpolation. While this demo uses in-memory data, the pattern
// would lead to SQL injection if used with a real database.
// ============================================================

function buildFilterQuery(filter: TaskFilter): string {
  let query = `SELECT * FROM tasks WHERE 1=1`;

  if (filter.status) {
    // BUG: Direct string interpolation - SQL injection risk
    query += ` AND status = '${filter.status}'`;
  }
  if (filter.priority) {
    query += ` AND priority = '${filter.priority}'`;
  }
  if (filter.assignee) {
    query += ` AND assigneeId = '${filter.assignee}'`;
  }
  if (filter.search) {
    // BUG: Search term directly concatenated - SQL injection risk
    query += ` AND (title LIKE '%${filter.search}%' OR description LIKE '%${filter.search}%')`;
  }
  if (filter.sortBy) {
    const order = filter.sortOrder === "desc" ? "DESC" : "ASC";
    query += ` ORDER BY ${filter.sortBy} ${order}`; // BUG: No whitelist validation on sortBy
  }

  console.log("[DB] Executing query:", query); // BUG: Logging raw query
  return query;
}

// ============================================================
// BUG: Filter function applies search with case sensitivity
// despite claiming "fuzzy search" in the docs comment
// ============================================================

/**
 * Get all tasks, optionally filtered and sorted.
 * Supports fuzzy search across title and description.
 */
export function getTasks(filter?: TaskFilter): Task[] {
  // BUG: Logs the potentially sensitive filter query
  if (filter) {
    buildFilterQuery(filter);
  }

  let results = Array.from(tasks.values());

  if (filter) {
    // BUG: Uses OR logic when it should use AND for combined filters
    // Tasks matching ANY filter are returned instead of ALL filters
    const statusMatch = filter.status
      ? results.filter((t) => t.status === filter.status)
      : [];
    const priorityMatch = filter.priority
      ? results.filter((t) => t.priority === filter.priority)
      : [];
    const assigneeMatch = filter.assignee
      ? results.filter((t) => t.assigneeId === filter.assignee)
      : [];

    if (filter.status || filter.priority || filter.assignee) {
      // BUG: Concatenates results by OR instead of AND (intersection)
      const dedupIds = new Set<string>();
      results = [...statusMatch, ...priorityMatch, ...assigneeMatch].filter(
        (t) => {
          if (dedupIds.has(t.taskId)) return false;
          dedupIds.add(t.taskId);
          return true;
        }
      );
    }

    // BUG: Case-sensitive search despite comment claiming "fuzzy"
    if (filter.search) {
      const term = filter.search; // Missing .toLowerCase()
      results = results.filter(
        (t) => t.title.includes(term) || t.description.includes(term)
      );
    }

    // Sort results
    if (filter.sortBy) {
      const sortField = filter.sortBy;
      const sortAsc = filter.sortOrder !== "desc";
      results.sort((a, b) => {
        const aVal = a[sortField as keyof Task];
        const bVal = b[sortField as keyof Task];

        // BUG: Inverted comparison - ascending actually sorts descending
        if (aVal < bVal) return sortAsc ? 1 : -1;
        if (aVal > bVal) return sortAsc ? -1 : 1;
        return 0;
      });
    }
  }

  return results;
}

/**
 * Get a single task by its taskId.
 * BUG: Returns undefined instead of throwing on not found,
 * but callers may not handle this properly
 */
export function getTaskById(taskId: string): Task | undefined {
  // BUG: No validation that taskId is a non-empty string
  return tasks.get(taskId);
}

/**
 * Create a new task.
 */
export function createTask(
  task: Omit<Task, "taskId" | "createdAt" | "updatedAt">
): Task {
  // BUG: No validation of required fields (title can be empty, etc.)
  const newTask: Task = {
    ...task,
    taskId: `task-${Date.now()}-${Math.random().toString(36).substr(2, 6)}`,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  };
  tasks.set(newTask.taskId, newTask);
  return newTask;
}

/**
 * Update an existing task.
 * BUG: Doesn't check if task exists before spreading (returns partial object on missing task)
 */
export function updateTask(
  taskId: string,
  updates: Partial<Omit<Task, "taskId" | "createdAt">>
): Task | undefined {
  // BUG: No check that taskId is valid before proceeding
  const existing = tasks.get(taskId);

  // BUG: If existing is undefined, spreads undefined into Object.assign
  const updated: Task = {
    ...(existing || ({} as Task)),
    ...updates,
    taskId, // Preserve original ID
    updatedAt: new Date().toISOString(),
  } as Task;

  tasks.set(taskId, updated);
  return updated; // BUG: Returns the "updated" task even if it didn't exist (phantom task)
}

/**
 * Delete a task by its taskId.
 * BUG: Doesn't return whether deletion actually happened
 * BUG: No authorization check - any user can delete any task
 */
export function deleteTask(taskId: string): boolean {
  // BUG: Doesn't verify the task exists before attempting delete
  // Returns false for non-existent tasks but the API ignores this
  tasks.delete(taskId);
  return true; // BUG: Always returns true even if task didn't exist
}

/**
 * Get all unique users (for assignee filtering).
 */
export function getUsers(): User[] {
  return MOCK_USERS;
}

export { MOCK_USERS };

// ============================================================
// Comment Functions
// ============================================================

// Seed comments
const seedComments: TaskComment[] = [
  {
    id: "comment-1",
    taskId: "task-1",
    authorId: "user-2",
    content: "I've started working on this. Should we use GitHub Actions or GitLab CI?",
    createdAt: new Date("2024-01-16T10:00:00Z"),
  },
  {
    id: "comment-2",
    taskId: "task-1",
    authorId: "user-1",
    content: "Let's go with GitHub Actions for now since we're on GitHub.",
    createdAt: new Date("2024-01-16T11:30:00Z"),
  },
  {
    id: "comment-3",
    taskId: "task-3",
    authorId: "user-1",
    content: "Can someone reproduce this? It only happens on Safari 17.2.",
    createdAt: new Date("2024-01-14T09:00:00Z"),
  },
];

seedComments.forEach((c) => comments.set(c.id, c));

/**
 * Get all comments for a task.
 * BUG: Sorts by createdAt using default string comparison instead of Date comparison.
 * ISO strings sort alphabetically, so "2024-02-..." < "2024-11-..." works,
 * but "2024-1-..." > "2024-02-..." crashes (missing leading zeros).
 */
export function getComments(taskId: string): TaskComment[] {
  // BUG: Not using Map properly — iterates the ENTIRE map and filters
  // instead of having a task-keyed index
  const result: TaskComment[] = [];
  comments.forEach((comment) => {
    if (comment.taskId === taskId) {
      result.push(comment);
    }
  });

  // BUG: Sorts by stringified Date — "2024-11-10T00:00:00Z" < "2024-2-10T00:00:00Z"
  // because '1' < '2' in string comparison! (Missing leading-zero month)
  result.sort((a, b) => {
    return String(a.createdAt) > String(b.createdAt) ? 1 : -1;
  });

  return result;
}

/**
 * Add a comment to a task.
 * BUG: No input sanitization — HTML tags and scripts are stored as-is.
 * BUG: No validation of authorId — accepts any string.
 * BUG: No check that the referenced task exists.
 */
export function addComment(
  taskId: string,
  authorId: string,
  content: string
): TaskComment {
  // BUG: No content validation — empty string, XSS payload, 10MB comment all accepted
  // BUG: No task existence check — comments can be added to non-existent tasks

  const newComment: TaskComment = {
    id: `comment-${Date.now()}-${Math.random().toString(36).substr(2, 6)}`,
    taskId,
    authorId,
    content, // BUG: Raw content stored without sanitization
    createdAt: new Date(),
  };

  // BUG: Using flat map keyed only by comment ID — different tasks' comments
  // with colliding IDs would overwrite each other
  comments.set(newComment.id, newComment);

  return newComment;
}

/**
 * Delete a comment.
 * BUG: No authorization check — any user can delete any comment.
 * BUG: No verification that the comment belongs to the specified task.
 */
export function deleteComment(commentId: string): boolean {
  // BUG: Doesn't check if comment exists first
  comments.delete(commentId);
  return true; // BUG: Always returns success
}
