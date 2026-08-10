/**
 * =============================================================================
 * DataBridgeAI — Helper Utilities
 * =============================================================================
 *
 * Purpose: Generic, reusable helper functions that don't belong to any
 * specific domain. These are pure, stateless, and side-effect-free.
 * =============================================================================
 */

/**
 * Creates a debounced version of a function that delays execution until
 * after the specified wait period has elapsed since the last invocation.
 *
 * @param fn - Function to debounce
 * @param delay - Delay in milliseconds
 * @returns Debounced function with a cancel method
 *
 * @example
 * const debouncedSearch = debounce((query: string) => search(query), 300);
 * inputElement.addEventListener("input", (e) => debouncedSearch(e.target.value));
 */
export function debounce<T extends (...args: Parameters<T>) => void>(
  fn: T,
  delay: number
): T & { cancel: () => void } {
  let timeoutId: ReturnType<typeof setTimeout> | null = null;

  const debounced = ((...args: Parameters<T>) => {
    if (timeoutId) clearTimeout(timeoutId);
    timeoutId = setTimeout(() => fn(...args), delay);
  }) as T & { cancel: () => void };

  debounced.cancel = () => {
    if (timeoutId) clearTimeout(timeoutId);
  };

  return debounced;
}

/**
 * Pauses execution for the specified duration.
 * Useful for testing loading states and simulating network latency.
 *
 * @param ms - Duration in milliseconds
 * @returns Promise that resolves after the delay
 *
 * @example
 * await sleep(1000); // Wait 1 second
 */
export function sleep(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}
