//server/src/routes/health.routes.js

import { Router } from "express";

const router = Router();

router.get("/health", (req, res) => {
    res.status(200).json({ status: "ok", service: "StudyKitten-api"});
});

router.get("/health/ready", async (req, res) => {
    try {
        await getDB().command({ ping: 1 });
        res.json({ status: "ok", db: "up" });
    } catch {
        res.status(503).json({ status: "error", db: "down" });
    }
})

export default router;