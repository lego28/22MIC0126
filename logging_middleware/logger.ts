const AUTH_TOKEN =
  "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJNYXBDbGFpbXMiOnsiYXVkIjoiaHR0cDovLzIwLjI0NC41Ni4xNDQvZXZhbHVhdGlvbi1zZXJ2aWNlIiwiZW1haWwiOiJzYWtldC5hZDIwMjJAdml0c3R1ZGVudC5hYy5pbiIsImV4cCI6MTc3ODkyODgzMSwiaWF0IjoxNzc4OTI3OTMxLCJpc3MiOiJBZmZvcmQgTWVkaWNhbCBUZWNobm9sb2dpZXMgUHJpdmF0ZSBMaW1pdGVkIiwianRpIjoiMTFkOGFhOTYtYWJhNy00MWIzLWE4YzEtMGJhYTc2ZTUzYmMzIiwibG9jYWxlIjoiZW4tSU4iLCJuYW1lIjoic2FrZXQgYXJjb3QiLCJzdWIiOiI0NTIwZmY0NS1kM2FhLTRhYmQtYjRmNC1jYWM2N2ZkYmI1OWIifSwiZW1haWwiOiJzYWtldC5hZDIwMjJAdml0c3R1ZGVudC5hYy5pbiIsIm5hbWUiOiJzYWtldCBhcmNvdCIsInJvbGxObyI6IjIybWljMDEyNiIsImFjY2Vzc0NvZGUiOiJTZkZ1V2ciLCJjbGllbnRJRCI6IjQ1MjBmZjQ1LWQzYWEtNGFiZC1iNGY0LWNhYzY3ZmRiYjU5YiIsImNsaWVudFNlY3JldCI6ImhjcndKWkVtanphSGRYaFcifQ.dn00D0RmGZ8XUNtwGynyqCAGFjPD6A4mUq9z4qgJMfU";

const LOG_API_URL =
  "http://4.224.186.213/evaluation-service/logs";

type Stack = "backend" | "frontend";
type Level = "debug" | "info" | "warn" | "error" | "fatal";
type Package =
  | "cache" | "controller" | "cron_job" | "db" | "domain"
  | "handler" | "repository" | "route" | "service"
  | "api" | "component" | "hook" | "page" | "state" | "style"
  | "auth" | "config" | "middleware" | "utils";

export async function Log(
  stack: Stack,
  level: Level,
  pkg: Package,
  message: string
): Promise<void> {
  try {
    await fetch(LOG_API_URL, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${AUTH_TOKEN}`,
      },
      body: JSON.stringify({
        stack,
        level,
        package: pkg,
        message,
      }),
    });
  } catch (err) {
    // silent fail — never break the app due to logging
  }
}
