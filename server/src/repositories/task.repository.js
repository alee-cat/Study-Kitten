import { ObjectId } from "mongodb";
import { tasks } from "../../mongodb/collection.js";

const toId = (id) => (id == null ? null : new ObjectId(id));

export const TaskRepository = {
    async create({ userId, milestoneId, title, description }) {
        const doc = {
            userId,
            milestoneId: toId(milestoneId),
            title,
            description,
            completed: false,
        };

        const result = await tasks().insertOne(doc);

        return { _id: result.insertedId, ...doc };
    },

    async listByUser(userId, { milestoneId } = {}) {
        const match = { userId };

        if (milestoneId) {
            match.milestoneId = new ObjectId(milestoneId);
        }

        return tasks()
            .find(match)
            .sort({ completed: 1, _id: 1 })
            .toArray();
    },

    async findOwned(id, userId) {
        return tasks().findOne({
            _id: new ObjectId(id),
            userId,
        });
    },

    async update(id, userId, changes) {
        const allowed = [
            "milestoneId",
            "title",
            "description",
            "completed",
        ];

        const $set = {};

        for (const key of allowed) {
            if (changes[key] !== undefined) {
                $set[key] =
                    key === "milestoneId"
                        ? toId(changes[key])
                        : changes[key];
            }
        }

        if (Object.keys($set).length === 0) return null;

        return tasks().findOneAndUpdate(
            {
                _id: new ObjectId(id),
                userId,
            },
            { $set },
            { returnDocument: "after" }
        );
    },

    async delete(id, userId) {
        const result = await tasks().deleteOne({
            _id: new ObjectId(id),
            userId,
        });

        return result.deletedCount === 1;
    },
};