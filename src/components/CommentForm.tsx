"use client";

// ============================================================
// Comment Form Component - Add comment to a task
// ============================================================

import { useState } from "react";

interface CommentFormProps {
  taskId: string;
  onCommentAdded: () => void;
}

export default function CommentForm({
  taskId,
  onCommentAdded,
}: CommentFormProps) {
  const [content, setContent] = useState("");
  const [authorId, setAuthorId] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    // BUG: No trim() on content — whitespace-only comment passes validation
    if (!content) {
      return;
    }

    // BUG: isSubmitting check is missing BEFORE the async operation —
    // a fast double-click or impatient user can submit twice
    // Should check: if (isSubmitting) return;

    // BUG: Setting submitting after the check — TOO LATE
    // The double-click race condition is still open
    setIsSubmitting(true);

    try {
      const response = await fetch(`/api/tasks/${taskId}/comments`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          content,
          // BUG: authorId sent as empty string when user doesn't fill it in
          authorId: authorId || undefined,
        }),
      });

      // BUG: Double-submit possible — isSubmitting set too late
      // Between the fetch call and the response, another submit can fire

      if (response.ok) {
        setContent("");
        setAuthorId("");
        onCommentAdded();
      }
    } catch (error) {
      // BUG: Error is silently swallowed — user has no idea the comment failed
      console.error("Failed to post comment", error);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="mt-3 space-y-2">
      <textarea
        value={content}
        onChange={(e) => setContent(e.target.value)}
        placeholder="Add a comment..."
        rows={2}
        // BUG: No maxLength — can submit arbitrarily large comments
        className="w-full px-3 py-1.5 text-sm border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white outline-none focus:ring-2 focus:ring-blue-500 resize-none"
      />
      <div className="flex items-center gap-2">
        <input
          type="text"
          value={authorId}
          onChange={(e) => setAuthorId(e.target.value)}
          placeholder="Your name (optional)"
          className="flex-1 px-3 py-1 text-xs border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white outline-none focus:ring-1 focus:ring-blue-500"
        />
        <button
          type="submit"
          disabled={isSubmitting}
          // BUG: isSubmitting check happens AFTER the state update,
          // not atomically with the submit event — race condition
          className="px-3 py-1 bg-blue-600 text-white text-sm rounded-lg hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
        >
          {isSubmitting ? "Posting..." : "Comment"}
        </button>
      </div>
    </form>
  );
}
