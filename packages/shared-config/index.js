// =============================================================================
// DataBridgeAI — Shared Configuration
// =============================================================================
//
// Purpose:
//   Centralized environment configuration loader that provides a validated,
//   typed configuration object to both frontend and backend applications.
//
// Why this file exists:
//   Both the frontend and backend need access to shared configuration values
//   (API URLs, feature flags, environment name). Duplicating config loading
//   logic leads to inconsistencies. This package provides a single loader
//   that both apps import.
//
// Usage:
//   const { getConfig } = require('@databridgeai/shared-config');
//   const config = getConfig();
//   console.log(config.backendUrl);
//
// =============================================================================

/**
 * @typedef {Object} SharedConfig
 * @property {string} environment - Current environment (development, staging, production)
 * @property {string} frontendUrl - Frontend application URL
 * @property {string} backendUrl - Backend API URL
 * @property {string} aiServiceUrl - Python AI service URL
 * @property {string} baseDomain - Base domain for multi-tenant subdomains
 * @property {string} logLevel - Logging level (debug, info, warn, error)
 */

/**
 * Loads and returns the shared configuration from environment variables.
 * Falls back to sensible defaults for development.
 *
 * @returns {SharedConfig} The shared configuration object.
 */
function getConfig() {
  return Object.freeze({
    environment: process.env.NODE_ENV || 'development',
    frontendUrl: process.env.FRONTEND_URL || 'http://localhost:3000',
    backendUrl: process.env.BACKEND_URL || 'http://localhost:4000',
    aiServiceUrl: process.env.AI_SERVICE_URL || 'http://localhost:8000',
    baseDomain: process.env.BASE_DOMAIN || 'localhost',
    logLevel: process.env.LOG_LEVEL || 'debug',
  });
}

module.exports = { getConfig };
