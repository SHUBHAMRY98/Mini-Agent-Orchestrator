const env = process.env;

export const CANCEL_FAILURE_RATE = Math.min(
  Math.max(Number(env.CANCEL_FAILURE_RATE ?? "0.2"), 0),
  1,
);
export const EMAIL_SEND_DELAY = Number(env.EMAIL_SEND_DELAY ?? "1.0");
export const LOG_LEVEL = (env.LOG_LEVEL ?? "info").toLowerCase();

export function shouldFail(rate: number): boolean {
  return Math.random() < rate;
}