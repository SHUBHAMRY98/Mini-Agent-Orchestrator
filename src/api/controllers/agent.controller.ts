import { getPlanner } from "../../core/planner/planner";
import { executePlan } from "../../core/orchestrator/orchestrator";
import { ProcessRequest, ProcessResponse } from "../../types/api.types";
import { handleError } from "../../core/guardrails/error.handler";

export async function processRequest(body: ProcessRequest): Promise<ProcessResponse> {
  if (!body || typeof body.message !== "string" || body.message.trim() === "") {
    throw new Error("The request body must include a 'message' string.");
  }

  const planner = getPlanner();

  let plan;
  try {
    plan = await planner.parse(body.message);
  } catch (error: unknown) {
    throw new Error(handleError(error));
  }

  const response: ProcessResponse = await executePlan(plan);
  return response;
}