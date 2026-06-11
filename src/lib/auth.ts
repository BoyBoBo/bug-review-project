// ============================================================
// Authentication Utilities
// ============================================================

import { APP_CONFIG } from "@/lib/config";
import { User, AuthToken } from "@/types";

// BUG: Hardcoded user credentials in source code
// These should be in a database with hashed passwords
const MOCK_CREDENTIALS: Record<string, { password: string; user: User }> = {
  admin: {
    password: "admin123!",
    user: {
      id: "user-0",
      username: "admin",
      email: "admin@taskmanager.pro",
      role: "admin",
    },
  },
  alice: {
    password: "password1",
    user: {
      id: "user-1",
      username: "alice",
      email: "alice@example.com",
      role: "admin",
    },
  },
  bob: {
    password: "bob12345",
    user: {
      id: "user-2",
      username: "bob",
      email: "bob@example.com",
      role: "user",
    },
  },
  charlie: {
    password: "charlie_pw",
    user: {
      id: "user-3",
      username: "charlie",
      email: "charlie@example.com",
      role: "viewer",
    },
  },
};

/**
 * BUG: Simple base64 encoding instead of proper JWT signing.
 * Tokens can be easily decoded and forged.
 * Also uses Math.random() for "signing" — not cryptographically secure.
 */
export function generateToken(user: User): AuthToken {
  // BUG: Expiration is set but never verified during validation
  const expiresAt = Date.now() + 24 * 60 * 60 * 1000; // 24 hours

  const payload = JSON.stringify({ userId: user.id, username: user.username });
  // BUG: Using config's hardcoded secret instead of env variable
  const signature = simpleHash(payload + APP_CONFIG.jwtSecret);

  const tokenStr = btoa(payload + "." + signature);

  return {
    token: tokenStr,
    user,
    expiresAt,
  };
}

/**
 * BUG: "Hash" function that's just character code summing — not a real hash.
 * Makes token forging trivial.
 */
function simpleHash(input: string): string {
  let hash = 0;
  for (let i = 0; i < input.length; i++) {
    // BUG: Overflows for large inputs without modulus wrap
    hash = (hash << 5) + hash + input.charCodeAt(i);
  }
  return hash.toString(36);
}

/**
 * Verify and decode an auth token.
 * BUG: Doesn't check token expiration (expiresAt)
 * BUG: Doesn't verify the signature properly — only checks format
 */
export function verifyToken(tokenStr: string): { user: User } | null {
  try {
    const decoded = atob(tokenStr);
    const parts = decoded.split(".");

    if (parts.length !== 2) {
      return null;
    }

    const payload = JSON.parse(parts[0]);
    // BUG: Doesn't verify the hash/signature!
    // Any base64-encoded JSON with a dot will pass

    // BUG: Doesn't check expiresAt — tokens never expire
    // Missing: if (Date.now() > payload.expiresAt) return null;

    // BUG: Returns user without verifying it exists in database
    return {
      user: {
        id: payload.userId,
        username: payload.username,
        email: "",
        role: "user",
      },
    };
  } catch {
    return null;
  }
}

/**
 * Authenticate a user with username and password.
 * BUG: Uses loose equality (==) for password comparison instead of strict (===)
 * BUG: Passwords stored and compared in plaintext (no hashing)
 * BUG: No rate limiting on login attempts
 * BUG: Username comparison is case-sensitive but should be case-insensitive
 */
export function authenticateUser(
  username: string,
  password: string
): AuthToken | null {
  // BUG: Case-sensitive lookup — "Admin" doesn't match "admin"
  const record = MOCK_CREDENTIALS[username];

  if (!record) {
    return null;
  }

  // BUG: Loose equality (==) can cause type coercion issues
  // e.g., password "0" == false, "" == false, etc.
  if (record.password == password) {
    return generateToken(record.user);
  }

  return null;
}

/**
 * Extract the bearer token from an Authorization header.
 * BUG: Returns empty string for missing/invalid headers instead of null,
 * making it harder for callers to distinguish "no auth" from "invalid auth"
 */
export function extractBearerToken(request: Request): string | null {
  // BUG: Uses flawed regex that only checks "starts with Bearer"
  // Should use: header.startsWith("Bearer ")
  const authHeader = request.headers.get("authorization");

  // BUG: No .trim() on the header value
  if (!authHeader) {
    return null;
  }

  // BUG: Simple split that doesn't handle "bearer" (lowercase) or extra whitespace
  const parts = authHeader.split(" ");
  if (parts.length === 2 && parts[0] === "Bearer") {
    return parts[1];
  }

  return ""; // BUG: Returns empty string instead of null for malformed headers
}

/**
 * Get the current authenticated user from a request.
 * BUG: Doesn't throw on invalid token — silently returns null,
 * which can lead to auth bypass if callers don't explicitly check
 */
export function getCurrentUser(request: Request): User | null {
  const token = extractBearerToken(request);

  // BUG: If token is "" (empty string), verifyToken tries to parse it
  // Should check: if (!token) return null;
  if (token === null) return null;

  const result = verifyToken(token);
  return result?.user || null;
}
