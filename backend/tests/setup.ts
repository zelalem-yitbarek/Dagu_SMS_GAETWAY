// Login tokens need a signing secret; tests use a fixed throwaway one
process.env.JWT_SECRET ??= "test-jwt-secret";

import mongoose from "mongoose";
import { MongoMemoryServer } from "mongodb-memory-server";
import { afterAll, afterEach, beforeAll, beforeEach } from "vitest";
import { UserModel } from "../src/modules/users/user.model.js";
import { TEST_ADMIN_ID } from "./helpers.js";

let mongo: MongoMemoryServer;

beforeAll(async () => {
  mongo = await MongoMemoryServer.create();
  await mongoose.connect(mongo.getUri());
  // Build unique indexes (e.g. blog slug) before tests run
  await Promise.all(Object.values(mongoose.models).map((m) => m.syncIndexes()));
});

// Creating, updating and deleting needs an admin: tests use this one (see tests/helpers.ts)
beforeEach(async () => {
  await UserModel.create({
    _id: TEST_ADMIN_ID,
    firstName: "Test",
    lastName: "Admin",
    userName: "test.admin",
    email: "test.admin@dagu.test",
    phoneNumber: "+251900000001",
    password: "not-a-real-hash",
    role: "admin",
  });
});

afterEach(async () => {
  const collections = await mongoose.connection.db!.collections();
  await Promise.all(collections.map((c) => c.deleteMany({})));
});

afterAll(async () => {
  await mongoose.disconnect();
  await mongo?.stop();
});
