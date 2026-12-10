import { ObjectId } from "mongodb";
import { TaskRepository } from "../repositories/task.repository.js";
import { MilestoneRepository } from "../repositories/milestone.repository.js";
import { assertNonEmpty } from "../utils/validation.js";

function fail(message, code) {
    const err = new Error(message);
    err.code = code;
    return err;
}

function assertValidId(id) {
    if (!ObjectId.isValid(id)) throw fail("Invalid id", "INVALID_ID");
}

async function assertMilestoneOwned(milestoneId, userId) {
    if (milestoneId == null) {
        throw fail("Milestone is required", "MISSING_MILESTONE");
    }

    if (
        !ObjectId.isValid(milestoneId) ||
        !(await MilestoneRepository.findOwned(milestoneId, userId))
    ) {
        throw fail("Invalid milestoneId", "INVALID_MILESTONE");
    }
}

export const TaskService = {
    async create({ userId, milestoneId, title, description }) {
        assertNonEmpty(title, "title", "MISSING_TITLE");
        await assertMilestoneOwned(milestoneId, userId);

        return TaskRepository.create({
            userId,
            milestoneId,
            title: title.trim(),
            description: description?.trim(),
        });
    },

    listByUser(userId, filters = {}) {
        const { milestoneId } = filters;

        if (
            milestoneId !== undefined &&
            !ObjectId.isValid(milestoneId)
        ) {
            throw fail("Invalid milestoneId", "INVALID_MILESTONE");
        }

        return TaskRepository.listByUser(userId, { milestoneId });
    },

    async getById(id, userId) {
        assertValidId(id);
        return TaskRepository.findOwned(id, userId);
    },

    async update(id, userId, changes) {
        assertValidId(id);

        const next = { ...changes };

        if (next.title !== undefined) {
            assertNonEmpty(next.title, "title", "MISSING_TITLE");
            next.title = next.title.trim();
        }

        if (next.milestoneId !== undefined) {
            await assertMilestoneOwned(next.milestoneId, userId);
        }

        return TaskRepository.update(id, userId, next);
    },

    async delete(id, userId) {
        assertValidId(id);
        return TaskRepository.delete(id, userId);
    },
};