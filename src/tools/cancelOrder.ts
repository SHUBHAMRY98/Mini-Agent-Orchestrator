import { CANCEL_FAILURE_RATE } from "../utils/randomFailure";

function delay(milliseconds: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, milliseconds));
}

export async function cancelOrder(params: Record<string, unknown>): Promise<Record<string, unknown>> {
  const order_id = typeof params.order_id === "string" ? params.order_id : undefined;
  if (!order_id) {
    throw new Error("Missing order_id");
  }

  await delay(300);

  if (Math.random() < CANCEL_FAILURE_RATE) {
    throw new Error(`Order #${order_id} could not be cancelled (simulated upstream failure).`);
  }

  return {
    order_id,
    status: "cancelled",
    refund_amount: Number((Math.random() * (299.99 - 9.99) + 9.99).toFixed(2)),
  };
}