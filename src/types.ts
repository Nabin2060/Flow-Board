export type Id = string | number;

export type Column = {
  id: Id;
  title: string;
};

export type TaskPriority = "low" | "medium" | "high";

export type Task = {
  id: Id;
  columnId: Id;
  content: string;
  priority: TaskPriority;
  labels: string[];
  dueDate?: string; // ISO date string (YYYY-MM-DD)
};
