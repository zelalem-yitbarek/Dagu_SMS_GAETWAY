import request from "supertest";
import mongoose from "mongoose";
import { describe, expect, it } from "vitest";
import { createApp } from "../src/app.js";
import { asAdmin } from "./helpers.js";

const app = createApp();
const admin = asAdmin(app);
const BASE = "/api/v1/blog-categories";
const missingId = () => new mongoose.Types.ObjectId().toString();

async function makeCategory(name = "SMS Marketing", url = "sms-marketing") {
  const res = await admin.post(BASE).send({ name, url });
  expect(res.status).toBe(201);
  return res.body.data._id as string;
}

describe("/api/v1/blog-categories", () => {
  it("creates a category (active by default) with the standard response shape", async () => {
    const res = await admin.post(BASE).send({ name: "  SMS Marketing ", url: " sms-marketing " });
    expect(res.status).toBe(201);
    expect(res.body).toMatchObject({
      success: true,
      message: "Blog category created successfully",
      data: { name: "SMS Marketing", url: "sms-marketing", status: "active" },
    });
  });

  it("rejects bad bodies and duplicate names or URLs (any case)", async () => {
    const bad = await admin.post(BASE).send({ name: "S" });
    expect(bad.status).toBe(400);
    expect(bad.body.message).toBe("Validation failed");

    await makeCategory();
    const dupName = await admin.post(BASE).send({ name: "sms marketing", url: "other" });
    expect(dupName.status).toBe(409);
    const dupUrl = await admin.post(BASE).send({ name: "Other", url: "SMS-Marketing" });
    expect(dupUrl.status).toBe(409);
  });

  it("lists sorted by name, filters by status, and gets one (all public)", async () => {
    const otp = await makeCategory("OTP", "otp");
    await makeCategory("API Guides", "api-guides");
    await admin.patch(`${BASE}/${otp}`).send({ status: "inactive" });

    const list = await request(app).get(BASE);
    expect(list.status).toBe(200);
    expect(list.body.data.map((c: { name: string }) => c.name)).toEqual(["API Guides", "OTP"]);

    const active = await request(app).get(`${BASE}?status=active`);
    expect(active.body.data).toHaveLength(1);
    expect((await request(app).get(`${BASE}?status=nope`)).status).toBe(400);

    const one = await request(app).get(`${BASE}/${otp}`);
    expect(one.status).toBe(200);
    expect(one.body.data.status).toBe("inactive");
  });

  it("updates only what is sent, with no false 409 when other categories exist", async () => {
    const otp = await makeCategory("OTP", "otp");
    await makeCategory("API Guides", "api-guides");

    // Status only: this used to fail with 'A blog category named "undefined" already exists'
    const statusOnly = await admin.patch(`${BASE}/${otp}`).send({ status: "blocked" });
    expect(statusOnly.status).toBe(200);
    expect(statusOnly.body.data).toMatchObject({ name: "OTP", url: "otp", status: "blocked" });

    expect((await admin.patch(`${BASE}/${otp}`).send({ name: "api guides" })).status).toBe(409);
    expect((await admin.patch(`${BASE}/${otp}`).send({ url: "API-GUIDES" })).status).toBe(409);
    expect((await admin.patch(`${BASE}/${otp}`).send({ name: "OTP", url: "otp" })).status).toBe(200);
    expect((await admin.patch(`${BASE}/${otp}`).send({})).status).toBe(400);
  });

  it("deletes, and handles bad or missing ids", async () => {
    const otp = await makeCategory("OTP", "otp");
    const del = await admin.delete(`${BASE}/${otp}`);
    expect(del.status).toBe(200);
    expect(del.body.message).toBe("Blog category deleted successfully");
    expect((await request(app).get(`${BASE}/${otp}`)).status).toBe(404);

    expect((await request(app).get(`${BASE}/abc`)).status).toBe(400);
    expect((await admin.patch(`${BASE}/${missingId()}`).send({ status: "active" })).status).toBe(404);
    expect((await admin.delete(`${BASE}/${missingId()}`)).status).toBe(404);
  });

  it("needs an admin to create, update or delete", async () => {
    const otp = await makeCategory("OTP", "otp");
    expect((await request(app).post(BASE).send({ name: "X Category", url: "x" })).status).toBe(401);
    expect((await request(app).patch(`${BASE}/${otp}`).send({ status: "blocked" })).status).toBe(401);
    expect((await request(app).delete(`${BASE}/${otp}`)).status).toBe(401);
  });
});
