import { cancelOrder } from "../../tools/cancelOrder";
import { sendEmail } from "../../tools/sendEmail";
import { Plan, Task, TaskResult, TaskStatus, TaskType } from "../../types/task.types";
import { ProcessResponse } from "../../types/api.types";

type ToolFunction = (params: Record<string, unknown>) => Promise<unknown>;

const TOOL_REGISTRY: Record<TaskType, ToolFunction> = {
  [TaskType.CANCEL_ORDER]: cancelOrder,
  [TaskType.SEND_EMAIL]: sendEmail,
  [TaskType.UNKNOWN]: async () => {
    throw new Error("Unsupported task type");
  },
};

function topologicalSort(tasks: Task[]): Task[][] {
  const remaining = [...tasks];
  const completedIds = new Set<string>();
  const waves: Task[][] = [];

  while (remaining.length > 0) {
    const ready = remaining.filter((task) =>
      task.depends_on.every((dep) => completedIds.has(dep)),
    );

    if (ready.length === 0) {
      throw new Error("Circular dependency detected in task plan.");
    }

    waves.push(ready);
    for (const task of ready) {
      completedIds.add(task.task_id);
      const index = remaining.indexOf(task);
      if (index >= 0) {
        remaining.splice(index, 1);
      }
    }
  }

  return waves;
}

async function runTask(task: Task, state: Record<string, TaskResult>): Promise<TaskResult> {
  state[task.task_id] = {
    task_id: task.task_id,
    status: TaskStatus.RUNNING,
  };

  const tool = TOOL_REGISTRY[task.task_type] ?? TOOL_REGISTRY[TaskType.UNKNOWN];

  try {
    const output = await tool(task.params);
    const result: TaskResult = {
      task_id: task.task_id,
      status: TaskStatus.SUCCESS,
      output,
    };
    state[task.task_id] = result;
    return result;
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : String(error);
    const result: TaskResult = {
      task_id: task.task_id,
      status: TaskStatus.FAILED,
      error: message,
    };
    state[task.task_id] = result;
    return result;
  }
}

export async function executePlan(plan: Plan): Promise<ProcessResponse> {
  const state: Record<string, TaskResult> = {};
  let waves: Task[][];

  try {
    waves = topologicalSort(plan.tasks);
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : String(error);
    return {
      success: false,
      plan_summary: plan.parsed_summary,
      task_results: [],
      final_message: `Plan error: ${message}`,
    };
  }

  const failedIds = new Set<string>();

  for (const wave of waves) {
    const runnable: Task[] = [];

    for (const task of wave) {
      if (task.depends_on.some((dep) => failedIds.has(dep))) {
        state[task.task_id] = {
          task_id: task.task_id,
          status: TaskStatus.SKIPPED,
          error: "Skipped because a required preceding task failed.",
        };
        failedIds.add(task.task_id);
      } else {
        runnable.push(task);
      }
    }

    const results = await Promise.all(runnable.map((task) => runTask(task, state)));
    for (const result of results) {
      if (result.status === TaskStatus.FAILED) {
        failedIds.add(result.task_id);
      }
    }
  }

  const allResults = Object.values(state);
  const overallOk = allResults.every((result) => result.status === TaskStatus.SUCCESS);

  let final_message: string;
  if (overallOk) {
    final_message = "All tasks completed successfully.";
  } else {
    const failed = allResults.filter((result) => result.status === TaskStatus.FAILED);
    const skipped = allResults.filter((result) => result.status === TaskStatus.SKIPPED);
    const parts: string[] = [];

    if (failed.length > 0) {
      parts.push(
        `${failed.length} task(s) failed: ${failed
          .map((item) => item.error ?? "unknown")
          .join("; ")}`,
      );
    }
    if (skipped.length > 0) {
      parts.push(`${skipped.length} task(s) were skipped as a result.`);
    }

    final_message = parts.join(" ");
  }

  return {
    success: overallOk,
    plan_summary: plan.parsed_summary,
    task_results: allResults,
    final_message,
  };
}