/**
 * =============================================================================
 * DataBridgeAI — Hash Utility
 * =============================================================================
 *
 * Purpose: Handles secure password hashing using bcrypt.
 * =============================================================================
 */

import bcrypt from 'bcryptjs';

const SALT_ROUNDS = 12;

/**
 * Hashes a plaintext password
 * @param {string} plaintext
 * @returns {Promise<string>} Hashed password
 */
export const hashPassword = async (plaintext) => {
  const salt = await bcrypt.genSalt(SALT_ROUNDS);
  return bcrypt.hash(plaintext, salt);
};

/**
 * Compares a plaintext password against a hash
 * @param {string} plaintext
 * @param {string} hash
 * @returns {Promise<boolean>} True if match
 */
export const comparePassword = async (plaintext, hash) => {
  return bcrypt.compare(plaintext, hash);
};
