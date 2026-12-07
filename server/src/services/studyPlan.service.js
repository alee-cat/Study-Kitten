import { ObjectId } from "mongodb";
import { StudyPlanRepository } from "../repositories/studyPlan.repository.js";
import { AssignmentRepository } from "../repositories/assignment.repository.js";
import { assertNonEmpty } from "../utils/validation.js";

function fail(message, code) {
    const err = new Error(message);
    err.code = code;
    return err;
}

function assertValidId(id) {
    if (!ObjectId.isValid(id)) throw fail("Invalid id", "INVALID_ID");
}

async function assertAssignmentOwned(assignmentId, userId) {
    if (
        !ObjectId.isValid(assignmentId) ||
        !(await AssignmentRepository.findOwned(assignmentId, userId))
    ) {
        throw fail("Invalid assignmentId", "INVALID_ASSIGNMENT");
    }
}

export const StudyPlanService = {
    async create({ userId, assignmentId, title, description }) {
        assertNonEmpty(title, "title", "MISSING_TITLE");
        await assertAssignmentOwned(assignmentId, userId);

        return StudyPlanRepository.create({
            userId,
            assignmentId,
            title: title.trim(),
            description: description?.trim(),
        });
    },

    listByUser(userId, filters = {}) {
        const { assignmentId } = filters;

        if (
            assignmentId !== undefined &&
            !ObjectId.isValid(assignmentId)
        ) {
            throw fail("Invalid assignmentId", "INVALID_ASSIGNMENT");
        }

        return StudyPlanRepository.listByUser(userId, { assignmentId });
    },

    async getById(id, userId) {
        assertValidId(id);
        return StudyPlanRepository.findOwned(id, userId);
    },

    async update(id, userId, changes) {
        assertValidId(id);

        const next = { ...changes };

        if (next.title !== undefined) {
            assertNonEmpty(next.title, "title", "MISSING_TITLE");
            next.title = next.title.trim();
        }

        if (next.assignmentId !== undefined) {
            await assertAssignmentOwned(next.assignmentId, userId);
        }

        return StudyPlanRepository.update(id, userId, next);
    },

    async delete(id, userId) {
        assertValidId(id);
        return StudyPlanRepository.delete(id, userId);
    },
};