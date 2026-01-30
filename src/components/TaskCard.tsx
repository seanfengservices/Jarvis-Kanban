"use client";

import type { Task } from "@/lib/types";

function priorityBadge(p: Task["priority"]) {
  const base = "rounded-full px-2 py-0.5 text-xs font-medium";
  if (p === "high") return `${base} bg-red-100 text-red-800`;
  if (p === "low") return `${base} bg-zinc-100 text-zinc-700`;
  return `${base} bg-amber-100 text-amber-800`;
}

export function TaskCard(props: {
  task: Task;
  onClick?: () => void;
}) {
  const t = props.task;
  return (
    <button
      type="button"
      onClick={props.onClick}
      className="w-full text-left rounded-lg border border-zinc-200 bg-white p-3 shadow-sm hover:shadow transition-shadow"
    >
      <div className="flex items-start justify-between gap-2">
        <div className="min-w-0">
          <div className="truncate font-medium text-zinc-900">{t.title}</div>
          {t.description ? (
            <div className="mt-1 line-clamp-2 text-sm text-zinc-600">
              {t.description}
            </div>
          ) : null}
        </div>
        <span className={priorityBadge(t.priority)}>{t.priority}</span>
      </div>

      <div className="mt-2 flex flex-wrap items-center gap-2 text-xs text-zinc-600">
        {t.dueDate ? (
          <span className="rounded-full bg-zinc-100 px-2 py-0.5">
            Due: {t.dueDate.slice(0, 10)}
          </span>
        ) : null}
        {typeof t.estimateHours === "number" ? (
          <span className="rounded-full bg-zinc-100 px-2 py-0.5">
            Est: {t.estimateHours}h
          </span>
        ) : null}
        {t.tags?.length ? (
          <span className="rounded-full bg-zinc-100 px-2 py-0.5">
            {t.tags.join(", ")}
          </span>
        ) : null}
      </div>
    </button>
  );
}
