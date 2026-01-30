"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";

import type { Task } from "@/lib/types";
import { STATUSES } from "@/lib/types";
import { fetchTasks } from "@/lib/taskApi";

function daysUntil(dateIso: string) {
  const d = new Date(dateIso.slice(0, 10) + "T00:00:00");
  const now = new Date();
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const diff = d.getTime() - today.getTime();
  return Math.round(diff / (1000 * 60 * 60 * 24));
}

function statusLabel(status: Task["status"]) {
  return STATUSES.find((s) => s.key === status)?.label ?? status;
}

export function ScheduleView() {
  const [tasks, setTasks] = useState<Task[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    (async () => {
      setLoading(true);
      try {
        setTasks(await fetchTasks());
      } finally {
        setLoading(false);
      }
    })();
  }, []);

  const upcoming = useMemo(() => {
    return tasks
      .filter((t) => !!t.dueDate && t.status !== "done")
      .slice()
      .sort((a, b) => (a.dueDate || "").localeCompare(b.dueDate || ""));
  }, [tasks]);

  const noDue = useMemo(() => {
    return tasks.filter((t) => !t.dueDate && t.status !== "done");
  }, [tasks]);

  return (
    <div className="grid gap-4">
      <div className="flex items-center justify-between gap-3">
        <div>
          <h1 className="text-xl font-semibold">Schedule</h1>
          <p className="text-sm text-zinc-600">
            Upcoming due dates + tasks without dates.
          </p>
        </div>
        <Link
          href="/"
          className="h-10 inline-flex items-center rounded-md border border-zinc-300 bg-white px-4 text-sm hover:bg-zinc-50"
        >
          Back to board
        </Link>
      </div>

      {loading ? (
        <div className="text-sm text-zinc-600">Loading…</div>
      ) : (
        <>
          <section className="rounded-xl border border-zinc-200 bg-white">
            <div className="border-b border-zinc-200 px-4 py-3">
              <div className="text-sm font-semibold">Upcoming</div>
            </div>
            <div className="p-4">
              {upcoming.length ? (
                <div className="grid gap-2">
                  {upcoming.map((t) => {
                    const d = t.dueDate!.slice(0, 10);
                    const delta = daysUntil(d);
                    const badge =
                      delta < 0
                        ? "bg-red-100 text-red-800"
                        : delta <= 2
                          ? "bg-amber-100 text-amber-800"
                          : "bg-zinc-100 text-zinc-700";
                    return (
                      <div
                        key={t.id}
                        className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-zinc-200 px-3 py-2"
                      >
                        <div className="min-w-0">
                          <div className="truncate font-medium text-zinc-900">
                            {t.title}
                          </div>
                          <div className="text-xs text-zinc-600">
                            {statusLabel(t.status)} • Priority {t.priority}
                          </div>
                        </div>
                        <div className="flex items-center gap-2">
                          <span className={`rounded-full px-2 py-0.5 text-xs font-medium ${badge}`}>
                            {delta < 0
                              ? `${Math.abs(delta)}d late`
                              : delta === 0
                                ? "due today"
                                : `${delta}d`}
                          </span>
                          <span className="rounded-full bg-zinc-900 px-2 py-0.5 text-xs font-medium text-white">
                            {d}
                          </span>
                        </div>
                      </div>
                    );
                  })}
                </div>
              ) : (
                <div className="text-sm text-zinc-600">No upcoming due dates.</div>
              )}
            </div>
          </section>

          <section className="rounded-xl border border-zinc-200 bg-white">
            <div className="border-b border-zinc-200 px-4 py-3">
              <div className="text-sm font-semibold">No due date</div>
            </div>
            <div className="p-4">
              {noDue.length ? (
                <ul className="grid gap-2">
                  {noDue.map((t) => (
                    <li
                      key={t.id}
                      className="rounded-lg border border-zinc-200 px-3 py-2"
                    >
                      <div className="font-medium text-zinc-900">{t.title}</div>
                      <div className="text-xs text-zinc-600">
                        {statusLabel(t.status)} • Priority {t.priority}
                      </div>
                    </li>
                  ))}
                </ul>
              ) : (
                <div className="text-sm text-zinc-600">All tasks have due dates (or are done).</div>
              )}
            </div>
          </section>
        </>
      )}
    </div>
  );
}
