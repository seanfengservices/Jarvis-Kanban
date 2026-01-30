"use client";

import { useEffect } from "react";
import type { Task } from "@/lib/types";
import { TaskForm, type TaskDraft } from "@/components/TaskForm";

export function TaskModal(props: {
  open: boolean;
  title: string;
  initial?: Partial<Task>;
  submitLabel: string;
  busy?: boolean;
  onClose: () => void;
  onSubmit: (draft: TaskDraft) => void | Promise<void>;
  footerLeft?: React.ReactNode;
}) {
  const { open, onClose } = props;

  useEffect(() => {
    function onKeyDown(e: KeyboardEvent) {
      if (e.key === "Escape") onClose();
    }
    if (open) window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [open, onClose]);

  if (!props.open) return null;

  return (
    <div className="fixed inset-0 z-50">
      <div
        className="absolute inset-0 bg-black/40"
        onClick={props.onClose}
      />
      <div className="absolute inset-0 flex items-center justify-center p-4">
        <div className="w-full max-w-xl rounded-xl bg-white shadow-xl">
          <div className="flex items-center justify-between border-b border-zinc-200 px-5 py-4">
            <div className="text-base font-semibold">{props.title}</div>
            <button
              type="button"
              className="rounded-md px-2 py-1 text-sm text-zinc-600 hover:bg-zinc-100"
              onClick={props.onClose}
            >
              Close
            </button>
          </div>

          <div className="px-5 py-4">
            <TaskForm
              initial={props.initial}
              submitLabel={props.submitLabel}
              busy={props.busy}
              onCancel={props.onClose}
              onSubmit={props.onSubmit}
            />
          </div>

          {props.footerLeft ? (
            <div className="flex items-center justify-between border-t border-zinc-200 px-5 py-3">
              <div>{props.footerLeft}</div>
              <div />
            </div>
          ) : null}
        </div>
      </div>
    </div>
  );
}
