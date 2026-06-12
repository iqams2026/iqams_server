import cors from "cors";
import express from "express";
import helmet from "helmet";

import { errorMiddleware } from "./middleware/error.middleware.js";
import { academicYearRouter } from "./modules/academic-years/index.js";
import { authRouter } from "./modules/auth/index.js";
import { courseFileRouter } from "./modules/course-files/index.js";
import { courseRouter } from "./modules/courses/index.js";
import { departmentRouter } from "./modules/departments/index.js";
import { facultyRouter } from "./modules/faculty/index.js";
import { hodRouter } from "./modules/hods/index.js";
import { institutionRouter } from "./modules/institutions/index.js";

const app = express();

app.use(helmet());
app.use(
  cors({
    credentials: true,
    origin: "*",
  }),
);
app.use(express.json());

app.use("/api/v1/academic-years", academicYearRouter);
app.use("/api/v1/auth", authRouter);
app.use("/api/v1/course-files", courseFileRouter);
app.use("/api/v1/courses", courseRouter);
app.use("/api/v1/departments", departmentRouter);
app.use("/api/v1/faculty", facultyRouter);
app.use("/api/v1/hods", hodRouter);
app.use("/api/v1/institutions", institutionRouter);

app.get("/health", (_req, res) => {
  res.status(200).json({ success: true, data: { status: "ok" } });
});

app.use(errorMiddleware);

export default app;
