import { Plan, Task, TaskType } from "../../types/task.types";
import { LLMService } from "../../services/llm.service";

function makeId(): string {
  return Math.random().toString(16).slice(2, 10);
}

function extractOrderId(text: string): string | null {
  const match = text.match(/#(\w+)|order\s+#?(\w+)/i);
  return match ? match[1] ?? match[2] : null;
}

function extractEmail(text: string): string | null {
  const match = text.match(/[\w.+-]+@[\w-]+\.[a-zA-Z]{2,}/);
  return match ? match[0] : null;
}

export class MockPlanner {
  async parse(message: string): Promise<Plan> {
    const tasks: Task[] = [];
    const lower = message.toLowerCase();
    const wantsCancel = ["cancel", "refund", "void"].some((word) => lower.includes(word));
    const wantsEmail = ["email", "send", "mail", "notify"].some((word) => lower.includes(word));
    const orderId = extractOrderId(message);
    const email = extractEmail(message);

    let cancelTaskId: string | null = null;

    if (wantsCancel) {
      if (!orderId) {
        throw new Error("Could not extract an order ID from the request. Please include an order number, e.g. '#9921'.");
      }
      cancelTaskId = makeId();
      tasks.push({
        task_id: cancelTaskId,
        task_type: TaskType.CANCEL_ORDER,
        params: { order_id: orderId },
        depends_on: [],
      });
    }

    if (wantsEmail) {
      if (!email) {
        throw new Error("Could not extract an email address from the request. Please include a valid address, e.g. 'user@example.com'.");
      }
      const emailTaskId = makeId();
      const depends_on = cancelTaskId ? [cancelTaskId] : [];
      const body = wantsCancel && orderId
        ? `Your order #${orderId} has been successfully cancelled. A refund will appear within 3–5 business days.`
        : "Your request has been processed.";

      tasks.push({
        task_id: emailTaskId,
        task_type: TaskType.SEND_EMAIL,
        params: { email, message: body },
        depends_on,
      });
    }

    if (tasks.length === 0) {
      throw new Error("I couldn't understand the request. I can handle: cancelling an order and/or sending a confirmation email.");
    }

    const parts: string[] = [];
    if (wantsCancel && orderId) {
      parts.push(`cancel order #${orderId}`);
    }
    if (wantsEmail && email) {
      parts.push(`send a confirmation email to ${email}`);
    }

    return {
      tasks,
      raw_intent: message,
      parsed_summary: `I will ${parts.join(" then ")}.`,
    };
  }
}

export class OpenAIPlanner {
  private llmService = new LLMService();

  async parse(message: string): Promise<Plan> {
    return this.llmService.parse(message);
  }
}

export function getPlanner(): { parse(message: string): Promise<Plan> } {
  if (process.env.OPENAI_API_KEY) {
    return new OpenAIPlanner();
  }

  return new MockPlanner();
}