/**
 * =============================================================================
 * DataBridgeAI — Authentication Middleware
 * =============================================================================
 *
 * Purpose: Verifies the JWT Access Token in the Authorization header.
 * Attaches the authenticated user to `req.user`.
 * =============================================================================
 */

import { verifyAccessToken } from '../utils/jwt.js';
import { AuthenticationError } from '../errors/index.js';
import { prisma } from '../database/client.js';
import { asyncHandler } from '../utils/asyncHandler.js';

export const authenticate = asyncHandler(async (req, res, next) => {
  let token;

  // 1. Extract token from cookie
  if (req.cookies && req.cookies.accessToken) {
    token = req.cookies.accessToken;
  }

  // 2. Fallback to Authorization header
  if (!token && req.headers.authorization && req.headers.authorization.startsWith('Bearer ')) {
    token = req.headers.authorization.split(' ')[1];
  }

  if (!token) {
    throw new AuthenticationError('You are not logged in. Please provide a valid token.');
  }

  try {
    // 2. Verify token
    const decoded = verifyAccessToken(token);

    // 3. Check if user still exists
    const user = await prisma.user.findUnique({
      where: { id: decoded.userId }
    });

    if (!user) {
      throw new AuthenticationError('The user belonging to this token no longer exists.');
    }

    if (!user.isActive) {
      throw new AuthenticationError('Your account has been deactivated.');
    }

    // 4. Attach user to request
    req.user = user;

    next();
  } catch (error) {
    // Let global error handler format the JWT error
    next(error);
  }
});
