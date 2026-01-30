import type { Task, TaskStatus } from "@/lib/types";

export async function fetchTasks(): Promise<Task[]> {
  const res = await fetch("/api/tasks", { cache: "no-store" });
  if (!res.ok) throw new Error(`Failed to fetch tasks: ${res.status}`);
  const data = (await res.json()) as { tasks: Task[] };
  return data.tasks;
}

export async function createTask(
  partial: Pick<Task, "title"> & Partial<Omit<Task, "id" | "title">>,
): Promise<Task> {
  const res = await fetch("/api/tasks", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(partial),
  });
  if (!res.ok) throw new Error(`Failed to create task: ${res.status}`);
  return (await res.json()) as Task;
}

export async function updateTask(
  id: string,
  patch: Partial<Omit<Task, "id" | "createdAt">>,
): Promise<Task> {
  const res = await fetch(`/api/tasks?id=${encodeURIComponent(id)}`,
    {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(patch),
    },
  );
  if (!res.ok) throw new Error(`Failed to update task: ${res.status}`);
  return (await res.json()) as Task;
}

export async function moveTask(id: string, status: TaskStatus): Promise<Task> {
  return updateTask(id, { status });
}

export async function deleteTask(id: string): Promise<{ ok: true }>
{
  const res = await fetch(`/api/tasks?id=${encodeURIComponent(id)}`,
    { method: "DELETE" },
  );
  if (!res.ok) throw new Error(`Failed to delete task: ${res.status}`);
  return (await res.json()) as { ok: true };
}
