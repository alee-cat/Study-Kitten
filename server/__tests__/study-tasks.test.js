import { describe, test, before, after } from "node:test";

import assert from "node:assert/strict";

import request from "supertest";

import { app } from "../src/app.js";

import { setup, teardown, registerAndLogin, createCourse, bearer } from "./helpers/test-setup.js";

let token, otherToken, milestone;

const createAssignment = (courseId, t = token) =>
    request(app)
        .post("/api/assignments")
        .set(bearer(t))
        .send({
            title: "Study Task Assignment",
            assignmentType: "homework",
            courseId,
            dueDate: "2026-12-15",
            completionStatus: "not_started",
        });

const createStudyPlan = (assignmentId, t = token) =>
    request(app)
        .post("/api/study-plans")
        .set(bearer(t))
        .send({
            assignmentId,
            title: "Study Plan",
            description: "Prepare for exam",
        });

const createMilestone = (studyPlanId, t = token) =>
    request(app)
        .post("/api/milestones")
        .set(bearer(t))
        .send({
            studyPlanId,
            title: "Chapter Review",
            description: "Review chapters",
            dueDate: "2026-12-10",
        });

const createTask = (milestoneId, t = token) =>
    request(app)
        .post("/api/study-tasks")
        .set(bearer(t))
        .send({
            milestoneId,
            title: "Review chapter 3",
            description: "Focus on diagrams",
        });

before(async () => {
    await setup();

    ({ token } = await registerAndLogin("studytasks"));

    ({ token: otherToken } = await registerAndLogin("otherstudytasks"));

    const course = await createCourse(token);

    const assignment = await createAssignment(course._id);

    assert.equal(assignment.status, 201);

    const plan = await createStudyPlan(assignment.body._id);

    assert.equal(plan.status, 201);

    const madeMilestone = await createMilestone(plan.body._id);

    assert.equal(madeMilestone.status, 201);

    milestone = madeMilestone.body;
});

after(teardown);

describe("study tasks create", () => {

    test("creates a study task", async () => {

        const res = await createTask(milestone._id);

        assert.equal(res.status, 201);

        assert.equal(res.body.title, "Review chapter 3");

        assert.equal(res.body.description, "Focus on diagrams");

        assert.equal(res.body.completed, false);

        assert.ok(res.body._id);

    });

    test("rejects a missing title", async () => {

        const res = await request(app)

            .post("/api/study-tasks")

            .set(bearer(token))

            .send({ milestoneId: milestone._id });

        assert.equal(res.status, 400);

        assert.equal(res.body.error.code, "MISSING_TITLE");

    });

    test("rejects an invalid milestone", async () => {

        const res = await createTask("000000000000000000000000");

        assert.equal(res.status, 400);

        assert.equal(res.body.error.code, "INVALID_MILESTONE");

    });

    test("rejects another user's milestone", async () => {

        const res = await createTask(milestone._id, otherToken);

        assert.equal(res.status, 400);

        assert.equal(res.body.error.code, "INVALID_MILESTONE");

    });

    test("requires auth", async () => {

        const res = await request(app)

            .post("/api/study-tasks")

            .send({
                milestoneId: milestone._id,
                title: "No Auth",
            });

        assert.equal(res.status, 401);

    });

});

describe("study tasks read", () => {

    test("lists study tasks", async () => {

        const res = await request(app)

            .get("/api/study-tasks")

            .set(bearer(token));

        assert.equal(res.status, 200);

        assert.ok(res.body.length >= 1);

    });

    test("filters study tasks by milestone", async () => {

        const res = await request(app)

            .get(`/api/study-tasks?milestoneId=${milestone._id}`)

            .set(bearer(token));

        assert.equal(res.status, 200);

        assert.ok(res.body.every((task) => task.milestoneId === milestone._id));

    });

    test("rejects a malformed milestone filter", async () => {

        const res = await request(app)

            .get("/api/study-tasks?milestoneId=abc")

            .set(bearer(token));

        assert.equal(res.status, 400);

        assert.equal(res.body.error.code, "INVALID_MILESTONE");

    });

    test("only lists the current user's tasks", async () => {

        const res = await request(app)

            .get("/api/study-tasks")

            .set(bearer(otherToken));

        assert.equal(res.status, 200);

        assert.deepEqual(res.body, []);

    });

    test("gets one study task", async () => {

        const made = await createTask(milestone._id);

        const res = await request(app)

            .get(`/api/study-tasks/${made.body._id}`)

            .set(bearer(token));

        assert.equal(res.status, 200);

        assert.equal(res.body.title, "Review chapter 3");

    });

});

describe("study tasks update", () => {

    test("updates a study task", async () => {

        const made = await createTask(milestone._id);

        const res = await request(app)

            .patch(`/api/study-tasks/${made.body._id}`)

            .set(bearer(token))

            .send({
                title: "Updated task",
                description: "Updated description",
                completed: true,
            });

        assert.equal(res.status, 200);

        assert.equal(res.body.title, "Updated task");

        assert.equal(res.body.description, "Updated description");

        assert.equal(res.body.completed, true);

    });

    test("rejects an empty title on update", async () => {

        const made = await createTask(milestone._id);

        const res = await request(app)

            .patch(`/api/study-tasks/${made.body._id}`)

            .set(bearer(token))

            .send({ title: "   " });

        assert.equal(res.status, 400);

        assert.equal(res.body.error.code, "MISSING_TITLE");

    });

    test("moves a task to another owned milestone", async () => {

        const course = await createCourse(token);

        const assignment = await createAssignment(course._id);

        const plan = await createStudyPlan(assignment.body._id);

        const secondMilestone = await createMilestone(plan.body._id);

        const made = await createTask(milestone._id);

        const res = await request(app)

            .patch(`/api/study-tasks/${made.body._id}`)

            .set(bearer(token))

            .send({ milestoneId: secondMilestone.body._id });

        assert.equal(res.status, 200);

        assert.equal(res.body.milestoneId, secondMilestone.body._id);

    });

    test("cannot move a task to another user's milestone", async () => {

        const made = await createTask(milestone._id, token);

        const otherCourse = await createCourse(otherToken);

        const otherAssignment = await createAssignment(otherCourse._id, otherToken);

        const otherPlan = await createStudyPlan(otherAssignment.body._id, otherToken);

        const otherMilestone = await createMilestone(otherPlan.body._id, otherToken);

        const res = await request(app)

            .patch(`/api/study-tasks/${made.body._id}`)

            .set(bearer(token))

            .send({ milestoneId: otherMilestone.body._id });

        assert.equal(res.status, 400);

        assert.equal(res.body.error.code, "INVALID_MILESTONE");

    });

    test("another user cannot update a task", async () => {

        const made = await createTask(milestone._id);

        const res = await request(app)

            .patch(`/api/study-tasks/${made.body._id}`)

            .set(bearer(otherToken))

            .send({ title: "Hacked" });

        assert.equal(res.status, 404);

    });

    test("rejects an invalid task id", async () => {

        const res = await request(app)

            .patch("/api/study-tasks/not-an-id")

            .set(bearer(token))

            .send({ title: "Updated" });

        assert.equal(res.status, 400);

        assert.equal(res.body.error.code, "INVALID_ID");

    });

});

describe("study tasks delete", () => {

    test("deletes a study task", async () => {

        const made = await createTask(milestone._id);

        const res = await request(app)

            .delete(`/api/study-tasks/${made.body._id}`)

            .set(bearer(token));

        assert.equal(res.status, 204);

        const again = await request(app)

            .delete(`/api/study-tasks/${made.body._id}`)

            .set(bearer(token));

        assert.equal(again.status, 404);

    });

    test("another user cannot delete a task", async () => {

        const made = await createTask(milestone._id);

        const res = await request(app)

            .delete(`/api/study-tasks/${made.body._id}`)

            .set(bearer(otherToken));

        assert.equal(res.status, 404);

    });

});