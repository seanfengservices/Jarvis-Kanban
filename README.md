# Jarvis Kanban

A lightweight Kanban board + schedule view to track the work you give Jarvis.

## Features (MVP)
- Kanban board with columns: Backlog → In Progress → Blocked → Done
- Create/edit/delete tasks
- Drag tasks between columns
- Schedule page that lists upcoming due dates and tasks without due dates
- Persistence to a local JSON file: `data/tasks.json`

## Local dev

```bash
npm install
npm run dev
```

Open: http://localhost:3000

## Data storage

Tasks are stored in:
- `data/tasks.json`

The Next.js API routes read/write that file:
- `GET /api/tasks`
- `POST /api/tasks`
- `PATCH /api/tasks?id=...`
- `DELETE /api/tasks?id=...`

## Next steps (optional)
- Auth + multi-user
- Ordering within columns
- Comments / activity log
- Calendar view
- Deploy to Vercel + swap storage to Postgres/Supabase
