/**
 * =============================================================================
 * DataBridgeAI — API Endpoints
 * =============================================================================
 *
 * Purpose: Centralized dictionary of all API endpoints.
 * Prevents typos and makes URL restructuring easier.
 * =============================================================================
 */

export const API_ENDPOINTS = {
  // Auth
  LOGIN: "/api/auth/login",
  LOGOUT: "/api/auth/logout",
  REFRESH_TOKEN: "/api/auth/refresh",
  ME: "/api/auth/me",


  // Dashboard
  DASHBOARD_STATS: "/api/dashboard/stats",
  
  // Chat (AI Service)
  CHAT_SESSIONS: "/api/chat/sessions",
  CHAT_MESSAGE: "/api/chat/message",
} as const;
