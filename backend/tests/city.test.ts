import request from "supertest";
import mongoose from "mongoose";
import { describe, expect, it } from "vitest";
import { createApp } from "../src/app.js";
import { CityModel } from "../src/modules/cities/city.model.js";
import { RegionModel } from "../src/modules/regions/region.model.js";

const app = createApp();

async function makeRegion(name = "Oromia", code = "ORO") {
  const region = await RegionModel.create({ name, code });
  return region._id.toString();
}

const missingId = () => new mongoose.Types.ObjectId().toString();

describe("POST /api/v1/cities", () => {
  it("creates a city and returns its region details", async () => {
    const region = await makeRegion();
    const res = await request(app).post("/api/v1/cities").send({ name: "  Adama  ", region });

    expect(res.status).toBe(201);
    expect(res.body.data).toMatchObject({
      name: "Adama",
      status: "active",
      region: { _id: region, name: "Oromia", code: "ORO", status: "active" },
    });
    expect(await CityModel.countDocuments()).toBe(1);
  });

  it("returns 400 with validation messages for a bad body", async () => {
    const res = await request(app).post("/api/v1/cities").send({ name: "A", region: "abc", status: "closed" });

    expect(res.status).toBe(400);
    expect(res.body.errors).toEqual(
      expect.arrayContaining([
        "City name must be at least 2 characters",
        "Region must be a valid region id",
        "Status must be active, inactive, or blocked",
      ]),
    );
  });

  it("returns 400 when the region does not exist", async () => {
    const res = await request(app).post("/api/v1/cities").send({ name: "Adama", region: missingId() });

    expect(res.status).toBe(400);
    expect(res.body.message).toBe("Region not found: choose an existing region");
    expect(await CityModel.countDocuments()).toBe(0);
  });

  it("rejects a duplicate name in the same region, ignoring case", async () => {
    const region = await makeRegion();
    await request(app).post("/api/v1/cities").send({ name: "Adama", region });

    const res = await request(app).post("/api/v1/cities").send({ name: "adama", region });

    expect(res.status).toBe(409);
    expect(res.body.message).toBe('A city named "adama" already exists in this region');
  });

  it("allows the same name in a different region", async () => {
    const oromia = await makeRegion();
    const amhara = await makeRegion("Amhara", "AMH");
    await request(app).post("/api/v1/cities").send({ name: "Debre Birhan", region: oromia });

    const res = await request(app).post("/api/v1/cities").send({ name: "Debre Birhan", region: amhara });

    expect(res.status).toBe(201);
  });
});

describe("GET /api/v1/cities", () => {
  it("lists cities sorted by name, filtered by region and status", async () => {
    const oromia = await makeRegion();
    const amhara = await makeRegion("Amhara", "AMH");
    await CityModel.create([
      { name: "Jimma", region: oromia },
      { name: "Adama", region: oromia, status: "inactive" },
      { name: "Bahir Dar", region: amhara },
    ]);

    const all = await request(app).get("/api/v1/cities");
    expect(all.status).toBe(200);
    expect(all.body.data.map((c: { name: string }) => c.name)).toEqual(["Adama", "Bahir Dar", "Jimma"]);

    const inOromia = await request(app).get(`/api/v1/cities?region=${oromia}`);
    expect(inOromia.body.data.map((c: { name: string }) => c.name)).toEqual(["Adama", "Jimma"]);

    const activeInOromia = await request(app).get(`/api/v1/cities?region=${oromia}&status=active`);
    expect(activeInOromia.body.data.map((c: { name: string }) => c.name)).toEqual(["Jimma"]);
  });

  it("returns 400 for an invalid region or status filter", async () => {
    expect((await request(app).get("/api/v1/cities?region=nope")).status).toBe(400);
    expect((await request(app).get("/api/v1/cities?status=closed")).status).toBe(400);
  });
});

describe("GET /api/v1/cities/:id", () => {
  it("returns one city, 404 when missing and 400 for a malformed id", async () => {
    const region = await makeRegion();
    const city = await CityModel.create({ name: "Adama", region });

    const found = await request(app).get(`/api/v1/cities/${city._id}`);
    expect(found.status).toBe(200);
    expect(found.body.data.region.name).toBe("Oromia");

    expect((await request(app).get(`/api/v1/cities/${missingId()}`)).status).toBe(404);
    expect((await request(app).get("/api/v1/cities/123")).status).toBe(400);
  });
});

describe("PATCH /api/v1/cities/:id", () => {
  it("updates name, status and region", async () => {
    const oromia = await makeRegion();
    const amhara = await makeRegion("Amhara", "AMH");
    const city = await CityModel.create({ name: "Adama", region: oromia });

    const res = await request(app)
      .patch(`/api/v1/cities/${city._id}`)
      .send({ name: "Nazret", status: "inactive", region: amhara });

    expect(res.status).toBe(200);
    expect(res.body.data).toMatchObject({ name: "Nazret", status: "inactive", region: { name: "Amhara" } });
  });

  it("rejects an empty update, a missing region and a name clash", async () => {
    const region = await makeRegion();
    await CityModel.create({ name: "Jimma", region });
    const city = await CityModel.create({ name: "Adama", region });

    const empty = await request(app).patch(`/api/v1/cities/${city._id}`).send({});
    expect(empty.status).toBe(400);
    expect(empty.body.errors).toEqual(["Send at least one field to update: name, region or status"]);

    const badRegion = await request(app).patch(`/api/v1/cities/${city._id}`).send({ region: missingId() });
    expect(badRegion.status).toBe(400);

    const clash = await request(app).patch(`/api/v1/cities/${city._id}`).send({ name: "JIMMA" });
    expect(clash.status).toBe(409);
  });

  it("checks uniqueness in the new region when only the region changes", async () => {
    const oromia = await makeRegion();
    const amhara = await makeRegion("Amhara", "AMH");
    await CityModel.create({ name: "Adama", region: amhara });
    const city = await CityModel.create({ name: "Adama", region: oromia });

    const res = await request(app).patch(`/api/v1/cities/${city._id}`).send({ region: amhara });

    expect(res.status).toBe(409);
  });

  it("returns 404 for a missing city", async () => {
    const res = await request(app).patch(`/api/v1/cities/${missingId()}`).send({ status: "blocked" });
    expect(res.status).toBe(404);
  });
});

describe("DELETE /api/v1/cities/:id", () => {
  it("deletes a city and returns 404 the second time", async () => {
    const region = await makeRegion();
    const city = await CityModel.create({ name: "Adama", region });

    expect((await request(app).delete(`/api/v1/cities/${city._id}`)).status).toBe(200);
    expect(await CityModel.countDocuments()).toBe(0);
    expect((await request(app).delete(`/api/v1/cities/${city._id}`)).status).toBe(404);
  });
});

describe("Region foreign key", () => {
  it("blocks deleting a region that still has cities", async () => {
    const region = await makeRegion();
    await CityModel.create({ name: "Adama", region });

    const blocked = await request(app).delete(`/api/v1/regions/${region}`);
    expect(blocked.status).toBe(409);
    expect(blocked.body.message).toBe("This region has 1 city. Delete or move them first.");
    expect(await RegionModel.countDocuments()).toBe(1);

    await CityModel.deleteMany({});
    expect((await request(app).delete(`/api/v1/regions/${region}`)).status).toBe(200);
  });
});
