import request from "supertest";
import mongoose from "mongoose";
import { describe, expect, it } from "vitest";
import { createApp } from "../src/app.js";
import { asAdmin } from "./helpers.js";
import { CityModel } from "../src/modules/cities/city.model.js";
import { RegionModel } from "../src/modules/regions/region.model.js";
import { SubcityModel } from "../src/modules/subcities/subcities.model.js";

const app = createApp();
const admin = asAdmin(app);

async function makeCity(name = "Addis Ababa") {
  const region = await RegionModel.create({ name: "Addis Ababa", code: "AAC" });
  const city = await CityModel.create({ name, region: region._id });
  return city._id.toString();
}

const missingId = () => new mongoose.Types.ObjectId().toString();

describe("/api/v1/subcities", () => {
  it("creates a sub-city and returns its city and region details", async () => {
    const city = await makeCity();
    const res = await admin.post("/api/v1/subcities").send({ name: "  Bole  ", city });

    expect(res.status).toBe(201);
    expect(res.body.data).toMatchObject({
      name: "Bole",
      status: "active",
      city: { _id: city, name: "Addis Ababa", region: { name: "Addis Ababa", code: "AAC" } },
    });
  });

  it("validates the body and the city foreign key", async () => {
    const bad = await admin.post("/api/v1/subcities").send({ name: "B", city: "x" });
    expect(bad.status).toBe(400);
    expect(bad.body.errors).toEqual(
      expect.arrayContaining(["Subcity name must be at least 2 characters", "City must be a valid city id"]),
    );

    const noCity = await admin.post("/api/v1/subcities").send({ name: "Bole", city: missingId() });
    expect(noCity.status).toBe(400);
    expect(noCity.body.message).toBe("City not found: choose an existing city");
  });

  it("rejects a duplicate name in the same city, ignoring case", async () => {
    const city = await makeCity();
    await admin.post("/api/v1/subcities").send({ name: "Bole", city });

    const res = await admin.post("/api/v1/subcities").send({ name: "BOLE", city });
    expect(res.status).toBe(409);
  });

  it("lists, filters, gets, updates and deletes", async () => {
    const city = await makeCity();
    const bole = await SubcityModel.create({ name: "Bole", city });
    await SubcityModel.create({ name: "Arada", city, status: "inactive" });

    const all = await request(app).get("/api/v1/subcities");
    expect(all.body.data.map((s: { name: string }) => s.name)).toEqual(["Arada", "Bole"]);

    const active = await request(app).get(`/api/v1/subcities?city=${city}&status=active`);
    expect(active.body.data.map((s: { name: string }) => s.name)).toEqual(["Bole"]);
    expect((await request(app).get("/api/v1/subcities?city=nope")).status).toBe(400);

    expect((await request(app).get(`/api/v1/subcities/${bole._id}`)).status).toBe(200);
    expect((await request(app).get(`/api/v1/subcities/${missingId()}`)).status).toBe(404);

    const updated = await admin.patch(`/api/v1/subcities/${bole._id}`).send({ status: "blocked" });
    expect(updated.status).toBe(200);
    expect(updated.body.data.status).toBe("blocked");

    const clash = await admin.patch(`/api/v1/subcities/${bole._id}`).send({ name: "arada" });
    expect(clash.status).toBe(409);

    expect((await admin.delete(`/api/v1/subcities/${bole._id}`)).status).toBe(200);
    expect(await SubcityModel.countDocuments()).toBe(1);
  });
});
