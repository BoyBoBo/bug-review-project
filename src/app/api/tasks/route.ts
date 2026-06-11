// ============================================================
// Tasks API - GET (list) and POST (create)
// ============================================================

import { NextRequest, NextResponse } from "next/server";
import { getTasks, createTask } from "@/lib/tasks";
import { APP_CONFIG } from "@/lib/config";

/**
 * GET /api/tasks
 * List all tasks with optional filtering.
 * BUG: Error response returns 200 status with error body
 */
export async function GET(request: NextRequest) {
  try {
    const { searchParams } = request.nextUrl;

    // Build filter from query params
    const filter = {
      status: searchParams.get("status") as any,
      priority: searchParams.get("priority") as any,
      assignee: searchParams.get("assignee") || undefined,
      search: searchParams.get("search") || undefined,
      sortBy: (searchParams.get("sortBy") as any) || undefined,
      sortOrder: (searchParams.get("sortOrder") as any) || undefined,
    };

    // BUG: No rate limiting on this endpoint
    const tasks = getTasks(filter);

    return NextResponse.json({
      success: true,
      data: tasks,
      count: tasks.length,
    });
  } catch (error) {
    // BUG: Returns 200 status even on errors
    // Should return 500 Internal Server Error
    return NextResponse.json({
      success: false,
      error: "Failed to fetch tasks",
      // BUG: Exposes internal error details to client
      details: error instanceof Error ? error.message : String(error),
    });
  }
}

/**
 * POST /api/tasks
 * Create a new task.
 * BUG: No input validation on required fields
 * BUG: No authentication/authorization check
 */
export async function POST(request: NextRequest) {
  try {
    const body = await request.json();

    // BUG: No validation - accepts empty title, missing fields, etc.
    // Should validate: title required, priority must be valid enum, etc.

    // BUG: Directly spreads user input into the object (mass assignment)
    const task = createTask({
      title: body.title,       // Can be empty string
      description: body.description, // Can be undefined
      status: body.status || "todo",
      priority: body.priority, // No default, can be undefined
      assigneeId: body.assigneeId, // Can be non-existent user
      tags: body.tags || [],   // Can be any array of anything
    });

    // BUG: Uses 200 instead of 201 Created for resource creation
    return NextResponse.json({
      success: true,
      data: task,
      message: "Task created successfully",
    });
  } catch (error) {
    // BUG: Error returns 200 — same issue as GET
    return NextResponse.json({
      success: false,
      error: "Failed to create task",
    });
  }
}
