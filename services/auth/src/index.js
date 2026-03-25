import dotenv from "dotenv";
import { fileURLToPath } from "url";
import { dirname, resolve } from "path";
import express from "express";

const __dirname = dirname(fileURLToPath(import.meta.url));
dotenv.config({ path: resolve(__dirname, "../../../.env") });
import cors from "cors";
import helmet from "helmet";
import rateLimit from "express-rate-limit";
import { authRouter } from "./routes/auth.js";
import { errorHandler, AppError } from "./lib/errors.js";

const app = express();
const port = Number(process.env.AUTH_SERVICE_PORT || 4001);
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
    max: 200,
    standardHeaders: true,
    legacyHeaders: false,
  })
);

app.get("/health", (_req, res) => res.json({ ok: true, service: "auth" }));

app.get("/", (_req, res) => {
  res.json({
    service: "auth",
    message: "Usa rutas bajo /auth (ej. POST /auth/login). La app React va en FRONTEND_URL.",
    health: "/health",
  });
});

app.use("/auth", authRouter);

app.use((_req, _res, next) => {
  next(new AppError(404, "Ruta no encontrada"));
});

app.use(errorHandler);

app.listen(port, () => {
  console.log(`Auth service http://localhost:${port}`);
});
