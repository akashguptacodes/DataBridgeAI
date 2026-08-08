/**
 * =============================================================================
 * DataBridgeAI — Date Utility
 * =============================================================================
 *
 * Purpose: Helpers for date manipulation without heavy libraries like Moment.js.
 * =============================================================================
 */

/**
 * Checks if a given date is in the past.
 * @param {Date|string} date
 * @returns {boolean}
 */
export const isPast = (date) => {
  return new Date(date).getTime() < Date.now();
};

/**
 * Returns a date 'x' days from now.
 * @param {number} days 
 * @returns {Date}
 */
export const addDays = (days) => {
  const date = new Date();
  date.setDate(date.getDate() + days);
  return date;
};

/**
 * Returns a standard ISO timestamp.
 * @returns {string}
 */
export const now = () => {
  return new Date().toISOString();
};
