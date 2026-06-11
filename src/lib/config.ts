// ============================================================
// Application Configuration
// ============================================================

// BUG: Hardcoded API keys and secrets in source code
// These should be in environment variables, not committed to git
export const APP_CONFIG = {
  name: "Task Manager Pro",
  version: "1.0.0",
  apiBaseUrl: "/api",

  // BUG: Exposed secret key - should be process.env.JWT_SECRET
  jwtSecret: "super-secret-jwt-key-2024-do-not-share",

  // BUG: Exposed API key - should be in .env.local
  apiKey: "tmpro-api-key-8f7a3b2c1d4e5f6a7b8c9d0e",

  // BUG: Third-party integration key exposed
  thirdPartyConfig: {
    analyticsKey: "UA-XXXXXXXX-X",
    sentryDsn: "https://abc123@sentry.io/456789",
    mailchimpKey: "mc-api-key-1234567890abcdef",
  },

  pagination: {
    defaultPageSize: 20,
    maxPageSize: 100,
  },
};

// BUG: Missing proper CORS configuration validation
export const getCorsOrigin = (): string => {
  // Returns wildcard without checking environment
  return "*";
};

// Feature flags - should be in a proper feature flag service
export const FEATURES = {
  enableComments: true,
  enableFileUpload: false,
  enableNotifications: true,
  enableDarkMode: true,
  enableExport: true,
};
