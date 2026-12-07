import { ObjectId } from "mongodb";
import { studyPlans } from "../../mongodb/collection.js";

const toId = (id) => (id == null ? null : new ObjectId(id));

export const StudyPlanRepository = {
    async create({ userId, assignmentId, title, description }) {
        const doc = {
            userId,
            assignmentId: toId(assignmentId),
            title,
            description,
        };

        const result = await studyPlans().insertOne(doc);
        return { _id: result.insertedId, ...doc };
    },

    async listByUser(userId, { assignmentId } = {}) {
        const match = { userId };

        if (assignmentId) {
            match.assignmentId = new ObjectId(assignmentId);
        }

        return studyPlans().aggregate([
            { $match: match },
            {
                $lookup: {
                    from: "assignments",
                    localField: "assignmentId",
                    foreignField: "_id",
                    as: "assignment",
                },
            },
            {
                $unwind: {
                    path: "$assignment",
                    preserveNullAndEmptyArrays: true,
                },
            },
            { $project: { "assignment.userId": 0 } },
        ]).toArray();
    },

    async findOwned(id, userId) {
        const [doc] = await studyPlans().aggregate([
            {
                $match: {
                    _id: new ObjectId(id),
                    userId,
                },
            },
            {
                $lookup: {
                    from: "assignments",
                    localField: "assignmentId",
                    foreignField: "_id",
                    as: "assignment",
                },
            },
            {
                $unwind: {
                    path: "$assignment",
                    preserveNullAndEmptyArrays: true,
                },
            },
            { $project: { "assignment.userId": 0 } },
        ]).toArray();

        return doc ?? null;
    },

    async update(id, userId, changes) {
        const allowed = [
            "assignmentId",
            "title",
            "description",
        ];

        const $set = {};

        for (const key of allowed) {
            if (changes[key] !== undefined) {
                $set[key] =
                    key === "assignmentId"
                        ? toId(changes[key])
                        : changes[key];
            }
        }

        if (Object.keys($set).length === 0) return null;

        return studyPlans().findOneAndUpdate(
            {
                _id: new ObjectId(id),
                userId,
            },
            { $set },
            { returnDocument: "after" }
        );
    },

    async delete(id, userId) {
        const result = await studyPlans().deleteOne({
            _id: new ObjectId(id),
            userId,
        });

        return result.deletedCount === 1;
    },
};