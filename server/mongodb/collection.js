import { mongoDB } from "../src/db/client.js";

const users = () => mongoDB().collection("users", {
    $jsonSchema: {
        bsonType: "object",
        required: [ "email", "displayName", "passwordHash" ],
    }
});

async function createIndexes() {
    await users().createIndex({ email: 1 }, { unique: true });
}

const assignments = () => mongoDB().collection("assignments", {
    $jsonSchema: {
        bsonType: "object",
        required: [ "userId", "title", "assignmentType", "courseId", "dueDate" ]
    }
});

const courses = () => mongoDB().collection("courses");

const studyPlans = () => mongoDB().collection("studyPlans");

const milestones = () => mongoDB().collection("milestones");

const tasks = () => mongoDB().collection("tasks");

export { 
    users, 
    assignments, 
    courses, 
    studyPlans, 
    milestones, 
    tasks, 
    createIndexes 
};