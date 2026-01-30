export type TaskStatus = "backlog" | "in_progress" | "blocked" | "done";
export type TaskPriority = "low" | "medium" | "high";

export type Task = {
  id: string;
  title: string;
  description?: string;
  status: TaskStatus;
  priority: TaskPriority;
  tags: string[];
  estimateHours?: number;
  dueDate: string | null; // ISO date string (YYYY-MM-DD) or full ISO, null if none
  createdAt: string; // ISO
  updatedAt: string; // ISO
};

export const STATUSES: Array<{ key: TaskStatus; label: string }> = [
  { key: "backlog", label: "Backlog" },
  { key: "in_progress", label: "In Progress" },
  { key: "blocked", label: "Blocked" },
  { key: "done", label: "Done" },
];

export const PRIORITIES: Array<{ key: TaskPriority; label: string }> = [
  { key: "low", label: "Low" },
  { key: "medium", label: "Medium" },
  { key: "high", label: "High" },
];
