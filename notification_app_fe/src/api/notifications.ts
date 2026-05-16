import { Log } from "../utils/logger";

const AUTH_TOKEN =
  "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJNYXBDbGFpbXMiOnsiYXVkIjoiaHR0cDovLzIwLjI0NC41Ni4xNDQvZXZhbHVhdGlvbi1zZXJ2aWNlIiwiZW1haWwiOiJzYWtldC5hZDIwMjJAdml0c3R1ZGVudC5hYy5pbiIsImV4cCI6MTc3ODkyODgzMSwiaWF0IjoxNzc4OTI3OTMxLCJpc3MiOiJBZmZvcmQgTWVkaWNhbCBUZWNobm9sb2dpZXMgUHJpdmF0ZSBMaW1pdGVkIiwianRpIjoiMTFkOGFhOTYtYWJhNy00MWIzLWE4YzEtMGJhYTc2ZTUzYmMzIiwibG9jYWxlIjoiZW4tSU4iLCJuYW1lIjoic2FrZXQgYXJjb3QiLCJzdWIiOiI0NTIwZmY0NS1kM2FhLTRhYmQtYjRmNC1jYWM2N2ZkYmI1OWIifSwiZW1haWwiOiJzYWtldC5hZDIwMjJAdml0c3R1ZGVudC5hYy5pbiIsIm5hbWUiOiJzYWtldCBhcmNvdCIsInJvbGxObyI6IjIybWljMDEyNiIsImFjY2Vzc0NvZGUiOiJTZkZ1V2ciLCJjbGllbnRJRCI6IjQ1MjBmZjQ1LWQzYWEtNGFiZC1iNGY0LWNhYzY3ZmRiYjU5YiIsImNsaWVudFNlY3JldCI6ImhjcndKWkVtanphSGRYaFcifQ.dn00D0RmGZ8XUNtwGynyqCAGFjPD6A4mUq9z4qgJMfU";

const BASE_URL = "http://4.224.186.213/evaluation-service";

export interface Notification {
  ID: string;
  Type: "Placement" | "Result" | "Event";
  Message: string;
  Timestamp: string;
}

export interface FetchNotificationsParams {
  limit?: number;
  page?: number;
  notification_type?: string;
}

export async function fetchNotifications(
  params: FetchNotificationsParams = {}
): Promise<Notification[]> {
  await Log("frontend", "info", "api", `Fetching notifications with params: ${JSON.stringify(params)}`);

  const query = new URLSearchParams();
  if (params.limit) query.set("limit", String(params.limit));
  if (params.page) query.set("page", String(params.page));
  if (params.notification_type) query.set("notification_type", params.notification_type);

  const url = `${BASE_URL}/notifications${query.toString() ? "?" + query.toString() : ""}`;

  try {
    const res = await fetch(url, {
      headers: { Authorization: `Bearer ${AUTH_TOKEN}` },
    });

    if (!res.ok) {
      await Log("frontend", "error", "api", `Notifications API returned ${res.status}`);
      throw new Error(`API error: ${res.status}`);
    }

    const data = await res.json();
    await Log("frontend", "info", "api", `Fetched ${data.notifications.length} notifications`);
    return data.notifications;
  } catch (err) {
    await Log("frontend", "fatal", "api", `fetchNotifications failed: ${err}`);
    throw err;
  }
}

const TYPE_WEIGHT: Record<string, number> = {
  Placement: 3,
  Result: 2,
  Event: 1,
};

export function getPriorityNotifications(
  notifications: Notification[],
  n: number
): Notification[] {
  return [...notifications]
    .sort((a, b) => {
      const scoreDiff =
        (TYPE_WEIGHT[b.Type] ?? 0) - (TYPE_WEIGHT[a.Type] ?? 0);
      if (scoreDiff !== 0) return scoreDiff;
      return new Date(b.Timestamp).getTime() - new Date(a.Timestamp).getTime();
    })
    .slice(0, n);
}
