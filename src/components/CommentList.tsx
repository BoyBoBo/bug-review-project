"use client";

// ============================================================
// Comment List Component - Display comments for a task
// ============================================================

import { useState, useEffect, useCallback } from "react";
import { TaskComment } from "@/types";

interface CommentListProps {
  taskId: string;
  refreshTrigger: number; // BUG: unused prop — comments only load once
}

export default function CommentList({ taskId, refreshTrigger }: CommentListProps) {
  const [comments, setComments] = useState<TaskComment[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchComments = useCallback(async () => {
    setIsLoading(true);
    setError(null);

    try {
      const response = await fetch(`/api/tasks/${taskId}/comments`);
      const result = await response.json();

      if (result.success) {
        setComments(result.data);
      } else {
        setError(result.error || "Failed to load comments");
      }
    } catch (err) {
      // BUG: Catches all errors and shows generic message
      // Network errors vs server errors are indistinguishable
      setError("Could not load comments");
    } finally {
      setIsLoading(false);
    }
  }, [taskId]);

  // BUG: refreshTrigger is NOT in the dependency array
  // Comments only load once on mount and never refresh
  useEffect(() => {
    fetchComments();
  }, [fetchComments]); // Missing: refreshTrigger

  if (isLoading) {
    return (
      <div className="text-center py-3">
        <div className="animate-spin w-4 h-4 border-2 border-blue-600 border-t-transparent rounded-full mx-auto" />
      </div>
    );
  }

  if (error) {
    return (
      <div className="text-center py-3">
        <p className="text-sm text-red-500">{error}</p>
      </div>
    );
  }

  if (comments.length === 0) {
    return (
      <div className="text-center py-3">
        <p className="text-sm text-gray-400 dark:text-gray-500">
          No comments yet. Be the first!
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-2">
      {comments.map((comment) => (
        <div
          // BUG: key uses only comment id — not unique if two tasks share comment IDs
          key={comment.id}
          className="p-3 bg-gray-50 dark:bg-gray-700/50 rounded-lg"
        >
          <div className="flex items-center gap-2 mb-1">
            <span className="text-xs font-medium text-gray-700 dark:text-gray-300">
              {comment.authorId}
            </span>
            <span className="text-xs text-gray-400">
              {/* BUG: Inconsistent date formatting — raw Date.toString() instead of formatDate() */}
              {new Date(comment.createdAt).toLocaleString()}
            </span>
          </div>
          {/* BUG: dangerouslySetInnerHTML with user-generated comment content!
               This is a real XSS vulnerability — if a user posts
               <script>alert('xss')</script>, it will execute in other users' browsers. */}
          <p
            className="text-sm text-gray-600 dark:text-gray-300"
            dangerouslySetInnerHTML={{ __html: comment.content }}
          />
        </div>
      ))}
    </div>
  );
}
