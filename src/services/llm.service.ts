import OpenAI from "openai";
import { Plan, Task, TaskType } from "../types/task.types";

const OPENAI_MODEL = process.env.OPENAI_MODEL ?? "gpt-3.5-turbo";
const apiKey = process.env.OPENAI_API_KEY;

function parseJsonSafe(text: string): any {
  try {
    return JSON.parse(text);
  } catch (error) {
    throw new Error(`Could not parse LLM output as JSON: ${error instanceof Error ? error.message : String(error)}`);
  }
}

function normalizeResponseText(response: any): string {
  if (typeof response.output_text === "string" && response.output_text.trim() !== "") {
    return response.output_text;
  }

  if (!Array.isArray(response.output)) {
    throw new Error("Unexpected OpenAI response format.");
  }

  return response.output
    .flatMap((item: any) => item?.content ?? [])
    .map((piece: any) => piece?.text ?? "")
    .join("")
    .trim();
}

function validateTaskType(taskType: unknown): TaskType {
  if (taskType === TaskType.CANCEL_ORDER) return TaskType.CANCEL_ORDER;
  if (taskType === TaskType.SEND_EMAIL) return TaskType.SEND_EMAIL;
  throw new Error(`Unsupported task type from LLM: ${String(taskType)}`);
}

export class LLMService {
  private client = new OpenAI({ apiKey });
  private model = OPENAI_MODEL;

  private buildPrompt(message: string): string {
    return `You are a planner that converts a single user request into a JSON workflow plan.\n\nSupported task types:\n- cancel_order (params: {\"order_id\"})\n- send_email (params: {\"email\", \"message\"})\n\nProduce only valid JSON with these keys:\n- tasks: array of task objects\n- raw_intent: original user request\n- parsed_summary: short summary of the plan\n\nEach task object must include:\n- task_id: string\n- task_type: one of cancel_order or send_email\n- params: object with required task fields\n- depends_on: array of task IDs this task depends on\n\nIf the request asks to cancel an order, include a cancel_order task.\nIf it asks to send an email, include a send_email task.\nIf both are requested, send_email should depend on cancel_order.\nIf you cannot extract an order ID or email address, return a JSON object with keys error and message.\n\nUser request: ${message}`;
  }

  async parse(message: string): Promise<Plan> {
    if (!apiKey) {
      throw new Error("OPENAI_API_KEY is not set. Set it to use the real LLM planner.");
    }

    const response = await this.client.responses.create({
      model: this.model,
      input: [
        { role: "system", content: "You are a reliable planner for task orchestration." },
        { role: "user", content: this.buildPrompt(message) },
      ],
    });

    const text = normalizeResponseText(response);
    const payload = parseJsonSafe(text);

    if (payload?.error) {
      throw new Error(payload.message ?? "The LLM planner could not build a valid plan.");
    }

    if (!Array.isArray(payload.tasks)) {
      throw new Error("LLM planner did not return a valid task array.");
    }

    const tasks: Task[] = payload.tasks.map((task: any, index: number) => {
      const task_id = typeof task.task_id === "string" && task.task_id.trim() !== ""
        ? task.task_id
        : `task_${index}_${Math.random().toString(16).slice(2, 8)}`;

      return {
        task_id,
        task_type: validateTaskType(task.task_type),
        params: typeof task.params === "object" && task.params !== null ? task.params : {},
        depends_on: Array.isArray(task.depends_on) ? task.depends_on.map(String) : [],
      };
    });

    return {
      tasks,
      raw_intent: typeof payload.raw_intent === "string" ? payload.raw_intent : message,
      parsed_summary: typeof payload.parsed_summary === "string" ? payload.parsed_summary : "Parsed plan from OpenAI.",
    };
  }
}