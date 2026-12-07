import { Router } from "express";
import { MilestoneService } from "../services/milestone.service.js";
import { requireAuth } from "../middleware/auth.middleware.js";
import { sendError, notFound } from "../utils/http.js";

const router = Router();

router.get("/milestones", requireAuth, async (req, res) => {
    try {
        res.json(await MilestoneService.listByUser(req.user.id, req.query));
    } catch (err) {
        sendError(res, err);
    }
});

router.get("/milestones/:id", requireAuth, async (req, res) => {
    try {
        const milestone = await MilestoneService.getById(
            req.params.id,
            req.user.id
        );

        if (!milestone) return notFound(res);

        res.json(milestone);
    } catch (err) {
        sendError(res, err);
    }
});

router.post("/milestones", requireAuth, async (req, res) => {
    try {
        const { studyPlanId, title, description, dueDate } = req.body;

        const milestone = await MilestoneService.create({
            userId: req.user.id,
            studyPlanId,
            title,
            description,
            dueDate,
        });

        res.status(201).json(milestone);
    } catch (err) {
        sendError(res, err);
    }
});

router.patch("/milestones/:id", requireAuth, async (req, res) => {
    try {
        const updated = await MilestoneService.update(
            req.params.id,
            req.user.id,
            req.body
        );

        if (!updated) return notFound(res);

        res.json(updated);
    } catch (err) {
        sendError(res, err);
    }
});

router.delete("/milestones/:id", requireAuth, async (req, res) => {
    try {
        const ok = await MilestoneService.delete(
            req.params.id,
            req.user.id
        );

        if (!ok) return notFound(res);

        res.status(204).end();
    } catch (err) {
        sendError(res, err);
    }
});

export default router;