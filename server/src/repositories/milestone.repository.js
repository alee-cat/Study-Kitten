import { ObjectId } from "mongodb";
import { milestones } from "../../mongodb/collection.js";

const toId = (id) => (id == null ? null : new ObjectId(id));

export const MilestoneRepository = {
    async create({ userId, studyPlanId, title, description, dueDate }) {
        const doc = {
            userId,
            studyPlanId: toId(studyPlanId),
            title,
            description,
            dueDate,
            completed: false,
        };

        const result = await milestones().insertOne(doc);
        return { _id: result.insertedId, ...doc };
    },

    async listByUser(userId, { studyPlanId } = {}) {
        const match = { userId };

        if (studyPlanId) {
            match.studyPlanId = new ObjectId(studyPlanId);
        }

        return milestones().find(match).sort({ dueDate: 1 }).toArray();
    },

    async findOwned(id, userId) {
        return milestones().findOne({
            _id: new ObjectId(id),
            userId,
        });
    },

    async update(id, userId, changes) {
        const allowed = [
            "studyPlanId",
            "title",
            "description",
            "dueDate",
            "completed",
        ];

        const $set = {};

        for (const key of allowed) {
            if (changes[key] !== undefined) {
                $set[key] =
                    key === "studyPlanId"
                        ? toId(changes[key])
                        : changes[key];
            }
        }

        if (Object.keys($set).length === 0) return null;

        return milestones().findOneAndUpdate(
            {
                _id: new ObjectId(id),
                userId,
            },
            { $set },
            { returnDocument: "after" }
        );
    },

    async delete(id, userId) {
        const result = await milestones().deleteOne({
            _id: new ObjectId(id),
            userId,
        });

        return result.deletedCount === 1;
    },
};