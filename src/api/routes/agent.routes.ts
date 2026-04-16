import express, { Request, Response } from "express";
import { processRequest } from "../controllers/agent.controller";
import { ProcessRequest } from "../../types/api.types";

const router = express.Router();

router.get("/health", (_req: Request, res: Response) => {
  res.json({ status: "ok" });
});

router.post("/process-request", async (req: Request, res: Response) => {
  try {
    const body = req.body as ProcessRequest;
    const response = await processRequest(body);
    res.json(response);
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : String(error);
    res.status(422).json({ error: message });
  }
});

export default router;