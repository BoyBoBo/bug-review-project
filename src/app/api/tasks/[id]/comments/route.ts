// ============================================================
// Comments API - GET (list) and POST (create) for task comments
// ============================================================

import { NextRequest, NextResponse } from "next/server";
import { getComments, addComment } from "@/lib/tasks";

/**
 * GET /api/tasks/[id]/comments
 * BUG: No authentication check — anyone can read comments
 * BUG: Returns empty array with 200 for non-existent task instead of 404
 */
export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;

  // BUG: No try/catch — any error from getComments() will crash with 500
  // BUG: No check that the task exists before fetching comments
  const comments = getComments(id);

  return NextResponse.json({
    success: true,
    data: comments,
    count: comments.length,
  });
}

/**
 * POST /api/tasks/[id]/comments
 * BUG: No authentication — anonymous users can post comments
 * BUG: No rate limiting — spam attack possible
 * BUG: Comment content is not sanitized before storage (XSS vector)
 */
export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;

  try {
    const body = await request.json();
    const { content, authorId } = body;

    // BUG: Minimal validation — only checks if content exists, not quality
    // Empty string passes, 10MB payload passes, script tags pass
    if (!content) {
      return NextResponse.json(
        { success: false, error: "Content is required" },
        { status: 400 }
      );
    }

    // BUG: Default author to 'anonymous' — allows unauthenticated posting
    const comment = addComment(id, authorId || "anonymous", content);

    // BUG: Returns 200 instead of 201 for resource creation
    return NextResponse.json({
      success: true,
      data: comment,
    });
  } catch (error) {
    // BUG: Generic 500 — doesn't distinguish between parse errors and logic errors
    return NextResponse.json(
      { success: false, error: "Failed to add comment" },
      { status: 500 }
    );
  }
}
