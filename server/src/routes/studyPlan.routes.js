import { Router } from "express";
import { StudyPlanService } from "../services/studyPlan.service.js";
import { requireAuth } from "../middleware/auth.middleware.js";
import { sendError, notFound } from "../utils/http.js";

const router = Router();

router.get("/study-plans", requireAuth, async (req, res) => {
    try {
        res.json(await StudyPlanService.listByUser(req.user.id, req.query));
    } catch (err) {
        sendError(res, err);
    }
});

router.get("/study-plans/:id", requireAuth, async (req, res) => {
    try {
        const studyPlan = await StudyPlanService.getById(
            req.params.id,
            req.user.id
        );

        if (!studyPlan) return notFound(res);

        res.json(studyPlan);
    } catch (err) {
        sendError(res, err);
    }
});

router.post("/study-plans", requireAuth, async (req, res) => {
    try {
        const { assignmentId, title, description, dueDate } = req.body;

        const studyPlan = await StudyPlanService.create({
            userId: req.user.id,
            assignmentId,
            title,
            description,
            dueDate,
        });

        res.status(201).json(studyPlan);
    } catch (err) {
        sendError(res, err);
    }
});

router.patch("/study-plans/:id", requireAuth, async (req, res) => {
    try {
        const updated = await StudyPlanService.update(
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

router.delete("/study-plans/:id", requireAuth, async (req, res) => {
    try {
        const ok = await StudyPlanService.delete(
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