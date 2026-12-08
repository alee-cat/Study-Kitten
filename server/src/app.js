import "dotenv/config";
import express from "express";
import cors from "cors";
import healthRoutes from "./routes/health.routes.js";
import authRoutes from "./routes/auth.routes.js";
import assignmentRoutes from "./routes/assignment.routes.js";
import courseRoutes from "./routes/course.routes.js";
import taskRoutes from "./routes/task.routes.js";
import studyPlanRoutes from "./routes/studyPlan.routes.js";
import milestoneRoutes from "./routes/milestone.routes.js";

export const app = express();

app.use(cors({
    origin: process.env.CORS_ORIGIN || "http://localhost:8081"
}));

app.use(express.json());
app.use("/api", healthRoutes);
app.use("/api", authRoutes);
app.use("/api", assignmentRoutes);
app.use("/api", courseRoutes);
app.use("/api", taskRoutes);
app.use("/api", studyPlanRoutes);
app.use("/api", milestoneRoutes);

app.use((err, req, res, next) => {
    console.error(err);
    res.status(err.status || 500).json({
        error: { code: err.code || "INTERNAL_ERROR", message: err.message },
    });
});