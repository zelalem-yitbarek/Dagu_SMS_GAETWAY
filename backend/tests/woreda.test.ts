import mongoose from "mongoose";
import { describe, expect, it } from "vitest";
import { CityModel } from "../src/modules/cities/city.model.js";
import { RegionModel } from "../src/modules/regions/region.model.js";
import { SubcityModel } from "../src/modules/subcities/subcities.model.js";
import { WoredaModel } from "../src/modules/woredas/woreda.model.js";
import * as woredaService from "../src/modules/woredas/woreda.service.js";

// Service-level tests: the woreda router isn't mounted yet. Once it is, add HTTP tests like subcity.test.ts.

async function makeSubCity(name = "Bole") {
  const region = await RegionModel.create({ name: "Addis Ababa", code: "AAC" });
  const city = await CityModel.create({ name: "Addis Ababa", region: region._id });
  const subCity = await SubcityModel.create({ name, city: city._id });
  return subCity._id.toString();
}

const missingId = () => new mongoose.Types.ObjectId().toString();

describe("woreda service", () => {
  it("creates a woreda and returns its sub-city, city and region", async () => {
    const subCity = await makeSubCity();
    const woreda = await woredaService.createWoreda({ name: "Woreda 03", subCity });

    expect(woreda.toObject()).toMatchObject({
      name: "Woreda 03",
      status: "active",
      subCity: { name: "Bole", city: { name: "Addis Ababa", region: { code: "AAC" } } },
    });
    expect(await WoredaModel.countDocuments()).toBe(1);
  });

  it("rejects a missing sub-city (400) and a duplicate name in the same sub-city (409)", async () => {
    await expect(woredaService.createWoreda({ name: "Woreda 03", subCity: missingId() })).rejects.toMatchObject({
      statusCode: 400,
    });

    const subCity = await makeSubCity();
    await woredaService.createWoreda({ name: "Woreda 03", subCity });
    await expect(woredaService.createWoreda({ name: "WOREDA 03", subCity })).rejects.toMatchObject({
      statusCode: 409,
    });
  });

  it("allows the same name in a different sub-city", async () => {
    const bole = await makeSubCity("Bole");
    const city = await CityModel.findOne();
    const arada = (await SubcityModel.create({ name: "Arada", city: city!._id }))._id.toString();

    await woredaService.createWoreda({ name: "Woreda 01", subCity: bole });
    await expect(woredaService.createWoreda({ name: "Woreda 01", subCity: arada })).resolves.toBeDefined();
  });

  it("lists with filters, gets, updates and deletes", async () => {
    const subCity = await makeSubCity();
    const w1 = await woredaService.createWoreda({ name: "Woreda 02", subCity });
    await woredaService.createWoreda({ name: "Woreda 01", subCity, status: "inactive" });

    expect((await woredaService.listWoredas()).map((w) => w.name)).toEqual(["Woreda 01", "Woreda 02"]);
    expect((await woredaService.listWoredas({ subCity, status: "active" })).map((w) => w.name)).toEqual(["Woreda 02"]);
    await expect(woredaService.listWoredas({ subCity: "nope" })).rejects.toMatchObject({ statusCode: 400 });

    expect((await woredaService.getWoredaById(w1._id.toString())).name).toBe("Woreda 02");
    await expect(woredaService.getWoredaById(missingId())).rejects.toMatchObject({ statusCode: 404 });
    await expect(woredaService.getWoredaById("123")).rejects.toMatchObject({ statusCode: 400 });

    const updated = await woredaService.updateWoreda(w1._id.toString(), { status: "blocked" });
    expect(updated.status).toBe("blocked");
    await expect(woredaService.updateWoreda(w1._id.toString(), { name: "woreda 01" })).rejects.toMatchObject({
      statusCode: 409,
    });

    await woredaService.deleteWoreda(w1._id.toString());
    expect(await woredaService.countWoredasInSubCity(subCity)).toBe(1);
    await expect(woredaService.deleteWoreda(w1._id.toString())).rejects.toMatchObject({ statusCode: 404 });
  });
});
