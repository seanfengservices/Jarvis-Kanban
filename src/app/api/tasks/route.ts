import { promises as fs } from "node:fs";
import path from "node:path";
import { nanoid } from "nanoid";
import type { NextRequest } from "next/server";
import { NextResponse } from "next/server";

import type { Task, TaskPriority, TaskStatus } from "@/lib/types";

type DbShape = { tasks: Task[] };

function dbPath() {
  // process.cwd() is repo root in Next.js
  return path.join(process.cwd(), "data", "tasks.json");
}

async function readDb(): Promise<DbShape> {
  const p = dbPath();
  try {
    const raw = await fs.readFile(p, "utf8");
    const parsed = JSON.parse(raw) as DbShape;
    return { tasks: Array.isArray(parsed.tasks) ? parsed.tasks : [] };
  } catch (err: unknown) {
    const e = err as NodeJS.ErrnoException;
    if (e?.code === "ENOENT") {
      await fs.mkdir(path.dirname(p), { recursive: true });
      const seed: DbShape = { tasks: [] };
      await fs.writeFile(p, JSON.stringify(seed, null, 2) + "\n", "utf8");
      return seed;
    }
    throw err;
  }
}

async function writeDb(db: DbShape) {
  const p = dbPath();
  await fs.mkdir(path.dirname(p), { recursive: true });
  await fs.writeFile(p, JSON.stringify(db, null, 2) + "\n", "utf8");
}

function nowIso() {
  return new Date().toISOString();
}

function normalizeStatus(s: unknown): TaskStatus {
  const allowed: TaskStatus[] = ["backlog", "in_progress", "blocked", "done"];
  if (typeof s === "string" && allowed.includes(s as TaskStatus)) return s as TaskStatus;
  return "backlog";
}

function normalizePriority(p: unknown): TaskPriority {
  const allowed: TaskPriority[] = ["low", "medium", "high"];
  if (typeof p === "string" && allowed.includes(p as TaskPriority)) return p as TaskPriority;
  return "medium";
}

export async function GET() {
  const db = await readDb();
  return NextResponse.json({ tasks: db.tasks });
}

export async function POST(req: NextRequest) {
  const body = (await req.json().catch(() => ({}))) as Partial<Task> & {
    title?: string;
  };

  const title = (body.title || "").trim();
  if (!title) {
    return NextResponse.json({ error: "title is required" }, { status: 400 });
  }

  const createdAt = nowIso();
  const task: Task = {
    id: nanoid(),
    title,
    description: body.description?.toString() || "",
    status: normalizeStatus(body.status),
    priority: normalizePriority(body.priority),
    tags: Array.isArray(body.tags) ? body.tags.map(String).filter(Boolean) : [],
    estimateHours:
      typeof body.estimateHours === "number" ? body.estimateHours : undefined,
    dueDate: body.dueDate ? String(body.dueDate) : null,
    createdAt,
    updatedAt: createdAt,
  };

  const db = await readDb();
  db.tasks.unshift(task);
  await writeDb(db);

  return NextResponse.json(task, { status: 201 });
}

export async function PATCH(req: NextRequest) {
  const id = req.nextUrl.searchParams.get("id") || "";
  if (!id) {
    return NextResponse.json({ error: "id is required" }, { status: 400 });
  }

  const patch = (await req.json().catch(() => ({}))) as Partial<Task>;

  const db = await readDb();
  const idx = db.tasks.findIndex((t) => t.id === id);
  if (idx === -1) {
    return NextResponse.json({ error: "not found" }, { status: 404 });
  }

  const prev = db.tasks[idx];
  const next: Task = {
    ...prev,
    title:
      typeof patch.title === "string" && patch.title.trim()
        ? patch.title.trim()
        : prev.title,
    description:
      typeof patch.description === "string" ? patch.description : prev.description,
    status: patch.status ? normalizeStatus(patch.status) : prev.status,
    priority: patch.priority ? normalizePriority(patch.priority) : prev.priority,
    tags: Array.isArray(patch.tags)
      ? patch.tags.map(String).filter(Boolean)
      : prev.tags,
    estimateHours:
      typeof patch.estimateHours === "number"
        ? patch.estimateHours
        : prev.estimateHours,
    dueDate:
      patch.dueDate === null
        ? null
        : typeof patch.dueDate === "string"
          ? patch.dueDate
          : prev.dueDate,
    updatedAt: nowIso(),
  };

  db.tasks[idx] = next;
  await writeDb(db);

  return NextResponse.json(next);
}

export async function DELETE(req: NextRequest) {
  const id = req.nextUrl.searchParams.get("id") || "";
  if (!id) {
    return NextResponse.json({ error: "id is required" }, { status: 400 });
  }

  const db = await readDb();
  const nextTasks = db.tasks.filter((t) => t.id !== id);
  db.tasks = nextTasks;
  await writeDb(db);

  return NextResponse.json({ ok: true });
}
