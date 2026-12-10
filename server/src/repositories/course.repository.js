import { ObjectId } from 'mongodb';
import { courses, tasks, assignments, studyPlans } from "../../mongodb/collection.js";

export const CourseRepository = {
    async create({ userId, title, professor }) {
        const doc = { userId, title, professor };
        const result = await courses().insertOne(doc);
        return {
            _id: result.insertedId, ...doc };
    },

    async listByUser(userId) {
        return courses().find({ userId }).sort({ name: 1 }).toArray();
    },

    async findOwned(id, userId) {
        return courses().findOne({ _id: new ObjectId(id), userId });
    },

    async update(id, userId, changes) {
        const allowed = ["title", "professor"];
        const $set = {};
        for (const key of allowed) {
            if (changes[key] !== undefined) $set[key] = changes[key];
        }
        if (Object.keys($set).length === 0) return null;

        return courses().findOneAndUpdate(
            { _id: new ObjectId(id), userId },
            { $set },
            { returnDocument: "after" }
        );
    },

    async delete(id, userId) {
        const courseId = new ObjectId(id);

        const course = await courses().findOne({
            _id: courseId,
            userId,
        });

        if (!course) return false;

        const courseAssignments = await assignments()
            .find({
                courseId,
                userId,
            })
            .project({ _id: 1 })
            .toArray();

        const assignmentIds = courseAssignments.map(
            (assignment) => assignment._id
        );

        if (assignmentIds.length > 0) {
            await studyPlans().deleteMany({
                assignmentId: { $in: assignmentIds },
                userId,
            });

            await assignments().deleteMany({
                _id: { $in: assignmentIds },
                userId,
            });
        }

        await tasks().deleteMany({
            courseId,
            userId,
        });

        const result = await courses().deleteOne({
            _id: courseId,
            userId,
        });

        return result.deletedCount === 1;
    },
};