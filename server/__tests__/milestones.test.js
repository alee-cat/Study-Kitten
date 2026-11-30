import { describe, test, before, after } from "node:test";

import assert from "node:assert/strict";

import request from "supertest";

import { app } from "../src/app.js";

import { setup, teardown, registerAndLogin, createCourse, bearer } from "./helpers/test-setup.js";

let token, otherToken, studyPlan;

const createAssignment = (courseId, t = token) =>
    request(app)
        .post("/api/assignments")
        .set(bearer(t))
        .send({
            title: "Milestone Assignment",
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
            title: "Exam Study Plan",
            description: "Prepare for the exam",
        });

const createMilestone = (studyPlanId, t = token) =>
    request(app)
        .post("/api/milestones")
        .set(bearer(t))
        .send({
            studyPlanId,
            title: "Chapter Review",
            description: "Review chapters 1 through 3",
            dueDate: "2026-12-10",
        });

before(async () => {
    await setup();

    ({ token } = await registerAndLogin("milestones"));

    ({ token: otherToken } = await registerAndLogin("othermilestones"));

    const course = await createCourse(token);

    const assignment = await createAssignment(course._id);

    assert.equal(assignment.status, 201);

    const plan = await createStudyPlan(assignment.body._id);

    assert.equal(plan.status, 201);

    studyPlan = plan.body;
});

after(teardown);

describe("milestones create", () => {

    test("creates a milestone", async () => {

        const res = await createMilestone(studyPlan._id);

        assert.equal(res.status, 201);

        assert.equal(res.body.title, "Chapter Review");

        assert.equal(res.body.dueDate, "2026-12-10");

        assert.ok(res.body._id);

    });

    test("rejects a missing title", async () => {

        const res = await request(app)

            .post("/api/milestones")

            .set(bearer(token))

            .send({
                studyPlanId: studyPlan._id,
                dueDate: "2026-12-10",
            });

        assert.equal(res.status, 400);

        assert.equal(res.body.error.code, "MISSING_TITLE");

    });

    test("rejects a missing due date", async () => {

        const res = await request(app)

            .post("/api/milestones")

            .set(bearer(token))

            .send({
                studyPlanId: studyPlan._id,
                title: "No Date",
            });

        assert.equal(res.status, 400);

        assert.equal(res.body.error.code, "MISSING_DUE_DATE");

    });

    test("rejects an invalid study plan", async () => {

        const res = await createMilestone("000000000000000000000000");

        assert.equal(res.status, 400);

        assert.equal(res.body.error.code, "INVALID_STUDY_PLAN");

    });

    test("rejects another user's study plan", async () => {

        const res = await createMilestone(studyPlan._id, otherToken);

        assert.equal(res.status, 400);

        assert.equal(res.body.error.code, "INVALID_STUDY_PLAN");

    });

    test("requires auth", async () => {

        const res = await request(app)

            .post("/api/milestones")

            .send({
                studyPlanId: studyPlan._id,
                title: "No Auth",
                dueDate: "2026-12-10",
            });

        assert.equal(res.status, 401);

    });

});

describe("milestones read", () => {

    test("lists milestones", async () => {

        const res = await request(app)

            .get("/api/milestones")

            .set(bearer(token));

        assert.equal(res.status, 200);

        assert.ok(res.body.length >= 1);

    });

    test("filters milestones by study plan", async () => {

        const res = await request(app)

            .get(`/api/milestones?studyPlanId=${studyPlan._id}`)

            .set(bearer(token));

        assert.equal(res.status, 200);

        assert.ok(res.body.every((milestone) => milestone.studyPlanId === studyPlan._id));

    });

    test("rejects a malformed study plan filter", async () => {

        const res = await request(app)

            .get("/api/milestones?studyPlanId=abc")

            .set(bearer(token));

        assert.equal(res.status, 400);

        assert.equal(res.body.error.code, "INVALID_STUDY_PLAN");

    });

    test("only lists the current user's milestones", async () => {

        const res = await request(app)

            .get("/api/milestones")

            .set(bearer(otherToken));

        assert.equal(res.status, 200);

        assert.deepEqual(res.body, []);

    });

    test("gets one milestone", async () => {

        const made = await createMilestone(studyPlan._id);

        const res = await request(app)

            .get(`/api/milestones/${made.body._id}`)

            .set(bearer(token));

        assert.equal(res.status, 200);

        assert.equal(res.body.title, "Chapter Review");

    });

});

describe("milestones update", () => {

    test("updates a milestone", async () => {

        const made = await createMilestone(studyPlan._id);

        const res = await request(app)

            .patch(`/api/milestones/${made.body._id}`)

            .set(bearer(token))

            .send({
                title: "Updated Milestone",
                description: "Updated description",
                dueDate: "2026-12-20",
            });

        assert.equal(res.status, 200);

        assert.equal(res.body.title, "Updated Milestone");

        assert.equal(res.body.description, "Updated description");

        assert.equal(res.body.dueDate, "2026-12-20");

    });

    test("rejects an empty title on update", async () => {

        const made = await createMilestone(studyPlan._id);

        const res = await request(app)

            .patch(`/api/milestones/${made.body._id}`)

            .set(bearer(token))

            .send({ title: "   " });

        assert.equal(res.status, 400);

        assert.equal(res.body.error.code, "MISSING_TITLE");

    });

    test("rejects an empty due date on update", async () => {

        const made = await createMilestone(studyPlan._id);

        const res = await request(app)

            .patch(`/api/milestones/${made.body._id}`)

            .set(bearer(token))

            .send({ dueDate: "" });

        assert.equal(res.status, 400);

        assert.equal(res.body.error.code, "MISSING_DUE_DATE");

    });

    test("another user cannot update it", async () => {

        const made = await createMilestone(studyPlan._id);

        const res = await request(app)

            .patch(`/api/milestones/${made.body._id}`)

            .set(bearer(otherToken))

            .send({ title: "Hacked" });

        assert.equal(res.status, 404);

    });

    test("rejects an invalid milestone id", async () => {

        const res = await request(app)

            .patch("/api/milestones/not-an-id")

            .set(bearer(token))

            .send({ title: "Updated" });

        assert.equal(res.status, 400);

        assert.equal(res.body.error.code, "INVALID_ID");

    });

});

describe("milestones delete", () => {

    test("deletes a milestone", async () => {

        const made = await createMilestone(studyPlan._id);

        const res = await request(app)

            .delete(`/api/milestones/${made.body._id}`)

            .set(bearer(token));

        assert.equal(res.status, 204);

        const again = await request(app)

            .delete(`/api/milestones/${made.body._id}`)

            .set(bearer(token));

        assert.equal(again.status, 404);

    });

    test("another user cannot delete it", async () => {

        const made = await createMilestone(studyPlan._id);

        const res = await request(app)

            .delete(`/api/milestones/${made.body._id}`)

            .set(bearer(otherToken));

        assert.equal(res.status, 404);

    });

});