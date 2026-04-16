export enum TaskType {
  CANCEL_ORDER = "cancel_order",
  SEND_EMAIL = "send_email",
  UNKNOWN = "unknown",
}

export enum TaskStatus {
  PENDING = "pending",
  RUNNING = "running",
  SUCCESS = "success",
  FAILED = "failed",
  SKIPPED = "skipped",
}

export interface Task {
  task_id: string;
  task_type: TaskType;
  params: Record<string, unknown>;
  depends_on: string[];
}

export interface Plan {
  tasks: Task[];
  raw_intent: string;
  parsed_summary: string;
}

export interface TaskResult {
  task_id: string;
  status: TaskStatus;
  output?: unknown;
  error?: string | null;
}