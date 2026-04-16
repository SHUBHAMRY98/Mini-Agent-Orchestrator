import cors from "cors";
import express from "express";
import path from "path";
import agentRoutes from "./api/routes/agent.routes";

const app = express();
const publicPath = path.join(__dirname, "..", "public");

app.use(cors());
app.use(express.json());
app.use(express.static(publicPath));

app.use("/api", agentRoutes);

app.get("*", (_req, res) => {
  res.sendFile(path.join(publicPath, "index.html"));
});

export default app;