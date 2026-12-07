import { ObjectId } from "mongodb";
import { MilestoneRepository } from "../repositories/milestone.repository.js";
import { StudyPlanRepository } from "../repositories/studyPlan.repository.js";
import { assertNonEmpty } from "../utils/validation.js";

function fail(message, code) {
    const err = new Error(message);
    err.code = code;
    return err;
}

function assertValidId(id) {
    if (!ObjectId.isValid(id)) throw fail("Invalid id", "INVALID_ID");
}

async function assertStudyPlanOwned(studyPlanId, userId) {
    if (
        !ObjectId.isValid(studyPlanId) ||
        !(await StudyPlanRepository.findOwned(studyPlanId, userId))
    ) {
        throw fail("Invalid studyPlanId", "INVALID_STUDY_PLAN");
    }
}

export const MilestoneService = {
    async create({ userId, studyPlanId, title, description, dueDate }) {
        assertNonEmpty(title, "title", "MISSING_TITLE");
        assertNonEmpty(dueDate, "dueDate", "MISSING_DUE_DATE");
        await assertStudyPlanOwned(studyPlanId, userId);

        return MilestoneRepository.create({
            userId,
            studyPlanId,
            title: title.trim(),
            description: description?.trim(),
            dueDate,
        });
    },

    listByUser(userId, filters = {}) {
        const { studyPlanId } = filters;

        if (
            studyPlanId !== undefined &&
            !ObjectId.isValid(studyPlanId)
        ) {
            throw fail("Invalid studyPlanId", "INVALID_STUDY_PLAN");
        }

        return MilestoneRepository.listByUser(userId, { studyPlanId });
    },

    async getById(id, userId) {
        assertValidId(id);
        return MilestoneRepository.findOwned(id, userId);
    },

    async update(id, userId, changes) {
        assertValidId(id);

        const next = { ...changes };

        if (next.title !== undefined) {
            assertNonEmpty(next.title, "title", "MISSING_TITLE");
            next.title = next.title.trim();
        }

        if (next.dueDate !== undefined) {
            assertNonEmpty(next.dueDate, "dueDate", "MISSING_DUE_DATE");
        }

        if (next.studyPlanId !== undefined) {
            await assertStudyPlanOwned(next.studyPlanId, userId);
        }

        return MilestoneRepository.update(id, userId, next);
    },

    async delete(id, userId) {
        assertValidId(id);
        return MilestoneRepository.delete(id, userId);
    },
};