/**
 * =============================================================================
 * DataBridgeAI — Type Definitions: Notification
 * =============================================================================
 *
 * Purpose: Defines notification/toast types used by the notification
 * context and toast UI components.
 * =============================================================================
 */

/**
 * Visual style/severity of a notification.
 */
export type NotificationType = "success" | "error" | "warning" | "info";

/**
 * A single notification message.
 */
export interface Notification {
  /** Unique identifier */
  id: string;

  /** Notification title */
  title: string;

  /** Optional description text */
  description?: string;

  /** Visual style */
  type: NotificationType;

  /** Auto-dismiss duration in milliseconds (0 = no auto-dismiss) */
  duration?: number;
}
