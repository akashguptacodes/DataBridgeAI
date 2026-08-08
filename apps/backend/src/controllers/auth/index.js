/**
 * =============================================================================
 * DataBridgeAI — Auth Controller
 * =============================================================================
 *
 * Purpose: Handles HTTP req/res lifecycle for Auth.
 * Manages secure cookies.
 * =============================================================================
 */

import { authService } from '../../services/auth/index.js';
import { successResponse } from '../../utils/response.js';
import { asyncHandler } from '../../utils/asyncHandler.js';
import { config } from '../../config/env.js';

// Cookie options for the Refresh Token
const cookieOptions = {
  httpOnly: true, // Prevents XSS attacks (JS cannot access)
  secure: config.isProduction, // HTTPS only in production
  sameSite: 'lax', // CSRF protection
  maxAge: 7 * 24 * 60 * 60 * 1000, // 7 days
};

export const authController = {
  signup: asyncHandler(async (req, res) => {
    const result = await authService.register(req.body);

    // Set refresh token in cookie
    res.cookie('refreshToken', result.refreshToken, cookieOptions);

    // Remove sensitive data before sending
    result.user.encryptedPassword = undefined;

    res.status(201).json(successResponse('Signup successful', {
      user: result.user,
      tenant: result.tenant,
      accessToken: result.accessToken,
    }));
  }),

  login: asyncHandler(async (req, res) => {
    const result = await authService.login(req.body);

    res.cookie('refreshToken', result.refreshToken, cookieOptions);
    result.user.encryptedPassword = undefined;

    res.status(200).json(successResponse('Login successful', {
      user: result.user,
      accessToken: result.accessToken,
    }));
  }),

  logout: asyncHandler(async (req, res) => {
    res.cookie('refreshToken', 'none', {
      ...cookieOptions,
      expires: new Date(Date.now() + 10 * 1000), // Expire in 10s
    });
    
    res.status(200).json(successResponse('Logout successful'));
  }),

  refresh: asyncHandler(async (req, res) => {
    // Read from cookies
    const token = req.cookies.refreshToken;
    const result = await authService.refreshToken(token);

    res.status(200).json(successResponse('Token refreshed', {
      accessToken: result.accessToken,
    }));
  }),

  getMe: asyncHandler(async (req, res) => {
    // req.user is attached by the authenticate middleware
    // req.tenant is attached by the resolveTenant middleware
    const user = { ...req.user };
    user.encryptedPassword = undefined;

    res.status(200).json(successResponse('Current user retrieved', {
      user,
      tenant: req.tenant,
      role: req.userRole || 'UNKNOWN',
    }));
  }),

  changePassword: asyncHandler(async (req, res) => {
    const { oldPassword, newPassword } = req.body;
    await authService.changePassword(req.user.id, oldPassword, newPassword);
    res.status(200).json(successResponse('Password updated successfully'));
  }),
};
