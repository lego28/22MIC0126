# Stage 1 — Notification System Design

## Problem

The campus notifications app receives a high volume of notifications across three types: **Placement**, **Result**, and **Event**. Users lose track of important notifications due to the volume. We need a **Priority Inbox** that always surfaces the top `n` most important unread notifications.

---

## Approach

### Priority Score Formula

Each notification is assigned a numeric score:

```
score = TYPE_WEIGHT * 10^12 + unix_timestamp_ms
```

| Type      | Weight |
|-----------|--------|
| Placement | 3      |
| Result    | 2      |
| Event     | 1      |

- **Weight dominates**: A Placement always outranks a Result, which always outranks an Event.
- **Recency breaks ties**: Within the same type, newer notifications score higher.

### Algorithm

1. Fetch all notifications from the API (authenticated GET).
2. Score each notification using the formula above.
3. Sort descending by score — O(n log n).
4. Return top `n` notifications.

---

## Handling New Notifications Efficiently

Since new notifications keep arriving, we use a **Min-Heap of size n**:

- Maintain a min-heap of the top `n` notifications by score.
- When a new notification arrives:
  - If its score > heap minimum → pop min, push new notification.
  - Otherwise → discard.
- This gives **O(log n)** insertion per new notification, keeping the priority inbox always up to date without re-sorting the entire list.

In the current implementation (polling-based), we re-fetch and re-sort on each call. For a production system, we would maintain the heap in memory and update it on each incoming notification event (via WebSocket or SSE).

---

## Why This Design?

- **Simple and auditable**: The priority formula is explicit and easy to tune.
- **Scalable**: Heap-based approach handles streaming notifications in O(log n).
- **No database required**: All computation is in-memory on fetched data.
- **Extensible**: Weights can be adjusted or personalized per user in the future.
