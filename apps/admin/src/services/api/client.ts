/**
 * =============================================================================
 * DataBridgeAI — API Architecture
 * =============================================================================
 *
 * Purpose: Defines the centralized API client using Axios.
 * All backend communication must go through this instance.
 *
 * Features:
 *   - Base URL configuration from environment
 *   - Request interceptors for Auth (JWT) and Tenant headers
 *   - Response interceptors for global error handling (e.g., 401 redirects)
 *
 * Note: This is an architectural placeholder. Real implementation happens
 * during the backend integration phase.
 * =============================================================================
 */

import axios from "axios";
import { env } from "@/lib/env";

/**
 * Singleton Axios instance for API communication.
 */
export const apiClient = axios.create({
  baseURL: env.apiUrl,
  timeout: 10000,
  headers: {
    "Content-Type": "application/json",
  },
});

/**
 * Request Interceptor
 * Injects Auth tokens and Tenant identifiers before the request leaves.
 */
apiClient.interceptors.request.use(
  (config) => {
    // TODO: Inject Authorization header (Bearer token)
    // const token = getAuthToken();
    // if (token) config.headers.Authorization = `Bearer ${token}`;

    // TODO: Inject Tenant ID header
    // const tenantId = getTenantId();
    // if (tenantId) config.headers["x-tenant-id"] = tenantId;

    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

/**
 * Response Interceptor
 * Handles global API errors (e.g., redirect to login on 401).
 */
apiClient.interceptors.response.use(
  (response) => {
    // Standardize response extraction if backend uses envelope pattern
    return response.data;
  },
  (error) => {
    // Global error handling
    if (error.response) {
      const { status } = error.response;
      
      if (status === 401) {
        // TODO: Handle unauthorized (clear session, redirect)
        console.warn("Unauthorized API call. Redirecting to login...");
      } else if (status === 403) {
        // TODO: Handle forbidden
      }
    }
    
    return Promise.reject(error);
  }
);
