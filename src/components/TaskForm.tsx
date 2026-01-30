"use client";

import { useMemo, useState } from "react";
import type { Task, TaskPriority, TaskStatus } from "@/lib/types";
import { PRIORITIES, STATUSES } from "@/lib/types";

export type TaskDraft = {
  title: string;
  description: string;
  status: TaskStatus;
  priority: TaskPriority;
  tags: string;
  estimateHours: string;
  dueDate: string;
};

export function TaskForm(props: {
  initial?: Partial<Task>;
  submitLabel: string;
  onSubmit: (draft: TaskDraft) => void | Promise<void>;
  onCancel?: () => void;
  busy?: boolean;
}) {
  const init = useMemo<TaskDraft>(() => {
    const t = props.initial;
    return {
      title: (t?.title ?? "").toString(),
      description: (t?.description ?? "").toString(),
      status: (t?.status ?? "backlog") as TaskStatus,
      priority: (t?.priority ?? "medium") as TaskPriority,
      tags: Array.isArray(t?.tags) ? t!.tags.join(", ") : "",
      estimateHours:
        typeof t?.estimateHours === "number" ? String(t!.estimateHours) : "",
      dueDate: t?.dueDate ? String(t.dueDate).slice(0, 10) : "",
    };
  }, [props.initial]);

  const [draft, setDraft] = useState<TaskDraft>(init);

  function set<K extends keyof TaskDraft>(key: K, value: TaskDraft[K]) {
    setDraft((d) => ({ ...d, [key]: value }));
  }

  return (
    <form
      className="grid gap-3"
      onSubmit={(e) => {
        e.preventDefault();
        props.onSubmit(draft);
      }}
    >
      <label className="grid gap-1">
        <span className="text-sm font-medium">Title</span>
        <input
          className="h-10 rounded-md border border-zinc-300 bg-white px-3 text-sm outline-none focus:ring-2 focus:ring-zinc-400"
          value={draft.title}
          onChange={(e) => set("title", e.target.value)}
          placeholder="e.g. Implement login"
          required
        />
      </label>

      <label className="grid gap-1">
        <span className="text-sm font-medium">Description</span>
        <textarea
          className="min-h-24 rounded-md border border-zinc-300 bg-white px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-zinc-400"
          value={draft.description}
          onChange={(e) => set("description", e.target.value)}
          placeholder="Notes, links, acceptance criteria…"
        />
      </label>

      <div className="grid grid-cols-2 gap-3">
        <label className="grid gap-1">
          <span className="text-sm font-medium">Status</span>
          <select
            className="h-10 rounded-md border border-zinc-300 bg-white px-3 text-sm outline-none focus:ring-2 focus:ring-zinc-400"
            value={draft.status}
            onChange={(e) => set("status", e.target.value as TaskStatus)}
          >
            {STATUSES.map((s) => (
              <option key={s.key} value={s.key}>
                {s.label}
              </option>
            ))}
          </select>
        </label>

        <label className="grid gap-1">
          <span className="text-sm font-medium">Priority</span>
          <select
            className="h-10 rounded-md border border-zinc-300 bg-white px-3 text-sm outline-none focus:ring-2 focus:ring-zinc-400"
            value={draft.priority}
            onChange={(e) => set("priority", e.target.value as TaskPriority)}
          >
            {PRIORITIES.map((p) => (
              <option key={p.key} value={p.key}>
                {p.label}
              </option>
            ))}
          </select>
        </label>
      </div>

      <div className="grid grid-cols-2 gap-3">
        <label className="grid gap-1">
          <span className="text-sm font-medium">Due date</span>
          <input
            type="date"
            className="h-10 rounded-md border border-zinc-300 bg-white px-3 text-sm outline-none focus:ring-2 focus:ring-zinc-400"
            value={draft.dueDate}
            onChange={(e) => set("dueDate", e.target.value)}
          />
        </label>

        <label className="grid gap-1">
          <span className="text-sm font-medium">Estimate (hours)</span>
          <input
            type="number"
            inputMode="decimal"
            min={0}
            step={0.5}
            className="h-10 rounded-md border border-zinc-300 bg-white px-3 text-sm outline-none focus:ring-2 focus:ring-zinc-400"
            value={draft.estimateHours}
            onChange={(e) => set("estimateHours", e.target.value)}
            placeholder="e.g. 2"
          />
        </label>
      </div>

      <label className="grid gap-1">
        <span className="text-sm font-medium">Tags (comma separated)</span>
        <input
          className="h-10 rounded-md border border-zinc-300 bg-white px-3 text-sm outline-none focus:ring-2 focus:ring-zinc-400"
          value={draft.tags}
          onChange={(e) => set("tags", e.target.value)}
          placeholder="e.g. backend, urgent"
        />
      </label>

      <div className="mt-2 flex items-center justify-end gap-2">
        {props.onCancel ? (
          <button
            type="button"
            className="h-10 rounded-md border border-zinc-300 px-4 text-sm hover:bg-zinc-50"
            onClick={props.onCancel}
            disabled={props.busy}
          >
            Cancel
          </button>
        ) : null}
        <button
          type="submit"
          className="h-10 rounded-md bg-zinc-900 px-4 text-sm font-medium text-white hover:bg-zinc-800 disabled:opacity-60"
          disabled={props.busy}
        >
          {props.submitLabel}
        </button>
      </div>
    </form>
  );
}
