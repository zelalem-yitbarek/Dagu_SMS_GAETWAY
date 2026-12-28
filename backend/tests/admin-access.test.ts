import request from "supertest";
import mongoose from "mongoose";
import { describe, expect, it } from "vitest";
import { createApp } from "../src/app.js";
import { signToken } from "../src/modules/users/user.service.js";
import { UserModel } from "../src/modules/users/user.model.js";
import { RegionModel } from "../src/modules/regions/region.model.js";
import { TEST_ADMIN_ID, adminToken } from "./helpers.js";

const app = createApp();
const anyId = () => new mongoose.Types.ObjectId().toString();

async function normalUserToken() {
  const user = await UserModel.create({
    firstName: "Abebe",
    lastName: "Kebede",
    userName: "abebe.k",
    email: "abebe@example.com",
    phoneNumber: "+251911223344",
    password: "not-a-real-hash",
  });
  return signToken(user);
}

// Every route that changes data
const protectedRoutes: Array<["post" | "patch" | "delete", string]> = [
  ["post", "/api/v1/blog"],
  ["post", "/api/v1/regions"],
  ["patch", `/api/v1/regions/${anyId()}`],
  ["delete", `/api/v1/regions/${anyId()}`],
  ["post", "/api/v1/cities"],
  ["patch", `/api/v1/cities/${anyId()}`],
  ["delete", `/api/v1/cities/${anyId()}`],
  ["post", "/api/v1/subcities"],
  ["patch", `/api/v1/subcities/${anyId()}`],
  ["delete", `/api/v1/subcities/${anyId()}`],
  ["post", "/api/v1/woredas"],
  ["patch", `/api/v1/woredas/${anyId()}`],
  ["delete", `/api/v1/woredas/${anyId()}`],
  ["post", "/api/v1/currencies"],
  ["patch", `/api/v1/currencies/${anyId()}`],
];

describe("admin-only routes", () => {
  it.each(protectedRoutes)("%s %s needs a login (401)", async (method, url) => {
    const res = await request(app)[method](url).send({ name: "Anything" });
    expect(res.status).toBe(401);
    expect(res.body.message).toContain("You must be logged in");
  });

  it.each(protectedRoutes)("%s %s refuses a normal user (403)", async (method, url) => {
    const token = await normalUserToken();
    const res = await request(app)[method](url).set("Authorization", `Bearer ${token}`).send({ name: "Anything" });
    expect(res.status).toBe(403);
    expect(res.body.message).toBe("You do not have permission to do this");
  });

  it("lets an admin create, and nothing is created for anyone else", async () => {
    const userToken = await normalUserToken();
    await request(app).post("/api/v1/regions").send({ name: "Oromia", code: "ORO" });
    await request(app).post("/api/v1/regions").set("Authorization", `Bearer ${userToken}`).send({ name: "Oromia", code: "ORO" });
    expect(await RegionModel.countDocuments()).toBe(0);

    const res = await request(app)
      .post("/api/v1/regions")
      .set("Authorization", `Bearer ${adminToken()}`)
      .send({ name: "Oromia", code: "ORO" });
    expect(res.status).toBe(201);
    expect(await RegionModel.countDocuments()).toBe(1);
  });

  it("refuses an admin who has since been blocked or demoted", async () => {
    const token = adminToken();
    await UserModel.updateOne({ _id: TEST_ADMIN_ID }, { role: "user" });
    const demoted = await request(app).post("/api/v1/regions").set("Authorization", `Bearer ${token}`).send({ name: "Oromia", code: "ORO" });
    expect(demoted.status).toBe(403);

    await UserModel.updateOne({ _id: TEST_ADMIN_ID }, { role: "admin", status: "blocked" });
    const blocked = await request(app).post("/api/v1/regions").set("Authorization", `Bearer ${token}`).send({ name: "Oromia", code: "ORO" });
    expect(blocked.status).toBe(403);
  });

  it.each(["/api/v1/blog", "/api/v1/regions", "/api/v1/cities", "/api/v1/subcities", "/api/v1/woredas", "/api/v1/currencies"])(
    "GET %s stays public",
    async (url) => {
      const res = await request(app).get(url);
      expect(res.status).toBe(200);
    },
  );
});
