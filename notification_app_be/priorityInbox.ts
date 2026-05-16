import { Log } from "../logging-middleware/logger";

const AUTH_TOKEN =
  "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJNYXBDbGFpbXMiOnsiYXVkIjoiaHR0cDovLzIwLjI0NC41Ni4xNDQvZXZhbHVhdGlvbi1zZXJ2aWNlIiwiZW1haWwiOiJzYWtldC5hZDIwMjJAdml0c3R1ZGVudC5hYy5pbiIsImV4cCI6MTc3ODkyODgzMSwiaWF0IjoxNzc4OTI3OTMxLCJpc3MiOiJBZmZvcmQgTWVkaWNhbCBUZWNobm9sb2dpZXMgUHJpdmF0ZSBMaW1pdGVkIiwianRpIjoiMTFkOGFhOTYtYWJhNy00MWIzLWE4YzEtMGJhYTc2ZTUzYmMzIiwibG9jYWxlIjoiZW4tSU4iLCJuYW1lIjoic2FrZXQgYXJjb3QiLCJzdWIiOiI0NTIwZmY0NS1kM2FhLTRhYmQtYjRmNC1jYWM2N2ZkYmI1OWIifSwiZW1haWwiOiJzYWtldC5hZDIwMjJAdml0c3R1ZGVudC5hYy5pbiIsIm5hbWUiOiJzYWtldCBhcmNvdCIsInJvbGxObyI6IjIybWljMDEyNiIsImFjY2Vzc0NvZGUiOiJTZkZ1V2ciLCJjbGllbnRJRCI6IjQ1MjBmZjQ1LWQzYWEtNGFiZC1iNGY0LWNhYzY3ZmRiYjU5YiIsImNsaWVudFNlY3JldCI6ImhjcndKWkVtanphSGRYaFcifQ.dn00D0RmGZ8XUNtwGynyqCAGFjPD6A4mUq9z4qgJMfU";

const NOTIFICATIONS_API =
  "http://4.224.186.213/evaluation-service/notifications";

interface Notification {
  ID: string;
  Type: "Placement" | "Result" | "Event";
  Message: string;
  Timestamp: string;
}

// Weight map: Placement=3, Result=2, Event=1
const TYPE_WEIGHT: Record<string, number> = {
  Placement: 3,
  Result: 2,
  Event: 1,
};

async function fetchAllNotifications(): Promise<Notification[]> {
  await Log("backend", "info", "service", "Fetching all notifications from API");

  const response = await fetch(NOTIFICATIONS_API, {
    headers: {
      Authorization: `Bearer ${AUTH_TOKEN}`,
    },
  });

  if (!response.ok) {
    await Log("backend", "error", "service", `Failed to fetch notifications: ${response.status}`);
    throw new Error(`HTTP error: ${response.status}`);
  }

  const data = await response.json();
  await Log("backend", "info", "service", `Fetched ${data.notifications.length} notifications`);
  return data.notifications;
}

function scoreNotification(n: Notification): number {
  const weight = TYPE_WEIGHT[n.Type] ?? 0;
  const timestamp = new Date(n.Timestamp).getTime();
  // Normalize timestamp to seconds, combine with weight
  // Weight dominates, recency breaks ties
  return weight * 1e12 + timestamp;
}

export async function getTopNPriorityNotifications(n: number = 10): Promise<Notification[]> {
  await Log("backend", "info", "handler", `Getting top ${n} priority notifications`);

  const notifications = await fetchAllNotifications();

  const scored = notifications
    .map((notif) => ({ notif, score: scoreNotification(notif) }))
    .sort((a, b) => b.score - a.score)
    .slice(0, n)
    .map((item) => item.notif);

  await Log("backend", "info", "handler", `Returning top ${scored.length} priority notifications`);
  return scored;
}

// Run directly
(async () => {
  try {
    const top10 = await getTopNPriorityNotifications(10);
    console.log("=== TOP 10 PRIORITY NOTIFICATIONS ===");
    top10.forEach((n, i) => {
      console.log(`${i + 1}. [${n.Type}] ${n.Message} — ${n.Timestamp}`);
    });
  } catch (err) {
    await Log("backend", "fatal", "handler", `Priority inbox crashed: ${err}`);
    console.error(err);
  }
})();
