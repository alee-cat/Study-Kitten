import { describe, test, before, after } from "node:test";

import assert from "node:assert/strict";

import request from "supertest";

import { app } from "../src/app.js";

import { setup, teardown, registerAndLogin, createCourse, bearer } from "./helpers/test-setup.js";

let token, otherToken, assignment;

const createAssignment = (courseId, t = token) =>
    request(app)
        .post("/api/assignments")
        .set(bearer(t))
        .send({
            title: "Study Plan Assignment",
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
            title: "Final Exam Study Plan",
            description: "Prepare for the final exam",
        });

before(async () => {
    await setup();

    ({ token } = await registerAndLogin("studyplans"));

    ({ token: otherToken } = await registerAndLogin("otherstudyplans"));

    const course = await createCourse(token);

    const created = await createAssignment(course._id);

    assert.equal(created.status, 201);

    assignment = created.body;
});

after(teardown);

describe("study plans create", () => {

    test("creates a study plan", async () => {

        const res = await createStudyPlan(assignment._id);

        assert.equal(res.status, 201);

        assert.equal(res.body.title, "Final Exam Study Plan");

        assert.ok(res.body._id);

    });

    test("rejects a missing title", async () => {

        const res = await request(app)

            .post("/api/study-plans")

            .set(bearer(token))

            .send({ assignmentId: assignment._id });

        assert.equal(res.status, 400);

        assert.equal(res.body.error.code, "MISSING_TITLE");

    });

    test("rejects an invalid assignment", async () => {

        const res = await createStudyPlan("000000000000000000000000");

        assert.equal(res.status, 400);

        assert.equal(res.body.error.code, "INVALID_ASSIGNMENT");

    });

    test("rejects another user's assignment", async () => {

        const res = await createStudyPlan(assignment._id, otherToken);

        assert.equal(res.status, 400);

        assert.equal(res.body.error.code, "INVALID_ASSIGNMENT");

    });

    test("requires auth", async () => {

        const res = await request(app)

            .post("/api/study-plans")

            .send({ assignmentId: assignment._id, title: "No Auth" });

        assert.equal(res.status, 401);

    });

});

describe("study plans read", () => {

    test("lists study plans", async () => {

        const res = await request(app)

            .get("/api/study-plans")

            .set(bearer(token));

        assert.equal(res.status, 200);

        assert.ok(res.body.length >= 1);

        assert.ok(res.body[0].assignment);

    });

    test("filters study plans by assignment", async () => {

        const res = await request(app)

            .get(`/api/study-plans?assignmentId=${assignment._id}`)

            .set(bearer(token));

        assert.equal(res.status, 200);

        assert.ok(res.body.every((plan) => plan.assignmentId === assignment._id));

    });

    test("rejects a malformed assignmentId filter", async () => {

        const res = await request(app)

            .get("/api/study-plans?assignmentId=abc")

            .set(bearer(token));

        assert.equal(res.status, 400);

        assert.equal(res.body.error.code, "INVALID_ASSIGNMENT");

    });

    test("only lists the current user's study plans", async () => {

        const res = await request(app)

            .get("/api/study-plans")

            .set(bearer(otherToken));

        assert.equal(res.status, 200);

        assert.deepEqual(res.body, []);

    });

});

describe("study plans update", () => {

    test("updates a study plan", async () => {

        const made = await createStudyPlan(assignment._id);

        const res = await request(app)

            .patch(`/api/study-plans/${made.body._id}`)

            .set(bearer(token))

            .send({ title: "Updated Study Plan", description: "Updated description" });

        assert.equal(res.status, 200);

        assert.equal(res.body.title, "Updated Study Plan");

        assert.equal(res.body.description, "Updated description");

    });

    test("another user cannot update it", async () => {

        const made = await createStudyPlan(assignment._id);

        const res = await request(app)

            .patch(`/api/study-plans/${made.body._id}`)

            .set(bearer(otherToken))

            .send({ title: "Hacked" });

        assert.equal(res.status, 404);

    });

    test("rejects an invalid study plan id", async () => {

        const res = await request(app)

            .patch("/api/study-plans/not-an-id")

            .set(bearer(token))

            .send({ title: "Updated" });

        assert.equal(res.status, 400);

        assert.equal(res.body.error.code, "INVALID_ID");

    });

});

describe("study plans delete", () => {

    test("deletes a study plan", async () => {

        const made = await createStudyPlan(assignment._id);

        const res = await request(app)

            .delete(`/api/study-plans/${made.body._id}`)

            .set(bearer(token));

        assert.equal(res.status, 204);

        const again = await request(app)

            .delete(`/api/study-plans/${made.body._id}`)

            .set(bearer(token));

        assert.equal(again.status, 404);

    });

    test("another user cannot delete it", async () => {

        const made = await createStudyPlan(assignment._id);

        const res = await request(app)

            .delete(`/api/study-plans/${made.body._id}`)

            .set(bearer(otherToken));

        assert.equal(res.status, 404);

    });

});