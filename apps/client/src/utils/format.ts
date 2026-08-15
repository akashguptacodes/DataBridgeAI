/**
 * =============================================================================
 * DataBridgeAI — Formatting Utilities
 * =============================================================================
 *
 * Purpose: Pure formatting functions for dates, currencies, and numbers.
 * Uses the Intl API for locale-aware formatting.
 *
 * Why this file exists:
 *   Consistent formatting across the app prevents UX inconsistencies
 *   (e.g., dates displayed differently on different pages).
 * =============================================================================
 */

/**
 * Formats an ISO 8601 date string into a human-readable format.
 *
 * @param date - ISO date string or Date object
 * @param options - Intl.DateTimeFormat options (defaults to "Jan 15, 2024")
 * @returns Formatted date string
 *
 * @example
 * formatDate("2024-01-15T10:30:00Z") // "Jan 15, 2024"
 * formatDate("2024-01-15T10:30:00Z", { dateStyle: "full" }) // "Monday, January 15, 2024"
 */
export function formatDate(
  date: string | Date,
  options: Intl.DateTimeFormatOptions = {
    month: "short",
    day: "numeric",
    year: "numeric",
  }
): string {
  const dateObj = typeof date === "string" ? new Date(date) : date;

  if (isNaN(dateObj.getTime())) {
    return "Invalid date";
  }

  return new Intl.DateTimeFormat("en-US", options).format(dateObj);
}

/**
 * Formats a number as currency.
 *
 * @param amount - Numeric amount
 * @param currency - ISO 4217 currency code (default: "USD")
 * @returns Formatted currency string
 *
 * @example
 * formatCurrency(1234.56) // "$1,234.56"
 * formatCurrency(1234.56, "EUR") // "€1,234.56"
 */
export function formatCurrency(
  amount: number,
  currency: string = "USD"
): string {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency,
  }).format(amount);
}
