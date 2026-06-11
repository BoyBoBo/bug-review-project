// ============================================================
// Tasks API - GET (single), PUT (update), DELETE
// ============================================================

import { NextRequest, NextResponse } from "next/server";
import { getTaskById, updateTask, deleteTask } from "@/lib/tasks";

/**
 * GET /api/tasks/[id]
 * BUG: Returns 200 with empty body for non-existent task instead of 404
 */
export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const task = getTaskById(id);

  // BUG: No 404 handling — returns success:true with no data for missing tasks
  return NextResponse.json({
    success: true,
    data: task, // undefined if not found
  });
}

/**
 * PUT /api/tasks/[id]
 * Update an existing task.
 * BUG: Creates a new task if the given ID doesn't exist (upsert instead of update)
 * BUG: No validation of update fields
 */
export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const body = await request.json();

  // BUG: Doesn't check if the task exists — updateTask will create a phantom object
  // Should return 404 if task doesn't exist

  // BUG: Allows updating any field without whitelist (mass assignment vulnerability)
  // Fields like taskId or createdAt should not be mutable
  const updated = updateTask(id, {
    title: body.title,
    description: body.description,
    status: body.status,
    priority: body.priority,
    assigneeId: body.assigneeId,
    tags: body.tags,
  });

  return NextResponse.json({
    success: true,
    data: updated,
    message: "Task updated successfully",
  });
}

/**
 * DELETE /api/tasks/[id]
 * BUG: Always returns success even if task didn't exist
 * BUG: No authorization check
 */
export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;

  // BUG: Doesn't check if task exists before deleting — silently succeeds for invalid IDs
  deleteTask(id);

  return NextResponse.json({
    success: true,
    message: "Task deleted successfully",
  });
}
