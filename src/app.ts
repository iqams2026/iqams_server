import cors from "cors";
import express from "express";
import helmet from "helmet";

import { errorMiddleware } from "./middleware/error.middleware.js";
import { authRouter } from "./modules/auth/index.js";
import { departmentRouter } from "./modules/departments/index.js";
import { hodRouter } from "./modules/hods/index.js";
import { institutionRouter } from "./modules/institutions/index.js";

const app = express();

app.use(helmet());
app.use(
  cors({
    credentials: true,
    origin: process.env.CLIENT_URL ?? "http://localhost:3000",
  }),
);
app.use(express.json());

app.use("/api/v1/auth", authRouter);
app.use("/api/v1/departments", departmentRouter);
app.use("/api/v1/hods", hodRouter);
app.use("/api/v1/institutions", institutionRouter);

app.get("/health", (_req, res) => {
  res.status(200).json({ success: true, data: { status: "ok" } });
});

app.use(errorMiddleware);

export default app;
