# Campus Notifications — Saket Arcot (22MIC0126)

## Repository Structure

```
├── logging_middleware/         # Reusable Log() function (TypeScript)
├── notification_app_be/        # Stage 1 — Priority Inbox backend logic
├── notification_app_fe/        # Stage 2 — Next.js React frontend
├── notification_system_design.md
└── .gitignore
```

## Running the Frontend

```bash
cd notification_app_fe
npm install
npm run dev
# Visit http://localhost:3000
```

## Running Stage 1

```bash
cd notification_app_be
npx ts-node priorityInbox.ts
```
