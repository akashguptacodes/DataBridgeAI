/**
 * =============================================================================
 * DataBridgeAI — Notification Context
 * =============================================================================
 *
 * Purpose: Global notification/toast state management. Components can trigger
 * notifications from anywhere without prop drilling.
 *
 * Usage:
 *   const { addNotification } = useNotification();
 *   addNotification({ title: "Saved!", type: "success" });
 * =============================================================================
 */

"use client";

import {
  createContext,
  useContext,
  useState,
  useCallback,
  useMemo,
  type ReactNode,
} from "react";
import type { Notification, NotificationType } from "@/types";

interface NotificationContextValue {
  /** List of active notifications */
  notifications: Notification[];

  /** Add a new notification */
  addNotification: (notification: Omit<Notification, "id">) => void;

  /** Remove a notification by ID */
  removeNotification: (id: string) => void;

  /** Clear all notifications */
  clearNotifications: () => void;
}

const NotificationContext = createContext<
  NotificationContextValue | undefined
>(undefined);

/** Default auto-dismiss duration in ms */
const DEFAULT_DURATION = 5000;

/** Simple ID generator for notifications */
let notificationId = 0;
function generateId(): string {
  notificationId += 1;
  return `notification-${notificationId}`;
}

interface NotificationProviderProps {
  children: ReactNode;
}

/**
 * Provides notification context to the component tree.
 * Notifications auto-dismiss after the specified duration.
 */
export function NotificationProvider({ children }: NotificationProviderProps) {
  const [notifications, setNotifications] = useState<Notification[]>([]);

  const addNotification = useCallback(
    (notification: Omit<Notification, "id">) => {
      const id = generateId();
      const duration = notification.duration ?? DEFAULT_DURATION;

      setNotifications((prev) => [...prev, { ...notification, id }]);

      if (duration > 0) {
        setTimeout(() => {
          setNotifications((prev) => prev.filter((n) => n.id !== id));
        }, duration);
      }
    },
    []
  );

  const removeNotification = useCallback((id: string) => {
    setNotifications((prev) => prev.filter((n) => n.id !== id));
  }, []);

  const clearNotifications = useCallback(() => {
    setNotifications([]);
  }, []);

  const value = useMemo(
    () => ({
      notifications,
      addNotification,
      removeNotification,
      clearNotifications,
    }),
    [notifications, addNotification, removeNotification, clearNotifications]
  );

  return (
    <NotificationContext.Provider value={value}>
      {children}
    </NotificationContext.Provider>
  );
}

/**
 * Hook to access the notification context.
 *
 * @throws Error if used outside NotificationProvider
 */
export function useNotification(): NotificationContextValue {
  const context = useContext(NotificationContext);
  if (context === undefined) {
    throw new Error(
      "useNotification must be used within a NotificationProvider"
    );
  }
  return context;
}
