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

const accessCookieOptions = {
  httpOnly: true,
  secure: config.isProduction,
  sameSite: 'lax',
  maxAge: 15 * 60 * 1000, // 15 minutes
  path: '/',
};

const refreshCookieOptions = {
  httpOnly: true,
  secure: config.isProduction,
  sameSite: 'lax',
  maxAge: 7 * 24 * 60 * 60 * 1000, // 7 days
  path: '/',
};

export const authController = {
  signup: asyncHandler(async (req, res) => {
    if (!req.tenant) {
      return res.status(400).json({ error: 'Tenant context is missing. Please sign up through a valid tenant subdomain.' });
    }

    const { name, email, password } = req.body;
    const result = await authService.register({ name, email, password, tenantId: req.tenant.id });

    res.cookie('accessToken', result.accessToken, accessCookieOptions);
    res.cookie('refreshToken', result.refreshToken, refreshCookieOptions);

    result.user.encryptedPassword = undefined;

    res.status(201).json(successResponse('Signup successful', {
      user: result.user,
    }));
  }),

  login: asyncHandler(async (req, res) => {
    const result = await authService.login(req.body);

    res.cookie('accessToken', result.accessToken, accessCookieOptions);
    res.cookie('refreshToken', result.refreshToken, refreshCookieOptions);

    result.user.encryptedPassword = undefined;

    res.status(200).json(successResponse('Login successful', {
      user: result.user,
    }));
  }),

  logout: asyncHandler(async (req, res) => {
    const clearOptions = { httpOnly: true, secure: config.isProduction, sameSite: 'lax', path: '/' };
    res.cookie('accessToken', '', { ...clearOptions, expires: new Date(0) });
    res.cookie('refreshToken', '', { ...clearOptions, expires: new Date(0) });

    res.status(200).json(successResponse('Logout successful'));
  }),

  refresh: asyncHandler(async (req, res) => {
    const token = req.cookies.refreshToken;
    const result = await authService.refreshToken(token);

    res.cookie('accessToken', result.accessToken, accessCookieOptions);

    res.status(200).json(successResponse('Token refreshed'));
  }),

  getMe: asyncHandler(async (req, res) => {
    const user = { ...req.user };
    user.encryptedPassword = undefined;

    let role = req.userRole || 'UNKNOWN';
    if (user.isPlatformAdmin) {
      role = 'PLATFORM_ADMIN';
    }

    res.status(200).json(successResponse('Current user retrieved', {
      user,
      tenant: req.tenant,
      role,
    }));
  }),

  changePassword: asyncHandler(async (req, res) => {
    const { oldPassword, newPassword } = req.body;
    await authService.changePassword(req.user.id, oldPassword, newPassword);
    res.status(200).json(successResponse('Password updated successfully'));
  }),
};
