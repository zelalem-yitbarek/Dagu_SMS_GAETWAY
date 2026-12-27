import request from "supertest";
import mongoose from "mongoose";
import { describe, expect, it } from "vitest";
import { createApp } from "../src/app.js";

const app = createApp();
const missingId = () => new mongoose.Types.ObjectId().toString();

async function makeCurrency(name = "Ethiopian Birr", code = "ETB") {
  const res = await request(app).post("/api/v1/currencies").send({ name, code });
  expect(res.status).toBe(201);
  return res.body.data._id as string;
}

describe("/api/v1/currencies", () => {
  it("creates a currency with status active by default", async () => {
    const res = await request(app).post("/api/v1/currencies").send({ name: "  Ethiopian Birr ", code: "ETB" });
    expect(res.status).toBe(201);
    expect(res.body.message).toBe("Currency created successfully");
    expect(res.body.data).toMatchObject({ name: "Ethiopian Birr", code: "ETB", status: "active" });
  });

  it("rejects invalid bodies and duplicate names or codes", async () => {
    const bad = await request(app).post("/api/v1/currencies").send({ name: "E", code: "ETBX" });
    expect(bad.status).toBe(400);
    expect(bad.body.message).toBe("Validation failed");

    await makeCurrency();
    const dupName = await request(app).post("/api/v1/currencies").send({ name: "ethiopian birr", code: "USD" });
    expect(dupName.status).toBe(409);
    const dupCode = await request(app).post("/api/v1/currencies").send({ name: "US Dollar", code: "etb" });
    expect(dupCode.status).toBe(409);
  });

  it("lists, filters by status, gets and updates", async () => {
    const birr = await makeCurrency();
    await makeCurrency("US Dollar", "USD");

    const list = await request(app).get("/api/v1/currencies");
    expect(list.status).toBe(200);
    expect(list.body.data.map((c: { name: string }) => c.name)).toEqual(["Ethiopian Birr", "US Dollar"]);

    const updated = await request(app).patch(`/api/v1/currencies/${birr}`).send({ status: "inactive" });
    expect(updated.status).toBe(200);
    expect(updated.body.data.status).toBe("inactive");

    const active = await request(app).get("/api/v1/currencies?status=active");
    expect(active.body.data).toHaveLength(1);
    expect((await request(app).get("/api/v1/currencies?status=nope")).status).toBe(400);

    const one = await request(app).get(`/api/v1/currencies/${birr}`);
    expect(one.status).toBe(200);
    expect(one.body.data.name).toBe("Ethiopian Birr");
  });

  it("handles bad ids, missing currencies, empty updates and name clashes on update", async () => {
    const birr = await makeCurrency();
    await makeCurrency("US Dollar", "USD");

    expect((await request(app).get("/api/v1/currencies/abc")).status).toBe(400);
    expect((await request(app).get(`/api/v1/currencies/${missingId()}`)).status).toBe(404);
    expect((await request(app).patch(`/api/v1/currencies/${missingId()}`).send({ status: "active" })).status).toBe(404);
    expect((await request(app).patch(`/api/v1/currencies/${birr}`).send({})).status).toBe(400);
    expect((await request(app).patch(`/api/v1/currencies/${birr}`).send({ name: "us dollar" })).status).toBe(409);
    // Renaming to its own name is fine
    expect((await request(app).patch(`/api/v1/currencies/${birr}`).send({ name: "Ethiopian Birr" })).status).toBe(200);
  });

  it("PATCH updates the same document and never creates a new one", async () => {
    const birr = await makeCurrency();
    const count = async () => (await request(app).get("/api/v1/currencies")).body.data.length;
    expect(await count()).toBe(1);

    const res = await request(app)
      .patch(`/api/v1/currencies/${birr}`)
      .send({ name: "Ethiopians Birr", code: "ETH", status: "inactive" });
    expect(res.status).toBe(200);
    expect(res.body.data._id).toBe(birr);
    expect(res.body.data).toMatchObject({ name: "Ethiopians Birr", code: "ETH", status: "inactive" });
    expect(await count()).toBe(1);

    // Missing id, unknown id, or an _id smuggled into the body: still nothing created
    expect((await request(app).patch(`/api/v1/currencies/${missingId()}`).send({ name: "Euro", code: "EUR" })).status).toBe(404);
    expect((await request(app).patch(`/api/v1/currencies/${birr}`).send({ _id: missingId(), name: "Euro" })).body.data._id).toBe(birr);
    const noId = await request(app).patch("/api/v1/currencies").send({ name: "Euro", code: "EUR" });
    expect(noId.status).toBe(400);
    expect(noId.body.message).toContain("Add the currency id");
    expect(await count()).toBe(1);
  });

  it("answers 405 for POST, PUT and DELETE on a single currency without changing data", async () => {
    const birr = await makeCurrency();
    for (const method of ["post", "put", "delete"] as const) {
      const res = await request(app)[method](`/api/v1/currencies/${birr}`).send({ name: "Euro", code: "EUR" });
      expect(res.status).toBe(405);
      expect(res.headers.allow).toBe("GET, PATCH");
    }
    const list = await request(app).get("/api/v1/currencies");
    expect(list.body.data).toHaveLength(1);
    expect(list.body.data[0].name).toBe("Ethiopian Birr");
  });
});
