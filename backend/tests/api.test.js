process.env.NODE_ENV = "test";

const { describe, it, before, after } = require("node:test");
const assert = require("node:assert/strict");
const request = require("supertest");
const bcrypt = require("bcrypt");

const app = require("../app");
const pool = require("../config/db");

describe("ChildShield Backend API & Security Integration Tests", () => {
    const suffix = Date.now();
    const createdUserIds = [];
    const createdReportIds = [];

    let parentToken = "";
    let parentId = null;
    let otherParentToken = "";
    let policeToken = "";
    let policeId = null;
    let adminToken = "";
    let adminId = null;
    let reportId = null;
    let sightingId = null;

    before(async () => {
        const hashed = await bcrypt.hash("StrongPass123!", 10);

        const adminRes = await pool.query(
            `INSERT INTO users (full_name, email, password, phone, role)
             VALUES ($1, $2, $3, $4, 'admin')
             RETURNING id;`,
            ["Test Admin", `admin_${suffix}@test.local`, hashed, "9990001111"]
        );
        adminId = adminRes.rows[0].id;
        createdUserIds.push(adminId);

        const adminLogin = await request(app).post("/api/auth/login").send({
            email: `admin_${suffix}@test.local`,
            password: "StrongPass123!"
        });
        assert.equal(adminLogin.status, 200);
        adminToken = adminLogin.body.token;
    });

    after(async () => {
        if (createdReportIds.length > 0) {
            await pool.query(
                `DELETE FROM missing_children WHERE id = ANY($1::int[]);`,
                [createdReportIds]
            );
        }
        if (createdUserIds.length > 0) {
            await pool.query(
                `DELETE FROM users WHERE id = ANY($1::int[]);`,
                [createdUserIds]
            );
        }
        await pool.end();
    });

    it("GET /api/health returns 200 OK", async () => {
        const res = await request(app).get("/api/health");
        assert.equal(res.status, 200);
        assert.equal(res.body.success, true);
        assert.equal(res.body.status, "ok");
    });

    it("GET /api/children/summary returns aggregate public counts without PII", async () => {
        const res = await request(app).get("/api/children/summary");
        assert.equal(res.status, 200);
        assert.equal(res.body.success, true);
        assert.equal(typeof res.body.summary.total_reports, "number");
        assert.equal(typeof res.body.summary.active_cases, "number");
    });

    it("POST /api/auth/register ignores privileged role injection and creates parent", async () => {
        const res = await request(app).post("/api/auth/register").send({
            full_name: "Test Parent",
            email: `parent_${suffix}@test.local`,
            password: "Password123!",
            phone: "9876543210",
            role: "admin"
        });

        assert.equal(res.status, 201);
        assert.equal(res.body.success, true);
        assert.equal(res.body.user.role, "parent");
        parentId = res.body.user.id;
        createdUserIds.push(parentId);
    });

    it("POST /api/auth/register rejects duplicate email with 409", async () => {
        const res = await request(app).post("/api/auth/register").send({
            full_name: "Duplicate Parent",
            email: `parent_${suffix}@test.local`,
            password: "Password123!"
        });
        assert.equal(res.status, 409);
        assert.equal(res.body.success, false);
    });

    it("POST /api/auth/register rejects weak password", async () => {
        const res = await request(app).post("/api/auth/register").send({
            full_name: "Weak Pass User",
            email: `weak_${suffix}@test.local`,
            password: "123"
        });
        assert.equal(res.status, 400);
    });

    it("POST /api/auth/login works with valid credentials and rejects wrong password", async () => {
        const badRes = await request(app).post("/api/auth/login").send({
            email: `parent_${suffix}@test.local`,
            password: "WrongPassword!"
        });
        assert.equal(badRes.status, 401);

        const okRes = await request(app).post("/api/auth/login").send({
            email: `parent_${suffix}@test.local`,
            password: "Password123!"
        });
        assert.equal(okRes.status, 200);
        assert.ok(okRes.body.token);
        assert.equal(okRes.body.user.role, "parent");
        parentToken = okRes.body.token;
    });

    it("GET/PATCH /api/auth/profile updates parent profile safely", async () => {
        const getRes = await request(app)
            .get("/api/auth/profile")
            .set("Authorization", `Bearer ${parentToken}`);
        assert.equal(getRes.status, 200);
        assert.equal(getRes.body.user.email, `parent_${suffix}@test.local`);

        const patchRes = await request(app)
            .patch("/api/auth/profile")
            .set("Authorization", `Bearer ${parentToken}`)
            .send({ full_name: "Updated Parent Name", phone: "9876500000" });
        assert.equal(patchRes.status, 200);
        assert.equal(patchRes.body.user.full_name, "Updated Parent Name");
    });

    it("Admin creates a police account securely via POST /api/admin/users", async () => {
        const nonAdminRes = await request(app)
            .post("/api/admin/users")
            .set("Authorization", `Bearer ${parentToken}`)
            .send({
                full_name: "Unauthorized Officer",
                email: `unauth_${suffix}@test.local`,
                password: "Password123!",
                role: "police"
            });
        assert.equal(nonAdminRes.status, 403);

        const adminRes = await request(app)
            .post("/api/admin/users")
            .set("Authorization", `Bearer ${adminToken}`)
            .send({
                full_name: "Officer Test",
                email: `police_${suffix}@test.local`,
                password: "Password123!",
                phone: "9110002222",
                role: "police"
            });
        assert.equal(adminRes.status, 201);
        assert.equal(adminRes.body.user.role, "police");
        policeId = adminRes.body.user.id;
        createdUserIds.push(policeId);

        const policeLogin = await request(app).post("/api/auth/login").send({
            email: `police_${suffix}@test.local`,
            password: "Password123!"
        });
        assert.equal(policeLogin.status, 200);
        policeToken = policeLogin.body.token;
    });

    it("POST /api/auth/verify succeeds for parent, police, and admin", async () => {
        for (const token of [parentToken, policeToken, adminToken]) {
            const res = await request(app)
                .post("/api/auth/verify")
                .set("Authorization", `Bearer ${token}`)
                .send({});
            assert.equal(res.status, 200);
            assert.equal(res.body.success, true);
        }
    });

    it("Parent submits missing-child report and rejects invalid file MIME type", async () => {
        const badFileRes = await request(app)
            .post("/api/children/report")
            .set("Authorization", `Bearer ${parentToken}`)
            .field("child_name", "Test Child")
            .field("age", "8")
            .field("gender", "Male")
            .field("last_seen_location", "Central Park")
            .field("last_seen_date", "2026-12-01")
            .attach("photo", Buffer.from("not an image"), {
                filename: "malicious.txt",
                contentType: "text/plain"
            });
        assert.equal(badFileRes.status, 400);

        const invalidAgeRes = await request(app)
            .post("/api/children/report")
            .set("Authorization", `Bearer ${parentToken}`)
            .send({
                child_name: "Test Child",
                age: 25,
                gender: "Male",
                last_seen_location: "Central Park",
                last_seen_date: "2026-12-01"
            });
        assert.equal(invalidAgeRes.status, 400);

        const okRes = await request(app)
            .post("/api/children/report")
            .set("Authorization", `Bearer ${parentToken}`)
            .send({
                child_name: "Aarav Test",
                age: 7,
                gender: "Male",
                last_seen_location: "Metro Station Gate 2",
                last_seen_date: "2026-12-01",
                description: "Wearing blue jacket",
                latitude: "12.9716",
                longitude: "77.5946"
            });
        assert.equal(okRes.status, 201);
        assert.equal(okRes.body.success, true);
        reportId = okRes.body.report.id;
        createdReportIds.push(reportId);
    });

    it("Parent views own report & history, while another parent is denied (403)", async () => {
        const reg2 = await request(app).post("/api/auth/register").send({
            full_name: "Other Parent",
            email: `other_${suffix}@test.local`,
            password: "Password123!"
        });
        createdUserIds.push(reg2.body.user.id);
        const log2 = await request(app).post("/api/auth/login").send({
            email: `other_${suffix}@test.local`,
            password: "Password123!"
        });
        otherParentToken = log2.body.token;

        const ownRes = await request(app)
            .get(`/api/children/${reportId}`)
            .set("Authorization", `Bearer ${parentToken}`);
        assert.equal(ownRes.status, 200);
        assert.equal(ownRes.body.report.child_name, "Aarav Test");

        const forbiddenRes = await request(app)
            .get(`/api/children/${reportId}`)
            .set("Authorization", `Bearer ${otherParentToken}`);
        assert.equal(forbiddenRes.status, 403);

        const histRes = await request(app)
            .get(`/api/children/${reportId}/history`)
            .set("Authorization", `Bearer ${parentToken}`);
        assert.equal(histRes.status, 200);
        assert.ok(histRes.body.history.length >= 1);
    });

    it("Police dashboard, pagination, verification, and status update record history + notifications", async () => {
        const dashRes = await request(app)
            .get("/api/police/dashboard")
            .set("Authorization", `Bearer ${policeToken}`);
        assert.equal(dashRes.status, 200);
        assert.equal(typeof dashRes.body.dashboard.total_reports, "number");

        const listRes = await request(app)
            .get("/api/police/reports?page=1&limit=5&status=missing")
            .set("Authorization", `Bearer ${policeToken}`);
        assert.equal(listRes.status, 200);
        assert.ok(listRes.body.pagination);

        const verifyRes = await request(app)
            .patch(`/api/police/reports/${reportId}/verify`)
            .set("Authorization", `Bearer ${policeToken}`)
            .send({
                verification_status: "verified",
                verification_notes: "Confirmed with local station"
            });
        assert.equal(verifyRes.status, 200);
        assert.equal(verifyRes.body.report.verification_status, "verified");

        const statusRes = await request(app)
            .patch(`/api/police/reports/${reportId}/status`)
            .set("Authorization", `Bearer ${policeToken}`)
            .send({
                status: "under_investigation",
                notes: "Field team dispatched"
            });
        assert.equal(statusRes.status, 200);
        assert.equal(statusRes.body.report.status, "under_investigation");

        const histRes = await request(app)
            .get(`/api/children/${reportId}/history`)
            .set("Authorization", `Bearer ${policeToken}`);
        assert.equal(histRes.status, 200);
        assert.equal(histRes.body.history[0].new_status, "under_investigation");
        assert.equal(histRes.body.history[0].notes, "Field team dispatched");

        const notifRes = await request(app)
            .get("/api/notifications")
            .set("Authorization", `Bearer ${parentToken}`);
        assert.equal(notifRes.status, 200);
        assert.ok(notifRes.body.notifications.length >= 2);

        const unreadRes = await request(app)
            .get("/api/notifications/unread-count")
            .set("Authorization", `Bearer ${parentToken}`);
        assert.equal(unreadRes.status, 200);
        assert.ok(unreadRes.body.unread_count >= 2);
    });

    it("Sighting submission and police review workflow works end-to-end", async () => {
        const submitRes = await request(app)
            .post(`/api/sightings/report/${reportId}`)
            .set("Authorization", `Bearer ${otherParentToken}`)
            .send({
                sighting_location: "City Bus Terminal",
                sighting_date: "2026-12-02T10:30",
                description: "Seen near ticket counter",
                contact_info: "9000012345"
            });
        assert.equal(submitRes.status, 201);
        sightingId = submitRes.body.sighting.id;

        const reviewRes = await request(app)
            .patch(`/api/sightings/${sightingId}/review`)
            .set("Authorization", `Bearer ${policeToken}`)
            .send({
                status: "verified",
                review_notes: "CCTV confirmed sighting"
            });
        assert.equal(reviewRes.status, 200);
        assert.equal(reviewRes.body.sighting.status, "verified");

        const parentSightings = await request(app)
            .get(`/api/sightings/report/${reportId}`)
            .set("Authorization", `Bearer ${parentToken}`);
        assert.equal(parentSightings.status, 200);
        assert.equal(parentSightings.body.sightings.length, 1);
    });

    it("Admin can deactivate and reactivate accounts and monitor activity", async () => {
        const deactivateRes = await request(app)
            .patch(`/api/admin/users/${policeId}/status`)
            .set("Authorization", `Bearer ${adminToken}`)
            .send({ is_active: false });
        assert.equal(deactivateRes.status, 200);
        assert.equal(deactivateRes.body.user.is_active, false);

        const blockedReq = await request(app)
            .get("/api/police/dashboard")
            .set("Authorization", `Bearer ${policeToken}`);
        assert.equal(blockedReq.status, 403);

        const blockedLogin = await request(app).post("/api/auth/login").send({
            email: `police_${suffix}@test.local`,
            password: "Password123!"
        });
        assert.equal(blockedLogin.status, 403);

        const reactivateRes = await request(app)
            .patch(`/api/admin/users/${policeId}/status`)
            .set("Authorization", `Bearer ${adminToken}`)
            .send({ is_active: true });
        assert.equal(reactivateRes.status, 200);

        const activityRes = await request(app)
            .get("/api/admin/activity?limit=10")
            .set("Authorization", `Bearer ${adminToken}`);
        assert.equal(activityRes.status, 200);
        assert.ok(Array.isArray(activityRes.body.activity));
    });

    it("Invalid ID params return clean 400 JSON without exposing DB errors", async () => {
        const res = await request(app)
            .get("/api/children/not-a-number")
            .set("Authorization", `Bearer ${policeToken}`);
        assert.equal(res.status, 400);
        assert.equal(res.body.success, false);
    });
});
