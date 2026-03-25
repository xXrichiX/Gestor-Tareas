import dotenv from "dotenv";
import { fileURLToPath } from "url";
import { dirname, resolve } from "path";
import express from "express";

const __dirname = dirname(fileURLToPath(import.meta.url));
dotenv.config({ path: resolve(__dirname, "../../../.env") });
import cors from "cors";
import helmet from "helmet";
import rateLimit from "express-rate-limit";
import { tasksRouter } from "./routes/tasks.js";
import { usersRouter } from "./routes/users.js";
import { errorHandler, AppError } from "./lib/errors.js";

const app = express();
const port = Number(process.env.TASK_SERVICE_PORT || 4002);
const frontend = process.env.FRONTEND_URL || "http://localhost:5173";

app.use(helmet());
app.use(
  cors({
    origin: frontend,
    credentials: true,
  })
);
app.use(express.json({ limit: "1mb" }));
app.use(
  rateLimit({
    windowMs: 15 * 60 * 1000,
    max: 300,
    standardHeaders: true,
    legacyHeaders: false,
  })
);

app.get("/health", (_req, res) => res.json({ ok: true, service: "tasks" }));

app.get("/", (_req, res) => {
  res.json({
    service: "tasks",
    message: "API bajo /api/tasks y /api/users (Authorization: Bearer …). La app React va en FRONTEND_URL.",
    health: "/health",
  });
});

app.use("/api/tasks", tasksRouter);
app.use("/api/users", usersRouter);

app.use((_req, _res, next) => {
  next(new AppError(404, "Ruta no encontrada"));
});

app.use(errorHandler);

app.listen(port, () => {
  console.log(`Task service http://localhost:${port}`);
});
