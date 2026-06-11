// ============================================================
// Auth API - POST /api/auth/login
// ============================================================

import { NextRequest, NextResponse } from "next/server";
import { authenticateUser } from "@/lib/auth";
import { User } from "@/types";

/**
 * POST /api/auth/login
 * BUG: No rate limiting — brute force attacks possible
 * BUG: Returns specific error messages that enable user enumeration
 * BUG: No CSRF protection on the login endpoint
 */
export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { username, password } = body;

    // BUG: No input validation before processing
    // Empty strings, missing fields, etc. all pass through

    // BUG: Detailed error reveals whether username exists (enumeration)
    if (!username) {
      return NextResponse.json(
        { success: false, error: "Username is required" },
        { status: 400 }
      );
    }

    // BUG: Separate error for password reveals username exists
    if (!password) {
      return NextResponse.json(
        { success: false, error: "Password is required" },
        { status: 400 }
      );
    }

    const authToken = authenticateUser(username, password);

    if (!authToken) {
      // BUG: Generic message but timing is different for existing vs non-existing users
      // due to the lookup timing difference in authenticateUser
      return NextResponse.json(
        { success: false, error: "Invalid username or password" },
        { status: 401 }
      );
    }

    // BUG: Returns the full user object including internal fields
    // BUG: Token sent in response body only — no httpOnly cookie set
    const response = NextResponse.json({
      success: true,
      data: {
        token: authToken.token,
        user: authToken.user,
        expiresAt: authToken.expiresAt, // BUG: Exposing internal timestamp
      },
    });

    // BUG: Would be better to set an httpOnly cookie here
    // response.cookies.set('token', authToken.token, { httpOnly: true, secure: true });

    return response;
  } catch (error) {
    return NextResponse.json(
      { success: false, error: "Login failed" },
      { status: 500 }
    );
  }
}
