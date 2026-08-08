/**
 * =============================================================================
 * DataBridgeAI — JWT Utility
 * =============================================================================
 *
 * Purpose: Generates and verifies JSON Web Tokens (Access and Refresh).
 * Uses robust secrets and specific expiration times.
 * =============================================================================
 */

import jwt from 'jsonwebtoken';
import { config } from '../config/env.js';

/**
 * Generate an Access Token (Short-lived, e.g. 15m)
 * @param {Object} payload - Data to encode (e.g. userId)
 * @returns {string} Signed JWT
 */
export const generateAccessToken = (payload) => {
  return jwt.sign(payload, config.jwtSecret, {
    expiresIn: config.accessTokenExpiresIn,
  });
};

/**
 * Generate a Refresh Token (Long-lived, e.g. 7d)
 * @param {Object} payload - Data to encode
 * @returns {string} Signed JWT
 */
export const generateRefreshToken = (payload) => {
  return jwt.sign(payload, config.jwtRefreshSecret, {
    expiresIn: config.refreshTokenExpiresIn,
  });
};

/**
 * Verify an Access Token
 * @param {string} token
 * @returns {Object} Decoded payload
 */
export const verifyAccessToken = (token) => {
  return jwt.verify(token, config.jwtSecret);
};

/**
 * Verify a Refresh Token
 * @param {string} token
 * @returns {Object} Decoded payload
 */
export const verifyRefreshToken = (token) => {
  return jwt.verify(token, config.jwtRefreshSecret);
};
