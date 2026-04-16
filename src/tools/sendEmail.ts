import { EMAIL_SEND_DELAY } from "../utils/randomFailure";

function delay(milliseconds: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, milliseconds));
}

export async function sendEmail(params: Record<string, unknown>): Promise<Record<string, unknown>> {
  const email = typeof params.email === "string" ? params.email : undefined;
  const message = typeof params.message === "string" ? params.message : undefined;
  if (!email || !message) {
    throw new Error("Missing email or message");
  }

  await delay(EMAIL_SEND_DELAY * 1000);

  return {
    to: email,
    status: "sent",
    message_id: `msg_${Math.floor(Math.random() * 900000) + 100000}`,
  };
}