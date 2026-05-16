import { useState, useEffect, useCallback } from "react";
import {
  fetchNotifications,
  getPriorityNotifications,
  Notification,
  FetchNotificationsParams,
} from "../api/notifications";
import { Log } from "../utils/logger";

export function useNotifications(params: FetchNotificationsParams = {}) {
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [viewedIds, setViewedIds] = useState<Set<string>>(() => {
    if (typeof window !== "undefined") {
      const stored = localStorage.getItem("viewedNotificationIds");
      return stored ? new Set(JSON.parse(stored)) : new Set();
    }
    return new Set();
  });

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      await Log("frontend", "info", "hook", "Loading notifications");
      const data = await fetchNotifications(params);
      setNotifications(data);
    } catch (err) {
      await Log("frontend", "error", "hook", `Failed to load notifications: ${err}`);
      setError("Failed to load notifications");
    } finally {
      setLoading(false);
    }
  }, [JSON.stringify(params)]);

  useEffect(() => {
    load();
  }, [load]);

  const markViewed = useCallback(async (id: string) => {
    setViewedIds((prev) => {
      const next = new Set(prev);
      next.add(id);
      localStorage.setItem("viewedNotificationIds", JSON.stringify([...next]));
      return next;
    });
    await Log("frontend", "info", "hook", `Notification ${id} marked as viewed`);
  }, []);

  const markAllViewed = useCallback(async () => {
    const allIds = notifications.map((n) => n.ID);
    setViewedIds((prev) => {
      const next = new Set([...prev, ...allIds]);
      localStorage.setItem("viewedNotificationIds", JSON.stringify([...next]));
      return next;
    });
    await Log("frontend", "info", "hook", "All notifications marked as viewed");
  }, [notifications]);

  return { notifications, loading, error, viewedIds, markViewed, markAllViewed, reload: load };
}

export function usePriorityNotifications(n: number = 10) {
  const { notifications, loading, error, viewedIds, markViewed } = useNotifications();

  const priority = getPriorityNotifications(
    notifications.filter((notif) => !viewedIds.has(notif.ID)),
    n
  );

  return { priority, loading, error, viewedIds, markViewed };
}
