import { TaskResult } from "../../types/task.types";

export class AgentState {
  private state: Record<string, TaskResult> = {};

  set(taskId: string, result: TaskResult): void {
    this.state[taskId] = result;
  }

  get(taskId: string): TaskResult | undefined {
    return this.state[taskId];
  }

  getAll(): TaskResult[] {
    return Object.values(this.state);
  }

  clear(): void {
    this.state = {};
  }
}