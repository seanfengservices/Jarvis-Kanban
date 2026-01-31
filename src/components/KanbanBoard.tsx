"use client";

import { useEffect, useMemo, useState } from "react";
import {
  DndContext,
  DragEndEvent,
  PointerSensor,
  useDroppable,
  useSensor,
  useSensors,
} from "@dnd-kit/core";
import {
  SortableContext,
  useSortable,
  verticalListSortingStrategy,
} from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";

import type { Task, TaskStatus } from "@/lib/types";
import { STATUSES } from "@/lib/types";
import { createTask, deleteTask, fetchTasks, updateTask } from "@/lib/taskApi";
import { TaskCard } from "@/components/TaskCard";
import { TaskModal } from "@/components/TaskModal";
import type { TaskDraft } from "@/components/TaskForm";

function parseDraft(d: TaskDraft): Partial<Task> & Pick<Task, "title" | "status"> {
  const tags = d.tags
    .split(",")
    .map((t) => t.trim())
    .filter(Boolean);
  const estimate = d.estimateHours.trim();
  const estimateHours = estimate ? Number(estimate) : undefined;

  return {
    title: d.title.trim(),
    description: d.description,
    status: d.status,
    priority: d.priority,
    tags,
    estimateHours: Number.isFinite(estimateHours as number)
      ? (estimateHours as number)
      : undefined,
    dueDate: d.dueDate ? d.dueDate : null,
  };
}

function Column(props: {
  status: TaskStatus;
  title: string;
  tasks: Task[];
  onOpenTask: (t: Task) => void;
}) {
  const { setNodeRef, isOver } = useDroppable({ id: props.status });

  return (
    <div
      ref={setNodeRef}
      className={`flex min-w-[260px] flex-1 flex-col rounded-xl border border-zinc-200 bg-zinc-50 ${isOver ? "ring-2 ring-zinc-400" : ""}`}
    >
      <div className="flex items-center justify-between border-b border-zinc-200 px-4 py-3">
        <div className="text-sm font-semibold text-zinc-900">{props.title}</div>
        <div className="text-xs text-zinc-600">{props.tasks.length}</div>
      </div>

      <div className="flex flex-1 flex-col gap-3 p-3">
        <SortableContext
          items={props.tasks.map((t) => t.id)}
          strategy={verticalListSortingStrategy}
        >
          {props.tasks.map((t) => (
            <SortableTask
              key={t.id}
              task={t}
              onOpen={() => props.onOpenTask(t)}
            />
          ))}
        </SortableContext>

        {props.tasks.length === 0 ? (
          <div className="rounded-lg border border-dashed border-zinc-200 p-3 text-xs text-zinc-500">
            Drop tasks here
          </div>
        ) : null}
      </div>
    </div>
  );
}

function SortableTask(props: { task: Task; onOpen: () => void }) {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } =
    useSortable({ id: props.task.id, data: { status: props.task.status } });

  const style: React.CSSProperties = {
    transform: CSS.Transform.toString(transform),
    transition,
    opacity: isDragging ? 0.6 : 1,
  };

  return (
    <div ref={setNodeRef} style={style}>
      <div className="flex items-start gap-2">
        <div
          className="mt-2 h-8 w-8 cursor-grab select-none rounded-md bg-zinc-200 text-center text-xs leading-8 text-zinc-700 active:cursor-grabbing"
          title="Drag"
          {...attributes}
          {...listeners}
        >
          ⋮⋮
        </div>
        <div className="flex-1">
          <TaskCard task={props.task} onClick={props.onOpen} />
        </div>
      </div>
    </div>
  );
}

export function KanbanBoard() {
  const [tasks, setTasks] = useState<Task[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [createOpen, setCreateOpen] = useState(false);
  const [editTask, setEditTask] = useState<Task | null>(null);
  const [busy, setBusy] = useState(false);

  const [quickTitle, setQuickTitle] = useState("");
  const [query, setQuery] = useState("");

  const sensors = useSensors(useSensor(PointerSensor, { activationConstraint: { distance: 6 } }));

  async function refresh() {
    setLoading(true);
    setError(null);
    try {
      const t = await fetchTasks();
      setTasks(t);
    } catch (e: unknown) {
      const msg = e instanceof Error ? e.message : String(e);
      setError(msg || "Failed to load");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    refresh();
  }, []);

  const byStatus = useMemo(() => {
    const map: Record<TaskStatus, Task[]> = {
      backlog: [],
      in_progress: [],
      blocked: [],
      done: [],
    };

    const q = query.trim().toLowerCase();
    const filtered = q
      ? tasks.filter((t) => {
          const hay = [
            t.title,
            t.description || "",
            ...(t.tags || []),
            t.priority,
            t.status,
          ]
            .join(" ")
            .toLowerCase();
          return hay.includes(q);
        })
      : tasks;

    for (const t of filtered) map[t.status].push(t);

    // simple sort: dueDate first, then updatedAt desc
    for (const k of Object.keys(map) as TaskStatus[]) {
      map[k].sort((a, b) => {
        const ad = a.dueDate || "9999-12-31";
        const bd = b.dueDate || "9999-12-31";
        if (ad !== bd) return ad.localeCompare(bd);
        return b.updatedAt.localeCompare(a.updatedAt);
      });
    }
    return map;
  }, [tasks, query]);

  function findTask(id: string) {
    return tasks.find((t) => t.id === id) || null;
  }

  async function onDragEnd(event: DragEndEvent) {
    const activeId = String(event.active.id);
    const overId = event.over?.id ? String(event.over.id) : null;
    if (!overId) return;

    const activeTask = findTask(activeId);
    if (!activeTask) return;

    let nextStatus: TaskStatus | null = null;

    // Dropped on a column
    if (STATUSES.some((s) => s.key === overId)) {
      nextStatus = overId as TaskStatus;
    } else {
      // Dropped on another task → take that task's status
      const overTask = findTask(overId);
      if (overTask) nextStatus = overTask.status;
    }

    if (!nextStatus || nextStatus === activeTask.status) return;

    // optimistic UI
    setTasks((prev) =>
      prev.map((t) => (t.id === activeTask.id ? { ...t, status: nextStatus! } : t)),
    );

    try {
      await updateTask(activeTask.id, { status: nextStatus });
    } catch {
      // revert by reloading
      await refresh();
    }
  }

  async function handleCreate(draft: TaskDraft) {
    setBusy(true);
    try {
      const payload = parseDraft(draft);
      const created = await createTask(payload);
      setTasks((prev) => [created, ...prev]);
      setCreateOpen(false);
    } finally {
      setBusy(false);
    }
  }

  async function handleEdit(draft: TaskDraft) {
    if (!editTask) return;
    setBusy(true);
    try {
      const payload = parseDraft(draft);
      const updated = await updateTask(editTask.id, payload);
      setTasks((prev) => prev.map((t) => (t.id === updated.id ? updated : t)));
      setEditTask(null);
    } finally {
      setBusy(false);
    }
  }

  async function handleDelete(id: string) {
    setBusy(true);
    try {
      await deleteTask(id);
      setTasks((prev) => prev.filter((t) => t.id !== id));
      setEditTask(null);
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="grid gap-4">
      <div className="grid gap-3">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h1 className="text-xl font-semibold">Jarvis Kanban</h1>
            <p className="text-sm text-zinc-600">
              Track what you give me. Drag tasks between columns.
            </p>
          </div>
          <div className="flex items-center gap-2">
            <button
              className="h-10 rounded-md border border-zinc-300 bg-white px-4 text-sm hover:bg-zinc-50"
              onClick={() => refresh()}
              disabled={loading || busy}
            >
              Refresh
            </button>
            <button
              className="h-10 rounded-md bg-zinc-900 px-4 text-sm font-medium text-white hover:bg-zinc-800 disabled:opacity-60"
              onClick={() => setCreateOpen(true)}
              disabled={busy}
            >
              New task
            </button>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <form
            className="flex flex-1 items-center gap-2"
            onSubmit={async (e) => {
              e.preventDefault();
              const title = quickTitle.trim();
              if (!title) return;
              setBusy(true);
              try {
                const created = await createTask({ title, status: "backlog" });
                setTasks((prev) => [created, ...prev]);
                setQuickTitle("");
              } finally {
                setBusy(false);
              }
            }}
          >
            <input
              className="h-10 w-full min-w-[240px] flex-1 rounded-md border border-zinc-300 bg-white px-3 text-sm outline-none focus:ring-2 focus:ring-zinc-400"
              value={quickTitle}
              onChange={(e) => setQuickTitle(e.target.value)}
              placeholder="Quick add task…"
            />
            <button
              className="h-10 rounded-md bg-zinc-900 px-4 text-sm font-medium text-white hover:bg-zinc-800 disabled:opacity-60"
              disabled={busy || !quickTitle.trim()}
              type="submit"
            >
              Add
            </button>
          </form>

          <input
            className="h-10 w-full min-w-[220px] rounded-md border border-zinc-300 bg-white px-3 text-sm outline-none focus:ring-2 focus:ring-zinc-400 md:max-w-xs"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search (title, tags, status…)"
          />
        </div>
      </div>

      {error ? (
        <div className="rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-800">
          {error}
        </div>
      ) : null}

      {loading ? (
        <div className="text-sm text-zinc-600">Loading…</div>
      ) : (
        <DndContext sensors={sensors} onDragEnd={onDragEnd}>
          <div className="grid gap-3 lg:grid-cols-4">
            {STATUSES.map((s) => (
              <Column
                key={s.key}
                status={s.key}
                title={s.label}
                tasks={byStatus[s.key]}
                onOpenTask={(t) => setEditTask(t)}
              />
            ))}
          </div>
        </DndContext>
      )}

      <TaskModal
        open={createOpen}
        title="Create task"
        submitLabel="Create"
        busy={busy}
        onClose={() => setCreateOpen(false)}
        onSubmit={handleCreate}
      />

      <TaskModal
        open={!!editTask}
        title={editTask ? `Edit: ${editTask.title}` : "Edit task"}
        submitLabel="Save"
        busy={busy}
        initial={editTask ?? undefined}
        onClose={() => setEditTask(null)}
        onSubmit={handleEdit}
        footerLeft={
          editTask ? (
            <button
              type="button"
              className="rounded-md px-3 py-2 text-sm text-red-700 hover:bg-red-50"
              onClick={() => handleDelete(editTask.id)}
              disabled={busy}
            >
              Delete task
            </button>
          ) : null
        }
      />
    </div>
  );
}
